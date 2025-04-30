// import COLLECTIONS from 'firebase/collectionNames';
// import { Employee, EmployeeFilter } from 'firebase/types/employee';
// import {
//   getDocumentById,
//   queryCollection,
//   queryCollectionWithPagination,
//   setDocument,
//   updateDocument,
//   deleteDocument,
//   getCollection,
// } from 'firebase/service/firestoreService';
// import { Salary } from 'firebase/types/salary';
// import { uploadFile } from './storageService';
// import { serverTimestamp } from 'firebase/firestore';
// import { AppError } from 'firebase/exceptions/customException';
// import { ErrorCode } from 'firebase/exceptions/errorCode';
// import { uploadFileToCloudinary } from './cloudinary/upload';

// class EmployeeService {
//   // Tạo mã nhân viên tự động
//   private async generateEmployeeCode(): Promise<string> {
//     const employees = await getCollection<Employee>('employees');
//     const count = employees.length + 1;
//     return `NV${count.toString().padStart(6, '0')}`;
//   }

//   // Lấy tất cả nhân viên (có phân trang)
//   async getAllEmployees(
//     branchId: string,
//     page: number = 1,
//     limitPerPage: number = 10,
//     lastDoc?: any
//   ): Promise<{ data: (Employee & { id: string })[]; lastDoc: any } | AppError> {
//     try {
//       const queryParams: { field: string; operator: any; value: any }[] = [];

//       const branch = await getDocumentById<any>(COLLECTIONS.BRANCHES, branchId);
//       if (!branch) {
//         return {
//           success: false,
//           code: ErrorCode.BRANCH_NOT_EXIST,
//         };
//       }
//       // Thêm điều kiện lọc theo branchId
//       queryParams.push({ field: 'branchId', operator: '==', value: branchId });

//       const result = await queryCollectionWithPagination<Employee>(
//         COLLECTIONS.EMPLOYEES,
//         queryParams,
//         page,
//         limitPerPage,
//         lastDoc
//       );

//       return result;
//     } catch (error) {
//       console.error('Error getting employees by branch:', error);
//       throw error;
//     }
//   }

//   // Tạo nhân viên
//   async createEmployeeOnFirestore(
//     employee: Employee,
//     avatarLocalPath?: string
//   ): Promise<{ success: true; employeeId: string } | AppError> {
//     try {
//       // Kiểm tra các trường bắt buộc
//       if (!employee.name || !employee.salaryBranch || !employee.workingBranches) {
//         return {
//           success: false,
//           code: ErrorCode.MISSING_REQUIRED_FIELD,
//         };
//       }

//       // Tạo mã nhân viên tự động nếu không có ID
//       const employeeId = employee.id || (await this.generateEmployeeCode());

//       // Kiểm tra nếu ID đã tồn tại
//       const existingEmployee = await getDocumentById(COLLECTIONS.EMPLOYEES, employeeId);
//       if (existingEmployee) {
//         return {
//           success: false,
//           code: ErrorCode.ID_EXISTED,
//         };
//       }

//       // Upload avatar nếu có
//       let avatarUrl: string = '';
//       if (avatarLocalPath) {
//         try {
//           avatarUrl = await uploadFileToCloudinary(avatarLocalPath);
//         } catch (error: any) {
//           console.error('Failed to upload avatar to Cloudinary:', error.message || error);
//           avatarUrl = '';
//         }
//       }

//       // Gộp avatar URL và metadata vào employee
//       const employeeWithAvatar: Employee = {
//         ...employee,
//         id: employeeId,
//         avatarUrl: avatarUrl || employee.avatarUrl || '',
//         createdAt: serverTimestamp(),
//         updatedAt: serverTimestamp(),
//         status: employee.status ?? true,
//       };

//       await setDocument(COLLECTIONS.EMPLOYEES, employeeId, employeeWithAvatar);
//       return { success: true, employeeId };
//     } catch (error) {
//       console.error('Error creating employee:', error);
//       return {
//         success: false,
//         code: ErrorCode.UNKNOWN_ERROR,
//       };
//     }
//   }

//   // Cập nhật thông tin nhân viên
//   async updateEmployeeOnFirestore(
//     employeeId: string,
//     updatedData: Partial<Employee>,
//     updatedBy: string
//   ): Promise<void> {
//     try {
//       await updateDocument(COLLECTIONS.EMPLOYEES, employeeId, {
//         ...updatedData,
//         updatedAt: serverTimestamp(),
//         updatedBy,
//       });
//     } catch (error) {
//       console.error('Error updating employee:', error);
//       throw error;
//     }
//   }

