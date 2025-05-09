import { TransactionType } from "firebase/enums/transaction";

// Báo cáo bán hàng
export interface SaleReport {
  transactionId: string;
  createdAt: Date;
  quantity: number; 
  revenue: number; // Doanh thu
  customerPayment: number; // Thu khách
  vat: number;
  returnAmount: number; // Phis trả hàng
  netRevenue: number; // Thực thu
  type: 'RETURN' | 'RECEIPT';
}

// Báo cáo thu chi
export interface ReceiptPaymentReport {
  transactionId: string;
  source: string;
  amount: number;
  type: TransactionType; // Thu/Chi
  createdAt: Date;
  voucherId?: string; // Mã chứng từ
}

// Báo cáo hàng hóa
export interface ProductReport {
  productId: string;
  productName: string;
  saleQuantity: number; // Số lượng bán
  revenue: number; // Doanh thu
  returnQuantity: number; // Số lượng trả
  returnValue: number; // Giá trị trả
  netRevenue: number; // Doanh thu thuần
}

// Báo cáo tổng hợp
export interface SummaryReport {
  receiptPayment: {
    type: TransactionType;
    cash: number; // Tiền mặt
    transfer: number; // Chuyển khoản
    card: number; // Thẻ
    wallet: number; // Ví
    points: number; // Điểm
    voucher: number; // Voucher
    total: number; // Tổng thực thu
  };
  sales: {
    cash: number;
    transfer: number;
    card: number;
    wallet: number;
    points: number;
    voucher: number;
    total: number;
  };
  transactionCount: {
    cash: number;
    transfer: number;
    card: number;
    wallet: number;
    points: number;
    voucher: number;
  };
  productSummary?: {
    transactionId: string;
    itemCount: number;
    quantity: number;
  }[];
}

// Báo cáo tồn kho
export interface InventoryReport {
  productId: string;
  productName: string;
  openingStock: number; // Tồn đầu kỳ
  importQuantity: number; // Nhập
  exportQuantity: number; // Xuất
  closingStock: number; // Tồn cuối kỳ
}
export interface BaseReportFilters {
  startDate: Date;
  endDate: Date;
  branchId: string;
  concern: ReportConcern;
}

export interface SaleReportFilters extends BaseReportFilters {
  customerName?: string; // Theo mã, tên, sđt
  employeeId?: string; // Nhân viên
  creatorId?: string; // Người tạo
  paymentMethod?: string; // Phương thức thanh toán
  salesMethod?: string; // Phương thức bán hàng
}

export interface ReceiptPaymentReportFilters extends BaseReportFilters {
  employeeId?: string; // Nhân viên
  creatorId?: string; // Người tạo
  source?: string; // Nguồn tạo (Khách lẻ, Nhà cung cấp, v.v.)
  paymentMethod?: string; // Phương thức thanh toán
  transactionType?: TransactionType; // Loại thu chi (REVENUE hoặc EXPENSE)
}

export interface ProductReportFilters extends BaseReportFilters {
  customerName?: string; // Theo mã, tên, sđt
  productId?: string; // Hàng hóa
  productName?: string;
  categoryId?: string; // Loại hàng
  groupId?: string; // Thuộc nhóm
  employeeId?: string; // Nhân viên
}

export interface SummaryReportFilters extends BaseReportFilters {
  employeeId?: string; // Nhân viên
  creatorId?: string; // Người tạo
}
export enum ReportConcern {
  SALE = 'SALE', // Báo cáo bán hàng
  RECEIPT_PAYMENT = 'RECEIPT_PAYMENT', // Báo cáo thu chi
  PRODUCT = 'PRODUCT', // Báo cáo hàng hóa
  SUMMARY = 'SUMMARY', // Báo cáo tổng hợp
  INVENTORY = 'INVENTORY', // Báo cáo tồn kho
}
