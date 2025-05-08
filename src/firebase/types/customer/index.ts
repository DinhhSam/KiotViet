import { TimeFilter } from 'firebase/utils/FillterTimer';

export enum CustomerType {
  PERSONAL = 'Personal',
  CORPORATE = 'Corporate',
}

export enum Sexual {
  MALE = 'male',
  FEMALE = 'female',
}

export enum CustomerStatus {
  ACTIVE = 'ACTIVE',       // Khách hàng đang hoạt động bình thường
  SUSPENDED = 'SUSPENDED', // Khách hàng tạm ngưng hoạt động (ví dụ: không giao dịch tạm thời)
  INACTIVE = 'INACTIVE', // Khách hàng đã bị xóa (vẫn lưu trong hệ thống nhưng không hoạt động)
}
export interface Customer {
  id?: string;
  fullName: string;
  cardId?: string;
  taxCode?: string;
  avatar?: string;
  branchId: string;
  customerSegment: {
    type: CustomerType;
    companyName?: string;
  };

  // Contact info
  phone?: string[];
  email?: string;
  facebook?: string;
  address?: {
    street?: string;
    ward?: string;
    district?: string;
    city?: string;
    country?: string;
  };
  noted?: string;

  dob?: Date; // Date of birth
  customerGroup?: CustomerGroup;
  gender?: Sexual;

  // Metadata
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy?: string;

  status: CustomerStatus;
  totalPurchases?: number;
  debt?: number;
}

export interface CustomerFilter {
  timeFilter?: TimeFilter;
  customerGroup?: CustomerGroup;
  createdFromDate?: string;
  createdToDate?: string;
  createdBy?: string;
  customerType?: CustomerType;
  gender?: Sexual;
  dobFromDate?: string;
  dobToDate?: string;
  lastTransactionFromDate?: string;
  lastTransactionToDate?: string;
  totalPurchasesFrom?: number;
  totalPurchasesTo?: number;
  transactionFromDate?: string;
  transactionToDate?: string;
  province?: string;  
  district?: string;
  status?: CustomerStatus;
  currentDebtFrom?: number;
  currentDebtTo?: number;
}

export interface CustomerGroup {
  id: string;
  name: string;
  discount: number;
  type: 'VND' | '%';
  note: string;
  setting: {type: string, condition: string, value: number}[];
  customerUpdateOption: CustomerUpdateOption
  isAuto: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;
  branchId: string;
}

export enum CustomerUpdateOption {
  AddToGroupByCondition = 'Thêm khách hàng vào nhóm theo điều kiện',
  UpdateListByCondition = 'Cập nhật lại danh sách theo điều kiện',
  DoNotUpdate = 'Không cập nhật danh sách khách hàng',
}