//   // Xóa nhân viên
//   async deleteEmployee(employeeId: string): Promise<void> {
//     try {
//       await deleteDocument(COLLECTIONS.EMPLOYEES, employeeId);
//     } catch (error) {
//       console.error('Error deleting employee:', error);
//       throw error;
//     }
//   }

//   // Lấy lương nhân viên
//   async getEmployeeSalary(employeeId: string): Promise<Salary | null> {
//     try {
//       const employee = await getDocumentById<Employee>(COLLECTIONS.EMPLOYEES, employeeId);
//       return employee?.salary || null;
//     } catch (error) {
//       console.error('Error getting employee salary:', error);
//       throw error;
//     }
//   }

//   // Cập nhật thiết lập lương
//   async updateEmployeeSalary(
//     employeeId: string,
//     updatedSalary: Salary,
//     updatedBy: string
//   ): Promise<void> {
//     try {
//       await updateDocument(COLLECTIONS.EMPLOYEES, employeeId, {
//         salary: updatedSalary,
//         updatedAt: serverTimestamp(),
//         updatedBy,
//       });
//     } catch (error) {
//       console.error('Error updating employee salary:', error);
//       throw error;
//     }
//   }

//   // Bộ lọc nhân viên (có phân trang)
//   async filterEmployees(
//     filters: EmployeeFilter,
//     page: number = 1,
//     limitPerPage: number = 10,
//     lastDoc?: any
//   ): Promise<{ data: (Employee & { id: string })[]; lastDoc: any }> {
//     const queryParams: { field: string; operator: any; value: any }[] = [];

//     if (filters.status !== undefined) {
//       queryParams.push({ field: 'status', operator: '==', value: filters.status });
//     }

//     if (filters.salaryBranch) {
//       queryParams.push({ field: 'salaryBranch', operator: '==', value: filters.salaryBranch });
//     }

//     if (filters.department) {
//       queryParams.push({ field: 'department', operator: '==', value: filters.department });
//     }

//     if (filters.position) {
//       queryParams.push({ field: 'position', operator: '==', value: filters.position });
//     }

//     if (filters.workingBranchId) {
//       queryParams.push({
//         field: 'workingBranches',
//         operator: 'array-contains',
//         value: filters.workingBranchId,
//       });
//     }

//     try {
//       const result = await queryCollectionWithPagination<Employee>(
//         COLLECTIONS.EMPLOYEES,
//         queryParams,
//         page,
//         limitPerPage,
//         lastDoc
//       );
//       return result;
//     } catch (error) {
//       console.error('Error filtering employees:', error);
//       throw error;
//     }
//   }

//   // Tìm kiếm nhân viên theo tên hoặc ID (có phân trang)
//   async searchEmployeesByNameOrId(
//     keyword: string,
//     page: number = 1,
//     limitPerPage: number = 10,
//     lastDoc?: any
//   ): Promise<{ data: (Employee & { id: string })[]; lastDoc: any }> {
//     try {
//       const allEmployees = await queryCollectionWithPagination<Employee>(
//         COLLECTIONS.EMPLOYEES,
//         [],
//         page,
//         limitPerPage,
//         lastDoc
//       );
//       const lowerKeyword = keyword.toLowerCase();

//       const matchedEmployees = allEmployees.data.filter((emp) => {
//         return (
//           emp.name.toLowerCase().includes(lowerKeyword) ||
//           emp.id.toLowerCase().includes(lowerKeyword)
//         );
//       });

//       return { data: matchedEmployees, lastDoc: allEmployees.lastDoc };
//     } catch (error) {
//       console.error('Error searching employees:', error);
//       throw error;
//     }
//   }

//   // Search theo ID
//   async searchEmployeeById(id: string): Promise<(Employee & { id: string }) | null> {
//     try {
//       const employee = await getDocumentById<Employee>(COLLECTIONS.EMPLOYEES, id);
//       return employee ? { ...employee, id } : null;
//     } catch (error) {
//       console.error('Error searching employee by ID:', error);
//       throw error;
//     }
//   }
// }

// export default new EmployeeService();

