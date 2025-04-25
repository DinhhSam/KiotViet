import { TimeFilter } from "firebase/utils/FillterTimer";

export interface ReportFilters {
  timeFilter?: TimeFilter; 
  startDate: Date;
  endDate: Date;
  branchId?: string;
  branchSpecific?: string;
  status?: string;
  staffId?: string;
  customerId?: string;
  productId?: string;
  category?: string;
  productName?: string;
  isActive?: boolean;
  // Phân trang
  page?: number;
  limit?: number;
  lastDoc?: any;
}

export interface Return {
  id: string;
  createdAt: Date;
  productId: string;
  quantity: number;
  unitPrice: number;
}
export interface SalesReport {
  productId: string;
  productName: string;
  totalQuantity: number;
  totalRevenue: number;
  returnQuantity: number;
  returnValue: number;
  netRevenue: number;
}
export interface ProfitReport extends SalesReport {
  totalCost: number;
  commissionValue: number;
  profit: number;
  profitMargin: number;
}

export interface ProfitReport extends SalesReport {
  totalCost: number;
  commissionValue: number;
  profit: number;
  profitMargin: number;
}

export interface InvoiceProfitReport{
  productId: string;
  productName: string;
  totalQuantity: number;
  totalRevenue: number;
  returnQuantity: number;
  returnValue: number;
  netRevenue: number;
  totalCost: number;
  commissionValue: number;
  profit: number;
  profitMargin: number;
}

export interface InventoryValueReport {
  productId: string;
  productName: string;
  stock: number;
  unitPrice: number;
  salesValue: number;
  costPrice: number;
  inventoryValue: number;
  minStock: number;
  maxStock: number;
  stockStatus: 'LOW' | 'HIGH' | 'NORMAL';
}

export interface InventoryTransactionReport {
  productId: string;
  productName: string;
  openingStock: number;
  openingValue: number;
  importQuantity: number;
  importValue: number;
  exportQuantity: number;
  exportValue: number;
  transferInQuantity: number; // Thêm cho TRANSFER
  transferOutQuantity: number; // Thêm cho TRANSFER
  checkAdjustments: number; // Thêm cho CHECK
  closingStock: number;
  closingValue: number;
}

export interface DestroyReport {
  productId: string;
  productName: string;
  destroyQuantity: number;
  destroyValue: number;
  reasons: string[]; // Thêm danh sách lý do hủy
}
export interface StaffSalesReport extends SalesReport {
    staffCount: number;
  }
  
  export  interface CustomerSalesReport extends SalesReport {
    customerCount: number;
  }
