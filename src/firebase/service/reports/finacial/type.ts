// Định nghĩa các mối quan tâm cho báo cáo tài chính
export enum FinancialReportConcern {
  SUMMARY = 'SUMMARY', // Báo cáo tổng hợp tài chính
}

// Định nghĩa bộ lọc cho báo cáo tài chính (chỉ lọc theo thời gian)
export interface FinancialReportFilters {
  startDate: Date;
  endDate: Date;
  branchId: string;
  concern: FinancialReportConcern;
}

// Báo cáo tài chính tổng hợp
export interface FinancialSummaryReport {
  period: string; // Thời kỳ (ví dụ: Q2/2014, Tổng)
  salesRevenue: number; // Doanh thu bán hàng (1)
  salesDeductions: number; // Giảm trừ doanh thu (2 = 2.1 + 2.2)
  commercialDiscount: number; // Chiết khấu thương mại (2.1)
  salesReturns: number; // Giá trị hàng bán bị trả lại (2.2)
  netRevenue: number; // Doanh thu thuần (3 = 1 - 2)
  costOfGoodsSold: number; // Giá vốn hàng bán (4)
  grossProfit: number; // Lợi nhuận gộp (5 = 3 - 4)
  operatingExpenses: number; // Chi phí hoạt động kinh doanh (7 = 5 + 6)
  operatingProfit: number; // Lợi nhuận thuần (8 = 5 - 7)
  otherExpenses: number; // Chi phí khác (9)
  netProfit: number; // Lợi nhuận thuần sau chi phí khác (10 = 8 - 9)
}
