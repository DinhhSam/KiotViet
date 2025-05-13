import { Gender } from 'firebase/enums/employee';
import { Salary } from '../salary';
import { FieldValue, FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export interface Employee {
  id: string;
  name: string;
  phoneNumber?: string;
  salaryBranch: string;
  workingBranches: string[];
  startDate?: string;
  department?: string;
  position?: string;
  loginAccountId?: string;
  note?: string;
  branchId: string;

  // Thông tin cá nhân
  avatarUrl?: string;
  idCardNumber?: string;
  birthDate?: string;
  gender?: Gender;

  // Thông tin liên hệ
  address?: string;
  provinceCode?: string;
  districtCode?: string;
  wardCode?: string;
  facebook?: string;
  email?: string;

  status?: boolean;
  salary?: Salary;
  createdAt?: FirebaseFirestoreTypes.Timestamp | FieldValue;
  updatedAt?: FirebaseFirestoreTypes.Timestamp | FieldValue;
  createdBy?: string;
  updatedBy: string;
}

export interface EmployeeFilter {
  status?: boolean;
  workingBranchId?: string;
  salaryBranch?: string;
  department?: string;
  position?: string;
}

// Mapping tiêu đề tiếng Việt sang key trong Employee
export const fieldMap: Record<string, keyof Employee> = {
  'Họ tên': 'name',
  'Số điện thoại': 'phoneNumber',
  'Chi nhánh lương': 'salaryBranch',
  'Chi nhánh làm việc': 'workingBranches',
  'Ngày bắt đầu': 'startDate',
  'Phòng ban': 'department',
  'Chức vụ': 'position',
  'Ghi chú': 'note',
  'Chi nhánh': 'branchId',
  'CMND/CCCD': 'idCardNumber',
  'Ngày sinh': 'birthDate',
  'Giới tính': 'gender',
  'Địa chỉ': 'address',
  'Mã tỉnh': 'provinceCode',
  'Mã huyện': 'districtCode',
  'Mã xã': 'wardCode',
  'Facebook': 'facebook',
  'Email': 'email',
  'Trạng thái': 'status',
  'Người tạo': 'createdBy',
  'Người cập nhật': 'updatedBy',
};

export interface Position {
  id?: string;
  name: string;
  description?: string;
  status: 'active' | 'inactive';
  createdAt?: FirebaseFirestoreTypes.Timestamp | FieldValue;
  updatedAt?: FirebaseFirestoreTypes.Timestamp | FieldValue;
}