import { TimeFilter } from "firebase/utils/FillterTimer";

export enum OrderStatus {
    WAITING = 'WAITING',
    PENDING = 'PENDING',
    CONFIRMED = 'CONFIRMED',
    SHIPPED = 'SHIPPED',
    DELIVERED = 'DELIVERED',
    CANCELLED = 'CANCELLED',
  }
export interface ReportFilters {
  timeFilter?: TimeFilter;
  startDate?: Date;
  endDate?: Date;
  branchId?: string;
  status?: OrderStatus;
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  productId?: string;
  productName?: string;
  category?: string;
  brand?: string;
  group?: string;
  staffId?: string;
  //pagination
  page?: number;
  limit?: number;
  lastDoc?: any;
}

export interface TransactionOrderReport {
  receiptId: string; 
  createdAt: string; 
  customerName: string;
  totalQuantity: number; 
  totalAmount: number; 
}
export interface GoodsOrderReport {
  productId: string;
  productName: string;
  totalQuantity: number;
  totalAmount: number;
}