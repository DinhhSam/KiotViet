import { TimeFilter } from "firebase/utils/FillterTimer";
import { SalesMethod } from "../sale/type";
import { SalesChannel } from "../channel/type";

// Enum cho các mối quan tâm của báo cáo khách hàng
export enum CustomerSalesReportConcern {
  SALES = 'SALES',               // Báo cáo bán hàng
  PROFIT = 'PROFIT',             // Báo cáo lợi nhuận
  DEBT = 'DEBT',                 // Báo cáo công nợ
  SALES_BY_CUSTOMER = 'SALES_BY_CUSTOMER', // Báo cáo hàng bán theo khách hàng
}

// Cập nhật interface ReportFilters with specific fields for each concern
export interface ReportFilters {
  timeFilter?: TimeFilter;       // Thời gian (Tuần này or Tùy chỉnh)
  startDate?: Date;             // Ngày bắt đầu (for Tùy chỉnh)
  endDate?: Date;               // Ngày kết thúc (for Tùy chỉnh)
  branchId: string;
  priceListId?: string;
  salesMethod?: SalesMethod;
  salesChannel?: SalesChannel;
  page?: number;
  limit?: number;
  lastDoc?: any;
  concern: CustomerSalesReportConcern;  // Mối quan tâm
  customerGroup?: string;        // Nhóm khách hàng
  customerId?: string;          // Khách hàng (theo mã, tên, số điện thoại)
  productId?: string;           // Hàng hóa (theo mã, tên hàng)
  productCategory?: string;     // Loại hàng
  brand?: string;               // Thương hiệu
  productGroup?: string;        // Nhóm hàng
  debtLimit?: number;           // Nợ cuối kỳ (for DEBT only)
}

// Báo cáo bán hàng
export interface SalesReport {
  time: string;         // Thời gian
  customerId: string;   // Mã khách hàng
  customerName: string; // Tên khách hàng
  revenue: number;      // Doanh thu
  returnAmount: number; // Giá trị trả
  netRevenue: number;   // Doanh thu thuần
}

// Báo cáo lợi nhuận
export interface ProfitReport {
  customerId: string;   // Mã khách hàng
  date: string;         // Ngày
  customerName: string; // Tên khách hàng
  totalAmount: number;  // Tổng tiền hàng (tính trước giảm giá)
  totalDiscount: number; // Giảm giá HD
  totalRevenue: number; // Doanh thu
  returnAmount: number; // Giá trị trả
  netRevenue: number;   // Doanh thu thuần
  totalCOGS: number;    // Tổng giá vốn
  grossProfit: number;  // Lợi nhuận gộp
}

// Báo cáo công nợ
export interface DebtReport {
  customerId: string;   // Mã khách hàng
  customerName: string; // Tên khách hàng
  initialDebt: number;  // Nợ đầu kỳ
  creditAmount: number; // Ghi có
  debitAmount: number;  // Ghi nợ
  finalDebt: number;    // Nợ cuối kỳ
}

// Báo cáo hàng bán theo khách hàng
export interface SalesByCustomerReport {
  customerId: string;   // Mã khách hàng
  customerName: string; // Tên khách hàng
  quantitySold: number; // SL mua
  quantityReturned: number; // SL trả
  revenue: number;      // Doanh thu
  returnAmount: number; // Giá trị trả
  netRevenue: number;   // Doanh thu thuần
}

// Union type cho tất cả các kiểu báo cáo
export type CustomerSalesReport = SalesReport | ProfitReport | DebtReport | SalesByCustomerReport;