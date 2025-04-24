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

export interface InvoiceProfitReport {
  date: string;
  totalInvoices: number;
  totalDiscount: number;
  totalRevenue: number;
  totalCOGS: number;
  grossProfit: number;
}
export interface InvoiceReturnReport {
  date: string; 
  returnCount: number;
  totalReturnAmount: number;
}
export interface EmployeeSalesReport {
  employeeId: string;
  name: string;
  revenue: number;
  returnAmount: number;
  netRevenue: number;
}
export interface BranchSalesReport {
  branchId: string;
  name: string;
  revenue: number;
  returnAmount: number;
  netRevenue: number;
}
export interface TimeSalesReport {
  time: string;
  revenue: number;
  returnAmount: number;
  netRevenue: number;
}
export interface DiscountReport {
  date: string; 
  totalDiscount: number;
  discountedOrderCount: number;
  averageDiscount: number;
}

export interface ReportFilters {
  timeFilter?: TimeFilter;
  startDate?: Date;
  endDate?: Date;
  branchId?: string;
  priceListId?: string;
  salesMethod?: SalesMethod;
  salesChannel?: SalesChannel;
  page?: number;
  limit?: number;
  lastDoc?: any;
}
