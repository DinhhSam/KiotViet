// Định nghĩa các loại kênh bán hàng
export enum SalesChannel {
  DIRECT = 'Bán trực tiếp',
  FACEBOOK = 'Facebook',
  INSTAGRAM = 'Instagram',
  OTHER = 'Khác',
  UNKNOWN = 'Không xác định', // Dùng nếu có dữ liệu không khớp
}


// Định nghĩa các mối quan tâm cho báo cáo kênh bán hàng
export enum SalesChannelReportConcern {
  SALES_BY_CHANNEL = 'SALES_BY_CHANNEL',
  PROFIT_BY_CHANNEL = 'PROFIT_BY_CHANNEL',
}

// Định nghĩa bộ lọc cho báo cáo kênh bán hàng
export interface ChannelReportFilters {
  startDate: Date;
  endDate: Date;
  branchId: string;
  concern: SalesChannelReportConcern;
  productId?: string; // Hàng hóa
  categoryId?: string; // Loại hàng
  brandId?: string; // Thương hiệu
  groupId?: string; // Nhóm hàng
  sourceId?: string; // Nguồn bán
  chanelId?: string; // Kênh bán
}

// Báo cáo bán hàng theo kênh
export interface SalesByChannelReport {
  channel: SalesChannel;
  revenue: number;
  returnAmount: number;
  netRevenue: number;
}

// Báo cáo lợi nhuận theo kênh
export interface ProfitByChannelReport {
  channel: SalesChannel;
  totalAmount: number; // Tổng tiền hàng
  totalDiscount: number; // Giảm giá
  totalRevenue: number; // Doanh thu
  totalCOGS: number; // Giá vốn
  grossProfit: number; // Lợi nhuận gộp
  returnFee: number; // Phí trả DTGH (Delivery To Goods Handling)
}