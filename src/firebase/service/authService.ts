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
import { User } from 'firebase/types/user';
import { ErrorCode } from 'firebase/exceptions/errorCode';
import { AppError } from 'firebase/exceptions/customException';
import { verifyPassword } from 'firebase/utils/hashPassword ';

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
export const signInWithGoogle = async (dispatch: AppDispatch) => {
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const result = await GoogleSignin.signIn();

    const googleCredential = GoogleAuthProvider.credential(result?.data?.idToken);
    const firebaseUserCredential = await signInWithCredential(auth, googleCredential);
    const firebaseUser = firebaseUserCredential.user;
    const firebaseIdToken = await firebaseUser.getIdToken();

    //tạo uesr , token
    const user: AuthUser = {
      id: firebaseUser.uid,
      name: firebaseUser.displayName,
      email: firebaseUser.email,
      avatar: firebaseUser.photoURL,
      provider: firebaseUser.providerId,
    };
    const token: AuthToken = { accessToken: firebaseIdToken };

    //tạo or upate
    await setDocument(
      COLLECTIONS.USERS,
      user.id,
      {
        ...user,
        branchId: 'default_branch',
        role: UserRole.MANAGER,
        createdAt: new Date(),
      },
      true
    );

    //set local store
    saveUserGoogle(user);
    saveAuthToken(token);

    return { user, token };
  } catch (e) {
    console.log('Lỗi đăng nhập Google:', e);
    throw e;
  }
};
