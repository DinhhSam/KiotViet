import { GoogleSignin } from '@react-native-google-signin/google-signin';
import {
  getAuth,
  signInWithCredential,
  GoogleAuthProvider,
} from '@react-native-firebase/auth';
import { AppDispatch } from '@hooks';
import { getCurrentUserData, removeAuthToken, removeUser, saveAuthToken, saveUser, saveUserGoogle } from 'firebase/storage/authStorage';
import { AuthToken, AuthUser } from 'firebase/types/authUser';
import { getDocumentById, setDocument } from './firestoreService';
import { UserRole } from 'firebase/constants/roles';
import COLLECTIONS from 'firebase/collectionNames';
import { User, UserStatus } from 'firebase/types/user';
import { ErrorCode } from 'firebase/exceptions/errorCode';
import { AppError } from 'firebase/exceptions/customException';
import { verifyPassword } from 'firebase/utils/hashPassword ';
import { serverTimestamp } from '@react-native-firebase/firestore';
import { createUser } from './userService';

const auth = getAuth();

// Đăng nhập 
export const signIn = async (username: string, password: string): Promise<string | AppError> => {
  try {
    // Tìm người dùng theo username trong Firestore
    const user = await getDocumentById<User>(COLLECTIONS.USERS, username);
    if (!user) {
      return {
        success: false,
        code: ErrorCode.USER_NOT_FOUND_BY_USERNAME,
      };
    }

    // Kiểm tra mật khẩu với giá trị đã lưu trong Firestore
    const isValid = verifyPassword(password, user.password);
    if (!isValid) {
      return {
        success: false,
        code: ErrorCode.PASSWORD_INVALID,
      };
    }

    console.log('Đăng nhập thành công');
    // Lưu thông tin vào local storage
    saveUser(user);

    return username;
  } catch (error) {
    console.error('Error signing in:', error);
    return {
      success: false,
      code: ErrorCode.UNKNOWN_ERROR,
    };
  }
};

// Đăng xuất
export const signOut = async (dispatch: AppDispatch): Promise<void> => {
  try {
    // Xóa thông tin đăng nhập
    await removeAuthToken();
    await removeUser();
  } catch (error) {
    console.error('Error signing out:', error);
    throw error;
  }
};

// Lấy người dùng hiện tại
export const getCurrentUser = async (): Promise<User | null> => {
  try {
    // Lấy username từ AsyncStorage
    const userData = getCurrentUserData()
    if (!userData) {
      return null;
    }

    // Lấy thông tin người dùng từ Firestore dựa trên username
    const user = await getDocumentById<User>(COLLECTIONS.USERS, userData.username);
    return user;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
};
// Đăng nhập với Google
export const signInWithGoogle = async (): Promise<{ user: AuthUser }> => {
  try {
    // Kiểm tra Play Services
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const result = await GoogleSignin.signIn();

    // Tạo credential từ Google
    const googleCredential = GoogleAuthProvider.credential(result?.data?.idToken);
    const firebaseUserCredential = await signInWithCredential(auth, googleCredential);
    const firebaseUser = firebaseUserCredential.user;

    // Tạo AuthUser
    const authUser: AuthUser = {
      id: firebaseUser.uid,
      name: firebaseUser.displayName,
      email: firebaseUser.email,
      avatar: '',
      provider: firebaseUser.providerId,
    };

    // Kiểm tra xem người dùng đã tồn tại trong Firestore chưa
    const existingUser = await getDocumentById<User>(COLLECTIONS.USERS, firebaseUser.uid);

    if (!existingUser) {
      // Nếu người dùng chưa tồn tại, tạo mới bằng createUser
      const userToCreate: User = {
        fullName: firebaseUser.displayName || 'Unknown User',
        email: firebaseUser.email || '',
        username: firebaseUser.uid, // Sử dụng UID làm username
        address: '', // Để trống nếu không có
        password: '', // Không cần mật khẩu vì đăng nhập bằng Google
        area: '',
        ward: '',
        city: '',
        district: '',
        role: UserRole.MANAGER, // Gán vai trò mặc định
        branch: 'default_branch', // Gán chi nhánh mặc định
        note: '',
        dob: undefined,
        isFullSystem: false, // Giá trị mặc định
        phone: firebaseUser.phoneNumber || '', // Nếu không có số điện thoại thì để trống
        status: UserStatus.ACTIVE, // Trạng thái mặc định
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: firebaseUser.uid, // Người tạo là chính người dùng
        updatedBy: firebaseUser.uid, // Người cập nhật là chính người dùng
      };

      // Gọi createUser để tạo người dùng mới
      const createResult = await createUser(userToCreate);
      if (!createResult.success) {
        throw new Error(`Không thể tạo người dùng: ${createResult.code}`);
      }
    } else {
      // Nếu người dùng đã tồn tại, có thể cập nhật thông tin (nếu cần)
      await setDocument(
        COLLECTIONS.USERS,
        firebaseUser.uid,
        {
          fullName: firebaseUser.displayName || existingUser.fullName,
          email: firebaseUser.email || existingUser.email,
          updatedAt: serverTimestamp(),
          updatedBy: firebaseUser.uid,
        },
        true // merge: true để không ghi đè các trường khác
      );
    }

    // Lưu vào local storage
    saveUserGoogle(authUser);

    return { user: authUser };
  } catch (e) {
    console.log('Lỗi đăng nhập Google:', e);
    throw e;
  }
};
