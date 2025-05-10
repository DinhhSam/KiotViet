// Enum cho các mối quan tâm của báo cáo
export enum OrderReportConcern {
  ORDER_LIST = 'ORDER_LIST', 
  ORDER_BY_PRODUCT = 'ORDER_BY_PRODUCT', 
}

// Type cho bộ lọc báo cáo
export interface ReportFilters {
  startDate: Date;
  endDate: Date;
  branchId: string;
  concern: OrderReportConcern;
  status?: string;
  customer?: string;
  salesChannel?: string;
  salesChannelDetail?: string;
  product?: string;
  productType?: string;
  brand?: string;
  productGroup?: string;
  employee?: string;
}

// Type cho báo cáo danh sách đơn đặt hàng
export interface OrderListReport {
  orderId: string;
  createdAt: Date;
  customerName: string;
  quantity: number;
  totalPrice: number;
  discount: number;
  vat: number;
  finalPrice: number;
  paidAmount: number;
  remainingAmount: number;
  status: string;
}

// Type cho báo cáo đặt hàng theo hàng hóa
export interface OrderByProductReport {
  productId: string;
  productName: string;
  orderedQuantity: number;
  listedValue: number;
  orderedValue: number;
  discount: number;
  receivedQuantity: number;
  remainingQuantity: number;
}
