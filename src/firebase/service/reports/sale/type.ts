import { TimeFilter } from 'firebase/utils/FillterTimer';

export enum SalesMethod {
  DELIVER = 'Giao hàng',
  NOT_DELIVER = 'Không giao hàng',
}

export enum SalesChannel {
  DIRECT = 'Bán trực tiếp',
  FACEBOOKK = 'Facebook',
  INTERGRAM = 'Intergram',
  ORTHER = 'khác',
}
// Enum cho các mối quan tâm của báo cáo bán hàng
export enum SalesReportConcern {
  TIME_SALES = 'TIME_SALES',           // Báo cáo bán hàng theo thời gian
  INVOICE_PROFIT = 'INVOICE_PROFIT',   // Báo cáo lợi nhuận theo hóa đơn
  DISCOUNT = 'DISCOUNT',               // Báo cáo tổng hợp giảm giá hóa đơn
  INVOICE_RETURN = 'INVOICE_RETURN',   // Báo cáo trả hàng theo hóa đơn
  EMPLOYEE_SALES = 'EMPLOYEE_SALES',   // Báo cáo bán hàng theo nhân viên
  BRANCH_SALES = 'BRANCH_SALES',       // Báo cáo bán hàng theo chi nhánh
}

// Cập nhật interface ReportFilters
export interface ReportFilters {
  timeFilter?: TimeFilter;
  startDate?: Date;
  endDate?: Date;
  branchId: string;
  priceListId?: string;
  salesMethod?: SalesMethod;
  salesChannel?: SalesChannel;
  page?: number;
  limit?: number;
  lastDoc?: any;
  concern: SalesReportConcern;  // Thêm concern vào bộ lọc
}

// Báo cáo bán hàng theo thời gian (đã có, giữ nguyên)
export interface TimeSalesReport {
  time: string;
  revenue: number;
  returnAmount: number;
  netRevenue: number;
}

// Báo cáo lợi nhuận theo hóa đơn (điều chỉnh để khớp với cột trong hình)
export interface InvoiceProfitReport {
  date: string;
  totalRevenue: number; // Doanh thu
  totalDiscount: number; // Giảm giá
  totalAmount: number; // Tổng tiền hàng (tính trước giảm giá)
  totalCOGS: number; // Tổng giá vốn
  grossProfit: number; // Lợi nhuận gộp
}

// Báo cáo tổng hợp giảm giá hóa đơn (điều chỉnh)
export interface DiscountReport {
  date: string;
  totalInvoices: number; // Tổng hóa đơn
  totalRevenue: number; // Giá trị hóa đơn
  totalDiscount: number; // Giảm giá HD
}

// Báo cáo trả hàng theo hóa đơn (điều chỉnh)
export interface InvoiceReturnReport {
  date: string;
  returnCount: number; // SL phiếu trả
  totalReturnAmount: number; // Giá trị trả
}

// Báo cáo bán hàng theo nhân viên (điều chỉnh)
export interface EmployeeSalesReport {
  employeeId: string;
  name: string; // Người bán
  revenue: number; // Doanh thu
  returnAmount: number; // Giá trị trả
  netRevenue: number; // Doanh thu thuần
}

// Báo cáo bán hàng theo chi nhánh (đã có, giữ nguyên)
export interface BranchSalesReport {
  branchId: string;
  name: string; // Chi nhánh
  revenue: number; // Doanh thu
  returnAmount: number; // Giá trị trả
  netRevenue: number; // Doanh thu thuần
}