import COLLECTIONS from 'firebase/collectionNames';
import { Employee, EmployeeFilter } from 'firebase/types/employee';
import { deleteDocument, getCollection, getDocumentById, queryCollection, setDocument, updateDocument } from './firestoreService';
import { Salary } from 'firebase/types/salary';
import { uploadFile } from './storageService';
import { serverTimestamp } from 'firebase/firestore';
import { AppError } from 'firebase/exceptions/customException';
import { ErrorCode } from 'firebase/exceptions/errorCode';

//Lấy tất cả nhân viên
export const getAllEmployees = async (): Promise<(Employee & { id: string })[]> => {
  try {
    const employees = await getCollection<Employee>(COLLECTIONS.EMPLOYEES);
    return employees;
  } catch (error) {
    console.error("Error getting all employees:", error);
    throw error;
  }
};
// Tạo nhân viên
export const createEmployeeOnFirestore = async (
  employee: Employee,
  avatarLocalPath?: string
): Promise<{ success: true } | AppError> => {
  try {
    // Kiểm tra nếu ID đã tồn tại
    const existingEmployee = await getDocumentById(COLLECTIONS.EMPLOYEES, employee.id);
    if (existingEmployee) {
      return {
        success: false,
        code: ErrorCode.ID_EXISTED,
      };
    }

    // Upload avatar nếu có
    const avatarUrl = await uploadEmployeeAvatar(avatarLocalPath);

    // Gộp avatar URL vào employee
    const employeeWithAvatar = {
      ...employee,
      avatarUrl: avatarUrl || employee.avatarUrl || '',
      createdAt: serverTimestamp(),
    };

    // Lưu vào Firestore
    await setDocument(COLLECTIONS.EMPLOYEES, employee.id, employeeWithAvatar);
    return { success: true };

  } catch (error) {
    return {
      success: false,
      code: ErrorCode.UNKNOWN_ERROR,
    };
  }
};
//Cập nhật thông tin nhân viên
export const updateEmployeeOnFirestore = async (
  employeeId: string,
  updatedData: Partial<Employee>
): Promise<void> => {
  try {
    await updateDocument(COLLECTIONS.EMPLOYEES, employeeId, updatedData);
  } catch (error) {
    console.error('Error updating employee:', error);
    throw error;
  }
};
//Xóa nhân viên
export const deleteEmployee = async (employeeId: string): Promise<void> => {
  try {
    await deleteDocument(COLLECTIONS.EMPLOYEES, employeeId);
  } catch (error) {
    console.error('Error deleting employee:', error);
    throw error;
  }
};
//Lấy lương nhân viên
export const getEmployeeSalary = async (employeeId: string): Promise<Salary | null> => {
  try {
    const employee = await getDocumentById<Employee>(COLLECTIONS.EMPLOYEES, employeeId);
    return employee?.salary || null;
  } catch (error) {
    console.error('Error getting employee salary:', error);
    throw error;
  }
};
// Cập nhật thiết lập lương
export const updateEmployeeSalary = async (
  employeeId: string,
  updatedSalary: Salary
): Promise<void> => {
  try {
    await updateDocument(COLLECTIONS.EMPLOYEES, employeeId, {
      salary: updatedSalary,
    });
  } catch (error) {
    console.error('Error updating employee salary:', error);
    throw error;
  }
};
//Upload avatar nhân viên
const uploadEmployeeAvatar = async (localPath?: string): Promise<string | undefined> => {
  if (!localPath) return undefined;

  try {
    const imagePath = `employees/${Date.now()}_${Math.floor(Math.random() * 10000)}.jpg`;
    const downloadUrl = await uploadFile(imagePath, localPath);
    return downloadUrl;
  } catch (error) {
    console.error('Error uploading avatar:', error);
    throw error;
  }
};
//Bộ loc nhân viên
export const filterEmployees = async (
  filters: EmployeeFilter
): Promise<(Employee & { id: string })[]> => {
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

  // Đối với workingBranches là mảng => dùng array-contains
  if (filters.workingBranchId) {
    queryParams.push({
      field: 'workingBranches',
      operator: 'array-contains',
      value: filters.workingBranchId,
    });
  }

  const employees = await queryCollection<Employee>(COLLECTIONS.EMPLOYEES, queryParams);
  return employees;
};
//Search nhân viên theo name or id
export const searchEmployeesByNameOrId = async (keyword: string): Promise<(Employee & { id: string })[]> => {
  try {
    const allEmployees = await getCollection<Employee>(COLLECTIONS.EMPLOYEES);
    const lowerKeyword = keyword.toLowerCase();

    const matchedEmployees = allEmployees.filter(emp => {
      return (
        emp.name.toLowerCase().includes(lowerKeyword) ||
        emp.id.toLowerCase().includes(lowerKeyword)
      );
    });

    return matchedEmployees;
  } catch (error) {
    console.error('Error searching employees:', error);
    throw error;
  }
};