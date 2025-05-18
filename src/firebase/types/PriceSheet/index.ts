export enum PriceSheetTransactionType {
  ALL = 'all',
  SPECIFIC = 'specific',
}

export enum PriceSheetCustomerType {
  ALL = 'all',
  SPECIFIC = 'specific',
}

export enum PriceSheetScopeType {
  ALL = 'all',
  SPECIFIC = 'specific',
}

export enum PriceSheetStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

// Phương thức tính giá
export enum PriceSheetMethod {
  ADD = 'add',
  SUBSTRACT = 'substract',
}
export enum PriceSheetValueType {
  PERCENTAGE = 'percentage',
  VND = 'vnd',
}
export interface Formular {
  value: number;
  valueTypes: PriceSheetValueType;
  method: PriceSheetMethod;
}
export enum PriceBase {
  COST = 'cost', // giá vốn
  IMPORT_PRICE = 'importPrice', // giá nhập cuối
  GENERAL = 'general', // bảng giá chung
}

export interface PriceSheetFormValues {
  base: PriceBase;
  newPrice: Formular;
}

export interface PriceSheet {
  id?: string; // auto gen
  name: string;
  branchId: string;
  category: string; // ID Category trong Product

  // Thời gian hiệu lực
  effectiveDate: {
    from: Date;
    to: Date;
  };

  // Trạng thái
  status: PriceSheetStatus;

  // Phạm vi áp dụng
  scope: {
    // Chi nhánh áp dụng
    branchType: PriceSheetScopeType;
    branchIds?: string[]; // Danh sách ID chi nhánh nếu branchType là specific

    // Nhóm khách hàng
    customerGroupType: PriceSheetCustomerType;
    customerGroupIds?: string[]; // Danh sách ID nhóm KH nếu customerGroupType là specific

    // Người tạo giao dịch
    transactionCreatorType: PriceSheetTransactionType;
    transactionCreatorIds?: string[]; // Danh sách ID người tạo nếu transactionCreatorType là specific
  };

  // Công thức tính giá
  priceFormula: PriceSheetFormValues; // Công thức tính giá

  createdAt?: Date;
  createdBy: string; // Người tạo bảng giá
  updatedAt?: Date;
  updatedBy: string; // Người cập nhật bảng giá
}
