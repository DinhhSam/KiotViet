import COLLECTIONS from '../collectionNames';
import { User, UserFilter, UserStatus } from '../types/user';
import { getCollection, getDocumentById, setDocument, updateDocument, deleteDocument, queryCollection } from './firestoreService';
import { AppError } from '../exceptions/customException';
import { ErrorCode } from '../exceptions/errorCode';
import { serverTimestamp } from '@react-native-firebase/firestore';
import { hashPassword, verifyPassword } from 'firebase/utils/hashPassword ';
import { UpdateUserData } from 'firebase/types/authUser';

// Tạo người dùng mới
export const createUser = async (user: User): Promise<{ success: true } | AppError> => {
  try {
    // Kiểm tra nếu username đã tồn tại
    const existingUser = await getDocumentById<User>(COLLECTIONS.USERS, user.username);
    if (existingUser) {
      return {
        success: false,
        code: ErrorCode.USER_NAME_EXISTED,
      };
    }

    // Kiểm tra branch có tồn tại không
    const branch = await getDocumentById<any>(COLLECTIONS.BRANCHES, user.branch);
    if (!branch) {
      return {
        success: false,
        code: ErrorCode.BRANCH_NOT_EXIST,
      };
    }

    // Hash mật khẩu trước khi lưu
    let hashedPassword = '';
    if (user.password) {
      hashedPassword = hashPassword(user.password); 
    }

    // Thêm thông tin thời gian tạo và mật khẩu đã mã hóa
    const userWithTimestamp = {
      ...user,
      id: user.username,
      password: hashedPassword,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    // Lưu vào Firestore
    await setDocument(COLLECTIONS.USERS, user.username, userWithTimestamp);
    return { success: true };
  } catch (error) {
    console.error('Error creating user:', error);
    return {
      success: false,
      code: ErrorCode.UNKNOWN_ERROR,
    };
  }
};

// Cập nhật thông tin người dùng (bao gồm mật khẩu nếu có)
export const updateUser = async (
  username : string,
  updatedData: UpdateUserData
): Promise<{ success: true } | AppError> => {
  try {
    console.log('dataToUpdate', updatedData);

    const existingUser = await getDocumentById<User>(COLLECTIONS.USERS, username);
    if (!existingUser) {
      return {
        success: false,
        code: ErrorCode.USER_NOT_FOUND,
      };
    }
    const { currentPassword, newPassword, ...rest } = updatedData;
    let dataToUpdate = { ...rest };

    // Nếu có yêu cầu đổi mật khẩu
    if (updatedData.currentPassword && updatedData.newPassword) {
      console.log('currentPassword:', updatedData.currentPassword);
      console.log('newPassword:', updatedData.newPassword);

      // So sánh mật khẩu cũ
      const isValid = verifyPassword(updatedData.currentPassword, existingUser.password ?? '');
      if (!isValid) {
        return {
          success: false,
          code: ErrorCode.INVALID_CURRENT_PASSWORD,
        };
      }

      // Gán mật khẩu mới (sau khi hash)
      dataToUpdate = {
        ...dataToUpdate,
        password: hashPassword(updatedData.newPassword),
      };
    }

    // Xóa các trường không cần lưu
    const updatedDataWithTimestamp = {
      ...dataToUpdate,
      updatedAt: serverTimestamp(),
    };

    await updateDocument(COLLECTIONS.USERS, username, updatedDataWithTimestamp);

    return { success: true };
  } catch (error) {
    console.error('Update error:', error);
    return {
      success: false,
      code: ErrorCode.UNKNOWN_ERROR,
    };
  }
};
// Xóa người dùng
export const deleteUser = async (username: string): Promise<void | AppError> => {
    try {
      // Kiểm tra nếu người dùng tồn tại
      const existingUser = await getDocumentById<User>(COLLECTIONS.USERS, username);
      if (!existingUser) {
        return {
          success: false,
          code: ErrorCode.USER_NOT_FOUND,
        };
      }
  
      // Xóa khỏi Firestore
      await deleteDocument(COLLECTIONS.USERS, username);
    } catch (error) {
      console.error('Error deleting user:', error);
      return {
        success: false,
        code: ErrorCode.UNKNOWN_ERROR,
      };
    }
};

// Tìm kiếm người dùng theo tên
export const searchUsersByName = async (keyword: string): Promise<(User & { id: string })[] | AppError> => {
    try {
      const allUsers = await getCollection<User>(COLLECTIONS.USERS);
      const lowerKeyword = keyword.toLowerCase();
  
      const matchedUsers = allUsers.filter(user => {
        return user.fullName.toLowerCase().includes(lowerKeyword);
      });
  
      return matchedUsers;
    } catch (error) {
      return {
        success: false,
        code: ErrorCode.UNKNOWN_ERROR,
      };
    }
};

// Lọc người dùng theo vai trò và trạng thái
export const filterUsers = async (
    filters: UserFilter
  ): Promise<(User & { id: string })[] | AppError> => {
    try {
      const queryParams: { field: string; operator: any; value: any }[] = [];
  
      // Lọc theo vai trò
      if (filters.role) {
        queryParams.push({ field: 'role', operator: '==', value: filters.role });
      }
  
      // Lọc theo trạng thái
      if (filters.status && filters.status !== UserStatus.ALL) {
        queryParams.push({ field: 'status', operator: '==', value: filters.status });
      }
  
      // Nếu không có bộ lọc hoặc chỉ chọn ALL, lấy toàn bộ
      if (queryParams.length === 0) {
        return await getCollection<User>(COLLECTIONS.USERS);
      }
  
      const users = await queryCollection<User>(COLLECTIONS.USERS, queryParams);
      return users;
    } catch (error) {
      return {
        success: false,
        code: ErrorCode.UNKNOWN_ERROR,
      };
    }
};

// Lấy tất cả người dùng theo branchId
export const getUsersByBranchId = async (branchId: string): Promise<(User & { id: string })[] | AppError> => {
  try {
    const queryParams = [{ field: 'branch', operator: '==', value: branchId }];
    const users = await queryCollection<User>(COLLECTIONS.USERS, queryParams);
    return users.map(user => ({ ...user, id: user.username })); // Giả sử id là username
  } catch (error) {
    console.error('Error getting users by branchId:', error);
    return {
      success: false,
      code: ErrorCode.UNKNOWN_ERROR,
    };
  }
};