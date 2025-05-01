import { TransactionType } from "firebase/enums/transaction";

// Báo cáo bán hàng
export interface SaleReport {
  transactionId: string;
  createdAt: Date;
  quantity: number;
  revenue: number; // Doanh thu
  customerPayment: number; // Thu khách
  vat: number;
  returnAmount: number; // Phiếu trả hàng
  netRevenue: number; // Thực thu
}

// Báo cáo thu chi
export interface ReceiptPaymentReport {
  receiptId: string;
  source: string; // Nguồn nhập/nhận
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
export interface ReportFilters {
  startDate: Date; // Ngày bắt đầu
  endDate: Date; // Ngày kết thúc
  branchId: string; // Chi nhánh
  concern: ReportConcern; // Mối quan tâm
}
export enum ReportConcern {
  SALE = 'SALE', // Báo cáo bán hàng
  RECEIPT_PAYMENT = 'RECEIPT_PAYMENT', // Báo cáo thu chi
  PRODUCT = 'PRODUCT', // Báo cáo hàng hóa
  SUMMARY = 'SUMMARY', // Báo cáo tổng hợp
  INVENTORY = 'INVENTORY', // Báo cáo tồn kho
}