import COLLECTIONS from 'firebase/collectionNames';
import { Employee, EmployeeFilter } from 'firebase/types/employee';
import {
  getDocumentById,
  queryCollection,
  queryCollectionWithPagination,
  setDocument,
  updateDocument,
  deleteDocument,
  getCollection,
} from 'firebase/service/firestoreService';
import { Salary } from 'firebase/types/salary';
import { uploadFile } from './storageService';
import { serverTimestamp } from 'firebase/firestore';
import { AppError } from 'firebase/exceptions/customException';
import { ErrorCode } from 'firebase/exceptions/errorCode';
import { uploadFileToCloudinary } from './cloudinary/upload';

class EmployeeService {
  // Tạo mã nhân viên tự động
  private async generateEmployeeCode(branchId: string): Promise<string> {
    // Cập nhật để lấy danh sách nhân viên theo chi nhánh
    const employeesSnapshot = await getCollection<Employee>(`employees/${branchId}/employees`);
    const count = employeesSnapshot.length + 1;
    return `NV${count.toString().padStart(6, '0')}`;
  }

  // Lấy tất cả nhân viên (có phân trang)
  async getAllEmployees(
    branchId: string,
    page: number = 1,
    limitPerPage: number = 10,
    lastDoc?: any
  ): Promise<{ data: (Employee & { id: string })[]; lastDoc: any } | AppError> {
    try {
      const queryParams: { field: string; operator: any; value: any }[] = [];

      const branch = await getDocumentById<any>(COLLECTIONS.BRANCHES, branchId);
      if (!branch) {
        return {
          success: false,
          code: ErrorCode.BRANCH_NOT_EXIST,
        };
      }

      // Không cần lọc branchId nữa vì đã truy vấn trực tiếp trong subcollection
      const result = await queryCollectionWithPagination<Employee>(
        `employees/${branchId}/employees`,
        queryParams,
        page,
        limitPerPage,
        lastDoc
      );

      return result;
    } catch (error) {
      console.error('Error getting employees by branch:', error);
      throw error;
    }
  }

  // Tạo nhân viên
  async createEmployeeOnFirestore(
    employee: Employee,
    avatarLocalPath?: string
  ): Promise<{ success: true; employeeId: string } | AppError> {
    try {
      // Kiểm tra các trường bắt buộc
      if (!employee.name || !employee.salaryBranch || !employee.workingBranches) {
        return {
          success: false,
          code: ErrorCode.MISSING_REQUIRED_FIELD,
        };
      }

      // Lấy branchId từ employee.workingBranches hoặc một nguồn khác
      const branchId = employee.workingBranches[0]; // Giả sử nhân viên thuộc chi nhánh đầu tiên trong workingBranches
      if (!branchId) {
        return {
          success: false,
          code: ErrorCode.BRANCH_NOT_EXIST,
        };
      }

      // Tạo mã nhân viên tự động nếu không có ID
      const employeeId = employee.id || (await this.generateEmployeeCode(branchId));

      // Kiểm tra nếu ID đã tồn tại trong subcollection của chi nhánh
      const existingEmployee = await getDocumentById(`employees/${branchId}/employees`, employeeId);
      if (existingEmployee) {
        return {
          success: false,
          code: ErrorCode.ID_EXISTED,
        };
      }

      // Upload avatar nếu có
      let avatarUrl: string = '';
      if (avatarLocalPath) {
        try {
          avatarUrl = await uploadFileToCloudinary(avatarLocalPath);
        } catch (error: any) {
          console.error('Failed to upload avatar to Cloudinary:', error.message || error);
          avatarUrl = '';
        }
      }

      // Gộp avatar URL và metadata vào employee
      const employeeWithAvatar: Employee = {
        ...employee,
        id: employeeId,
        avatarUrl: avatarUrl || employee.avatarUrl || '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        status: employee.status ?? true,
      };

      await setDocument(`employees/${branchId}/employees`, employeeId, employeeWithAvatar);
      return { success: true, employeeId };
    } catch (error) {
      console.error('Error creating employee:', error);
      return {
        success: false,
        code: ErrorCode.UNKNOWN_ERROR,
      };
    }
  }

  // Cập nhật thông tin nhân viên
  async updateEmployeeOnFirestore(
    employeeId: string,
    updatedData: Partial<Employee>,
    updatedBy: string,
    branchId: string // Thêm branchId vào tham số
  ): Promise<void> {
    try {
      await updateDocument(
        `employees/${branchId}/employees`,

        employeeId,
        {
          ...updatedData,
          updatedAt: serverTimestamp(),
          updatedBy,
        }
      );
    } catch (error) {
      console.error('Error updating employee:', error);
      throw error;
    }
  }

