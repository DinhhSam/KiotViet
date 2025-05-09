export enum InventoryFilter {
  BELOW_MIN_STOCK = 'BELOW_MIN_STOCK', // Dưới định mức tồn
  ABOVE_MAX_STOCK = 'ABOVE_MAX_STOCK', // Vượt định mức tồn
  IN_STOCK = 'IN_STOCK', // Còn hàng trong kho
}

export enum TransactionType {
  IMPORT = 'IMPORT', // Nhập kho
  EXPORT = 'EXPORT', // Xuất kho
  SALE = 'SALE', // Bán hàng
  RETURN = 'RETURN', // Trả hàng
  INVENTORY_CHECK = 'INVENTORY_CHECK', // Kiểm kho
  TRANSFER = 'TRANSFER', // Chuyển kho
  MANUFACTURE = 'MANUFACTURE', // Sản xuất
  DESTROY = 'DESTROY', // Hủy hàng
}

export enum BusinessStatus {
  ACTIVE = 'ACTIVE', // Đang kinh doanh
  INACTIVE = 'INACTIVE', // Ngừng kinh doanh
}
// Enum định nghĩa các loại mối quan tâm (ConcernType)
export enum ConcernType {
  SALES = 'SALES',                    // Bán hàng
  PROFIT = 'PROFIT',                  // Lợi nhuận
  INVENTORY_VALUE = 'INVENTORY_VALUE', // Giá trị kho
  STOCK_MOVEMENT = 'STOCK_MOVEMENT',  // Xuất nhập tồn
  STOCK_MOVEMENT_DETAIL = 'STOCK_MOVEMENT_DETAIL', // Xuất nhập tồn chi tiết
  DESTROY = 'DESTROY',                // Xuất hủy
  STAFF_SALES = 'STAFF_SALES',        // Nhân viên theo bán hàng
  CUSTOMER_SALES = 'CUSTOMER_SALES',  // Khách theo hàng bán
  SUPPLIER_IMPORTS = 'SUPPLIER_IMPORTS', // Nhà cung cấp theo nhập hàng
}

// Base interface chứa các trường chung cho tất cả báo cáo
export interface BaseProductAnalysisReport {
  productId: string;
  productName: string;
  sellingPrice: number;
  costPrice: number;
}

// SALES: Số liệu bán và trả hàng
export interface SalesAnalysisReport extends BaseProductAnalysisReport {
  quantitySold: number;
  revenue: number;
  returnQuantity: number;
  returnValue: number;
  returnPrice: number; // Giá trả = returnValue / returnQuantity
  customerCount: number;
  netRevenue: number; // Doanh thu ròng = revenue - returnValue
}

// PROFIT: Số liệu lợi nhuận
export interface ProfitAnalysisReport extends BaseProductAnalysisReport {
  quantitySold: number;
  revenue: number;
  returnQuantity: number;
  returnValue: number;
  netRevenue: number;
  costOfGoodsSold: number; // Giá vốn = quantitySold * costPrice
  profit: number; // Lợi nhuận = netRevenue - costOfGoodsSold
  profitMargin: number; // Tỷ suất lợi nhuận = profit / netRevenue * 100
}

// INVENTORY_VALUE: Giá trị kho
export interface InventoryValueAnalysisReport extends BaseProductAnalysisReport {
  currentStock: number;
  minStock: number;
  maxStock: number;
  inventoryValueBySellingPrice: number; // Giá trị kho theo giá bán
  inventoryValueByCostPrice: number; // Giá trị kho theo giá vốn
}

// STOCK_MOVEMENT: Xuất nhập tồn
export interface StockMovementAnalysisReport extends BaseProductAnalysisReport {
  currentStock: number;
  openingStock: number;
  openingValue: number;
  closingStock: number;
  closingValue: number;
  importedQuantity: number;
  importedValue: number;
  importedSupplierQuantity: number;
  importedCheckQuantity: number;
  importedTransferQuantity: number;
  importedReturnQuantity: number;
  exportedQuantity: number;
  exportedValue: number;
  exportedSaleQuantity: number;
  exportedDestroyQuantity: number;
  exportedSupplierQuantity: number;
}

// STOCK_MOVEMENT_DETAIL: Xuất nhập tồn chi tiết
export interface StockMovementDetailAnalysisReport extends StockMovementAnalysisReport {
  transactionId: string; // ID giao dịch
  transactionTime: Date; // Thời gian giao dịch
}

// DESTROY: Xuất hủy
export interface DestroyAnalysisReport extends BaseProductAnalysisReport {
  destroyQuantity: number;
  destroyValue: number;
}

// STAFF_SALES: Nhân viên theo bán hàng
export interface StaffSalesAnalysisReport extends BaseProductAnalysisReport {
  staffName: string;
  quantitySold: number;
  revenue: number;
  returnQuantity: number;
  returnValue: number;
  customerCount: number;
  netRevenue: number;
}

// CUSTOMER_SALES: Khách theo hàng bán
export interface CustomerSalesAnalysisReport extends BaseProductAnalysisReport {
  customerName: string;
  quantitySold: number;
  revenue: number;
  returnQuantity: number;
  returnValue: number;
  netRevenue: number;
}

// SUPPLIER_IMPORTS: Nhà cung cấp theo nhập hàng
export interface SupplierImportsAnalysisReport extends BaseProductAnalysisReport {
  productId: string;         // Mã hàng
  productName: string;       // Tên hàng
  supplierName: string;      // Tên nhà cung cấp
  supplierCount?: number;    // Số lượng nhà cung cấp (nếu SL NCC là số lượng nhà cung cấp) - Thêm trường này
  importedQuantity: number;  // Số lượng nhập (SL nhập)
  importedValue: number;     // Giá trị nhập
  returnQuantity?: number;   // Số lượng trả - Thêm trường này
  returnValue?: number;      // Giá trị trả
  netRevenue: number;        // Giá trị nhập ròng (Giá trị thuần)
}

// Kết hợp tất cả thành một type tổng quát
export type ProductAnalysisReport =
  | SalesAnalysisReport
  | ProfitAnalysisReport
  | InventoryValueAnalysisReport
  | StockMovementAnalysisReport
  | StockMovementDetailAnalysisReport
  | DestroyAnalysisReport
  | StaffSalesAnalysisReport
  | CustomerSalesAnalysisReport
  | SupplierImportsAnalysisReport;

// Filters để lấy dữ liệu
export interface AnalysisFilters {
  concern: ConcernType;
  startDate?: Date;
  endDate?: Date;
  chanelId?: string;
  staffId?: string;
  customerId?: string;
  supplierId?: string;
  productIds?: string[];
  transactionType?: string; // Loại giao dịch kho
  page?: number;
  limit?: number;
  lastDoc?: any;
}