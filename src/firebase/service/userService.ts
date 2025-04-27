import COLLECTIONS from '../collectionNames';
import { User, UserFilter, UserStatus } from '../types/user';
import { getCollection, getDocumentById, setDocument, updateDocument, deleteDocument, queryCollection } from './firestoreService';
import { AppError } from '../exceptions/customException';
import { ErrorCode } from '../exceptions/errorCode';
import { serverTimestamp } from '@react-native-firebase/firestore';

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

    // Thêm thông tin thời gian tạo
    const userWithTimestamp = {
      ...user,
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
    username: string,
    updatedData: Partial<User>
  ): Promise<void | AppError> => {
    try {
      // Kiểm tra nếu người dùng tồn tại
      const existingUser = await getDocumentById<User>(COLLECTIONS.USERS, username);
      if (!existingUser) {
        return {
          success: false,
          code: ErrorCode.USER_NOT_FOUND,
        };
      }
  
      // Thêm thông tin thời gian cập nhật
      const updatedDataWithTimestamp = {
        ...updatedData,
        updatedAt: serverTimestamp(),
      };
  
      // Cập nhật trong Firestore
      await updateDocument(COLLECTIONS.USERS, username, updatedDataWithTimestamp);
    } catch (error) {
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