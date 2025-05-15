import COLLECTIONS from 'firebase/collectionNames';
import { Allowance, CommissionTable, Deduction, Department, Salary, WorkShift } from 'firebase/types/salary';
import {
  getDocumentById,
  queryCollectionWithPagination,
  setDocument,
  updateDocument,
  deleteDocument,
  getCollection,
} from 'firebase/service/firestoreService';
import { serverTimestamp } from 'firebase/firestore';
import { AppError } from 'firebase/exceptions/customException';
import { ErrorCode } from 'firebase/exceptions/errorCode';
import { uploadFileToCloudinary } from './cloudinary/upload';
import { Employee, EmployeeFilter, fieldMap, Position } from 'firebase/types/employee';
import * as XLSX from 'xlsx';
import RNFS from 'react-native-fs';
import firestore from '@react-native-firebase/firestore';

class EmployeeService {
  // Tạo mã nhân viên tự động
private async generateEmployeeCode(branchId: string): Promise<string> {
  const employeesSnapshot = await getCollection<Employee>(`employees/${branchId}/employees`);
  let count = employeesSnapshot.length + 1;
  let newCode = `NV${count.toString().padStart(6, '0')}`;
  while (employeesSnapshot.some((emp) => emp.id === newCode)) {
    count++;
    newCode = `NV${count.toString().padStart(6, '0')}`;
  }
  return newCode;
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

  // Thêm hàm uploadFileToCloudinary
  async uploadFileToCloudinary(fileUri: string): Promise<string> {
    try {
      return await uploadFileToCloudinary(fileUri);
    } catch (error) {
      console.error('Error in EmployeeService.uploadFileToCloudinary:', error);
      throw error;
    }
  }

  // Tạo nhân viên
  async createEmployeeOnFirestore(
    employee: Employee,
    avatarLocalPath?: string
  ): Promise<{ success: true; employeeId: string } | AppError> {
    try {
      if (!employee.name || !employee.salaryBranch || !employee.workingBranches) {
        return {
          success: false,
          code: ErrorCode.MISSING_REQUIRED_FIELD,
        };
      }

      const branchId = employee.branchId || employee.workingBranches[0];
      if (!branchId) {
        return {
          success: false,
          code: ErrorCode.BRANCH_NOT_EXIST,
        };
      }

      const employeeId = employee.id || (await this.generateEmployeeCode(branchId));

      const existingEmployee = await getDocumentById(`employees/${branchId}/employees`, employeeId);
      if (existingEmployee) {
        return {
          success: false,
          code: ErrorCode.ID_EXISTED,
        };
      }

      let avatarUrl: string = '';
      if (avatarLocalPath) {
        try {
          avatarUrl = await uploadFileToCloudinary(avatarLocalPath);
        } catch (error: any) {
          console.error('Failed to upload avatar to Cloudinary:', error.message || error);
          avatarUrl = '';
        }
      }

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
    branchId: string
  ): Promise<void> {
    try {
      await updateDocument(`employees/${branchId}/employees`, employeeId, {
        ...updatedData,
        updatedAt: serverTimestamp(),
        updatedBy,
      });
    } catch (error) {
      console.error('Error updating employee:', error);
      throw error;
    }
  }

  // Xóa nhân viên
  async deleteEmployee(employeeId: string, branchId: string): Promise<void> {
    try {
      await deleteDocument(`employees/${branchId}/employees`, employeeId);
    } catch (error) {
      console.error('Error deleting employee:', error);
      throw error;
    }
  }

  // Lấy lương nhân viên
  async getEmployeeSalary(employeeId: string, branchId: string): Promise<Salary | null> {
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
    branchId: string
  ): Promise<void> {
    try {
      await updateDocument(`employees/${branchId}/employees`, employeeId, {
        salary: updatedSalary,
        updatedAt: serverTimestamp(),
        updatedBy,
      });
    } catch (error) {
      console.error('Error updating employee salary:', error);
      throw error;
    }
  }

  // Bộ lọc nhân viên (có phân trang)
  async filterEmployees(
    branchId: string,
    filters: EmployeeFilter,
    page: number = 1,
    limitPerPage: number = 10,
    lastDoc?: any
  ): Promise<{ data: (Employee & { id: string })[]; lastDoc: any }> {
    const queryParams: { field: string; operator: any; value: any }[] = [];

    if (filters.workingBranchId) {
      queryParams.push({
        field: 'workingBranches',
        operator: 'array-contains',
        value: filters.workingBranchId,
      });
    }

    try {
      const initialResult = await queryCollectionWithPagination<Employee>(
        `employees/${branchId}/employees`,
        queryParams,
        page,
        limitPerPage,
        lastDoc
      );

      let filteredData = initialResult.data;

      if (filters.status !== undefined) {
        filteredData = filteredData.filter((emp) => emp.status === filters.status);
      }
      if (filters.salaryBranch) {
        filteredData = filteredData.filter((emp) => emp.salaryBranch === filters.salaryBranch);
      }
      if (filters.department) {
        filteredData = filteredData.filter((emp) => emp.department === filters.department);
      }
      if (filters.position) {
        filteredData = filteredData.filter((emp) => emp.position === filters.position);
      }

      return { data: filteredData, lastDoc: initialResult.lastDoc };
    } catch (error) {
      console.error('Error filtering employees:', error);
      throw error;
    }
  }
  // Tìm kiếm nhân viên theo tên hoặc ID (có phân trang)
  async searchEmployeesByNameOrId(
    keyword: string,
    branchId: string,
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
    branchId: string
  ): Promise<(Employee & { id: string }) | null> {
    try {
      const employee = await getDocumentById<Employee>(`employees/${branchId}/employees`, id);
      return employee ? { ...employee, id } : null;
    } catch (error) {
      console.error('Error searching employee by ID:', error);
      throw error;
    }
  }

  // Thêm điều kiện khấu trừ
  async addDeduction(
    branchId: string,
    deduction: Deduction
  ): Promise<{ success: true; deductionId: string } | AppError> {
    try {
      const deductionId = deduction.id || `ded_${Date.now()}`;
      const newDeduction: Deduction = {
        ...deduction,
        id: deductionId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDocument(`employees/${branchId}/deductions`, deductionId, newDeduction);
      return { success: true, deductionId };
    } catch (error) {
      console.error('Error adding deduction:', error);
      return {
        success: false,
        code: ErrorCode.UNKNOWN_ERROR,
      };
    }
  }

  // Cập nhật điều kiện khấu trừ
  async updateDeduction(
    branchId: string,
    deductionId: string,
    updatedDeduction: Partial<Deduction>,
    updatedBy: string
  ): Promise<void> {
    try {
      await updateDocument(`employees/${branchId}/deductions`, deductionId, {
        ...updatedDeduction,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Error updating deduction:', error);
      throw error;
    }
  }

  // Lấy điều kiện khấu trừ
  async getDeduction(
    branchId: string,
    deductionId: string
  ): Promise<Deduction | null> {
    try {
      const deduction = await getDocumentById<Deduction>(
        `employees/${branchId}/deductions`,
        deductionId
      );
      return deduction || null;
    } catch (error) {
      console.error('Error getting deduction:', error);
      throw error;
    }
  }

  // Lấy tất cả điều kiện khấu trừ của một nhân viên
  async getAllDeductions(
    branchId: string,
  ): Promise<Deduction[]> {
    try {
      const deductions = await getCollection<Deduction>(
        `employees/${branchId}/deductions`
      );
      return deductions;
    } catch (error) {
      console.error('Error getting all deductions:', error);
      throw error;
    }
  }

  // Thêm ca làm việc
  async addWorkShift(
    branchId: string,
    workShift: WorkShift
  ): Promise<{ success: true; shiftId: string } | AppError> {
    try {
      const shiftId = workShift.id || `shift_${Date.now()}`;
      const currentTime = new Date().toISOString();
      const newWorkShift: WorkShift = {
        ...workShift,
        id: shiftId,
        createdAt: currentTime,
        updatedAt: currentTime,
      };
      await setDocument(`employees/${branchId}/workShifts`, shiftId, newWorkShift);
      return { success: true, shiftId };
    } catch (error) {
      console.error('Error adding work shift:', error);
      return {
        success: false,
        code: ErrorCode.UNKNOWN_ERROR,
      };
    }
  }

  // Cập nhật ca làm việc
  async updateWorkShift(
    branchId: string,
    shiftId: string,
    updatedWorkShift: Partial<WorkShift>,
    updatedBy: string
  ): Promise<void> {
    try {
      await updateDocument(`employees/${branchId}/workShifts`, shiftId, {
        ...updatedWorkShift,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error updating work shift:', error);
      throw error;
    }
  }

  // Lấy ca làm việc
  async getWorkShift(
    branchId: string,
    shiftId: string
  ): Promise<WorkShift | null> {
    try {
      const workShift = await getDocumentById<WorkShift>(
        `employees/${branchId}/workShifts`,
        shiftId
      );
      return workShift || null;
    } catch (error) {
      console.error('Error getting work shift:', error);
      throw error;
    }
  }

  // Lấy tất cả ca làm việc
  async getAllWorkShifts(
    branchId: string
  ): Promise<WorkShift[]> {
    try {
      const workShifts = await getCollection<WorkShift>(
        `employees/${branchId}/workShifts`
      );
      return workShifts;
    } catch (error) {
      console.error('Error getting all work shifts:', error);
      throw error;
    }
  }

  // Thêm loại phụ cấp
   // Thêm loại phụ cấp
   async addAllowance(
    branchId: string,
    allowance: Allowance
  ): Promise<{ success: true; allowanceId: string } | AppError> {
    try {
      const allowanceId = allowance.id || `allow_${Date.now()}`;
      const newAllowance: Allowance = {
        ...allowance,
        id: allowanceId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDocument(`employees/${branchId}/allowances`, allowanceId, newAllowance);
      return { success: true, allowanceId };
    } catch (error) {
      console.error('Error adding allowance:', error);
      return {
        success: false,
        code: ErrorCode.UNKNOWN_ERROR,
      };
    }
  }

  // Cập nhật loại phụ cấp
  async updateAllowance(
    branchId: string,
    allowanceId: string,
    updatedAllowance: Partial<Allowance>,
    updatedBy: string
  ): Promise<void> {
    try {
      await updateDocument(`employees/${branchId}/allowances`, allowanceId, {
        ...updatedAllowance,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Error updating allowance:', error);
      throw error;
    }
  }

  // Lấy loại phụ cấp
  async getAllowance(
    branchId: string,
    allowanceId: string
  ): Promise<Allowance | null> {
    try {
      const allowance = await getDocumentById<Allowance>(
        `employees/${branchId}/allowances`,
        allowanceId
      );
      return allowance || null;
    } catch (error) {
      console.error('Error getting allowance:', error);
      throw error;
    }
  }

  // Lấy tất cả loại phụ cấp
  async getAllAllowances(
    branchId: string
  ): Promise<Allowance[]> {
    try {
      const allowances = await getCollection<Allowance>(
        `employees/${branchId}/allowances`
      );
      return allowances;
    } catch (error) {
      console.error('Error getting all allowances:', error);
      throw error;
    }
  }

  // Thêm phòng ban
  async addDepartment(
    branchId: string,
    department: Department
  ): Promise<{ success: true; departmentId: string } | AppError> {
    try {
      const departmentId = department.id || `dept_${Date.now()}`;
      const newDepartment: Department = {
        ...department,
        id: departmentId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        status: department.status ?? 'active',
      };
      await setDocument(`employees/${branchId}/departments`, departmentId, newDepartment);
      return { success: true, departmentId };
    } catch (error) {
      console.error('Error adding department:', error);
      return {
        success: false,
        code: ErrorCode.UNKNOWN_ERROR,
      };
    }
  }

  // Cập nhật phòng ban
  async updateDepartment(
    branchId: string,
    departmentId: string,
    updatedDepartment: Partial<Department>,
    updatedBy: string
  ): Promise<void> {
    try {
      await updateDocument(`employees/${branchId}/departments`, departmentId, {
        ...updatedDepartment,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Error updating department:', error);
      throw error;
    }
  }

  // Lấy phòng ban
  async getDepartment(
    branchId: string,
    departmentId: string
  ): Promise<Department | null> {
    try {
      const department = await getDocumentById<Department>(
        `employees/${branchId}/departments`,
        departmentId
      );
      return department || null;
    } catch (error) {
      console.error('Error getting department:', error);
      throw error;
    }
  }

  // Lấy tất cả phòng ban
  async getAllDepartments(
    branchId: string
  ): Promise<Department[]> {
    try {
      const departments = await getCollection<Department>(
        `employees/${branchId}/departments`
      );
      return departments;
    } catch (error) {
      console.error('Error getting all departments:', error);
      throw error;
    }
  }

  // Thêm bảng hoa hồng
  async addCommissionTable(
    branchId: string,
    commissionTable: CommissionTable
  ): Promise<{ success: true; commissionId: string } | AppError> {
    try {
      const commissionId = commissionTable.id || `comm_${Date.now()}`;
      const newCommissionTable: CommissionTable = {
        ...commissionTable,
        id: commissionId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDocument(`employees/${branchId}/commissionTables`, commissionId, newCommissionTable);
      return { success: true, commissionId };
    } catch (error) {
      console.error('Error adding commission table:', error);
      return {
        success: false,
        code: ErrorCode.UNKNOWN_ERROR,
      };
    }
  }

  // Cập nhật bảng hoa hồng
  async updateCommissionTable(
    branchId: string,
    commissionId: string,
    updatedCommission: Partial<CommissionTable>,
    updatedBy: string
  ): Promise<void> {
    try {
      await updateDocument(`employees/${branchId}/commissionTables`, commissionId, {
        ...updatedCommission,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Error updating commission table:', error);
      throw error;
    }
  }

  // Lấy bảng hoa hồng
  async getCommissionTable(
    branchId: string,
    commissionId: string
  ): Promise<CommissionTable | null> {
    try {
      const commissionTable = await getDocumentById<CommissionTable>(
        `employees/${branchId}/commissionTables`,
        commissionId
      );
      return commissionTable || null;
    } catch (error) {
      console.error('Error getting commission table:', error);
      throw error;
    }
  }

  // Lấy tất cả bảng hoa hồng
  async getAllCommissionTables(
    branchId: string
  ): Promise<CommissionTable[]> {
    try {
      const commissionTables = await getCollection<CommissionTable>(
        `employees/${branchId}/commissionTables`
      );
      return commissionTables;
    } catch (error) {
      console.error('Error getting all commission tables:', error);
      throw error;
    }
  }
  
  // Import nhân viên từ file Excel
  async importEmployeesFromExcel(filePath: string, branchId: string): Promise<void> {
    try {
      const fileContent = await RNFS.readFile(filePath, 'base64');
      const workbook = XLSX.read(fileContent, { type: 'base64' });
  
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rawData = XLSX.utils.sheet_to_json<Record<string, any>>(sheet);
  
      for (const row of rawData) {
        const employee: Partial<Employee> = {
          id: firestore().collection('employees').doc().id,
          createdAt: firestore.FieldValue.serverTimestamp(),
          updatedAt: firestore.FieldValue.serverTimestamp(),
        };
  
        for (const [vnKey, value] of Object.entries(row)) {
          const enKey = fieldMap[vnKey.trim()];
          if (!enKey) continue;
  
          if (enKey === 'workingBranches' && typeof value === 'string') {
            employee[enKey] = value.split(',').map((s) => s.trim());
          } else if (enKey === 'status') {
            employee[enKey] = value === 'true' || value === 'Đang làm' || value === true;
          } else {
            employee[enKey] = value;
          }
        }
  
        await firestore()
          .collection('employees')
          .doc(branchId)
          .collection('employees')
          .doc(employee.id!)
          .set(employee);
      }
    } catch (error) {
      console.error('Lỗi import:', error);
    }
  }
  
  // Hàm thêm chức danh
  async addPosition(
    branchId: string,
    position: Position
  ): Promise<{ success: true; positionId: string } | AppError> {
    try {
      const positionId = position.id || `pos_${Date.now()}`; // Tạo ID nếu không có
      const newPosition: Position = {
        ...position,
        id: positionId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        status: position.status ?? 'active', // Mặc định là "active" nếu không có
      };
      await setDocument(`employees/${branchId}/positions`, positionId, newPosition);
      return { success: true, positionId };
    } catch (error) {
      console.error('Error adding position:', error);
      return {
        success: false,
        code: ErrorCode.UNKNOWN_ERROR,
      };
    }
  }
  // Cập nhật thông tin chức danh
async updatePosition(
  branchId: string,
  positionId: string,
  updatedData: Partial<Position>
): Promise<{ success: true } | AppError> {
  try {
    // Kiểm tra xem chức danh có tồn tại không
    const existingPosition = await getDocumentById<Position>(`employees/${branchId}/positions`, positionId);
    if (!existingPosition) {
      return {
        success: false,
        code: ErrorCode.POSITION_NOT_FOUND,
      };
    }

    // Chuẩn bị dữ liệu cập nhật
    const dataToUpdate: Partial<Position> = {
      ...updatedData,
      updatedAt: serverTimestamp(),
    };

    // Cập nhật vào Firestore
    await updateDocument(`employees/${branchId}/positions`, positionId, dataToUpdate);

    return { success: true };
  } catch (error) {
    console.error('Error updating position:', error);
    return {
      success: false,
      code: ErrorCode.UNKNOWN_ERROR,
    };
  }
}
// Xóa chức danh
async deletePosition(
  branchId: string,
  positionId: string
): Promise<void | AppError> {
  try {
    // Kiểm tra xem chức danh có tồn tại không
    const existingPosition = await getDocumentById<Position>(`employees/${branchId}/positions`, positionId);
    if (!existingPosition) {
      return {
        success: false,
        code: ErrorCode.POSITION_NOT_FOUND,
      };
    }

    // Xóa khỏi Firestore
    await deleteDocument(`employees/${branchId}/positions`, positionId);
  } catch (error) {
    console.error('Error deleting position:', error);
    return {
      success: false,
      code: ErrorCode.UNKNOWN_ERROR,
    };
  }
}
}

export default new EmployeeService();