  // Xóa nhân viên
  async deleteEmployee(
    employeeId: string,
    branchId: string // Thêm branchId vào tham số
  ): Promise<void> {
    try {
      await deleteDocument(
        `employees/${branchId}/employees`,

        employeeId
      );
    } catch (error) {
      console.error('Error deleting employee:', error);
      throw error;
    }
  }

  // Lấy lương nhân viên
  async getEmployeeSalary(
    employeeId: string,
    branchId: string // Thêm branchId vào tham số
  ): Promise<Salary | null> {
    try {
      const employee = await getDocumentById<Employee>(
        `employees/${branchId}/employees`,

        employeeId
      );
      return employee?.salary || null;
    } catch (error) {
      console.error('Error getting employee salary:', error);
      throw error;
    }
  }

  // Cập nhật thiết lập lương
  async updateEmployeeSalary(
    employeeId: string,
    updatedSalary: Salary,
    updatedBy: string,
    branchId: string // Thêm branchId vào tham số
  ): Promise<void> {
    try {
      await updateDocument(
        `employees/${branchId}/employees`,

        employeeId,
        {
          salary: updatedSalary,
          updatedAt: serverTimestamp(),
          updatedBy,
        }
      );
    } catch (error) {
      console.error('Error updating employee salary:', error);
      throw error;
    }
  }

  // Bộ lọc nhân viên (có phân trang)
  async filterEmployees(
    filters: EmployeeFilter,
    page: number = 1,
    limitPerPage: number = 10,
    lastDoc?: any
  ): Promise<{ data: (Employee & { id: string })[]; lastDoc: any }> {
    const queryParams: { field: string; operator: any; value: any }[] = [];

    if (filters.status !== undefined) {
      queryParams.push({ field: 'status', operator: '==', value: filters.status });
    }

    if (filters.salaryBranch) {
      queryParams.push({ field: 'salaryBranch', operator: '==', value: filters.salaryBranch });
    }

    if (filters.department) {
      queryParams.push({ field: 'department', operator: '==', value: filters.department });
    }

    if (filters.position) {
      queryParams.push({ field: 'position', operator: '==', value: filters.position });
    }

    if (filters.workingBranchId) {
      queryParams.push({
        field: 'workingBranches',
        operator: 'array-contains',
        value: filters.workingBranchId,
      });
    }

    try {
      const branchId = filters.workingBranchId; // Giả sử bộ lọc đã cung cấp workingBranchId
      if (!branchId) {
        throw new Error('workingBranchId is required for filtering employees');
      }

      const result = await queryCollectionWithPagination<Employee>(
        `employees/${branchId}/employees`,

        queryParams,
        page,
        limitPerPage,
        lastDoc
      );
      return result;
    } catch (error) {
      console.error('Error filtering employees:', error);
      throw error;
    }
  }

  // Tìm kiếm nhân viên theo tên hoặc ID (có phân trang)
  async searchEmployeesByNameOrId(
    keyword: string,
    branchId: string, // Thêm branchId vào tham số
    page: number = 1,
    limitPerPage: number = 10,
    lastDoc?: any
  ): Promise<{ data: (Employee & { id: string })[]; lastDoc: any }> {
    try {
      const allEmployees = await queryCollectionWithPagination<Employee>(
        `employees/${branchId}/employees`,

        [],
        page,
        limitPerPage,
        lastDoc
      );
      const lowerKeyword = keyword.toLowerCase();

      const matchedEmployees = allEmployees.data.filter((emp) => {
        return (
          emp.name.toLowerCase().includes(lowerKeyword) ||
          emp.id.toLowerCase().includes(lowerKeyword)
        );
      });

      return { data: matchedEmployees, lastDoc: allEmployees.lastDoc };
    } catch (error) {
      console.error('Error searching employees:', error);
      throw error;
    }
  }

  // Search theo ID
  async searchEmployeeById(
    id: string,
    branchId: string // Thêm branchId vào tham số
  ): Promise<(Employee & { id: string }) | null> {
    try {
      const employee = await getDocumentById<Employee>(
        `employees/${branchId}/employees`,

        id
      );
      return employee ? { ...employee, id } : null;
    } catch (error) {
      console.error('Error searching employee by ID:', error);
      throw error;
    }
  }
}

export default new EmployeeService();
