export enum InventoryFilter {
  BELOW_MIN_STOCK = 'BELOW_MIN_STOCK', // Dưới định mức tồn
  ABOVE_MAX_STOCK = 'ABOVE_MAX_STOCK', // Vượt định mức tồn
  IN_STOCK = 'IN_STOCK', // Còn hàng trong kho
}

export enum ConcernType {
  SALES = 'SALES', // Bán hàng
  PROFIT = 'PROFIT', // Lợi nhuận
  STOCK_MOVEMENT = 'STOCK_MOVEMENT', // Xuất nhập tồn
  STOCK_MOVEMENT_DETAIL = 'STOCK_MOVEMENT_DETAIL', // Xuất nhập tồn chi tiết
  STAFF_SALES = 'STAFF_SALES', // Nhân viên theo hàng bán
  CUSTOMER_SALES = 'CUSTOMER_SALES', // Khách hàng theo hàng bán
  SUPPLIER_IMPORTS = 'SUPPLIER_IMPORTS', // Nhà cung cấp theo hàng nhập
  DESTROY = 'DESTROY', // Hàng hóa xuất hủy
  INVENTORY_VALUE = 'INVENTORY_VALUE', // Giá trị kho
}

export enum ProductType {
  IMPORTED = 'IMPORTED', // Hàng nhập về
  SERVICE = 'SERVICE', // Dịch vụ
  COMBO = 'COMBO', // Combo-đóng gói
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

export interface ProductAnalysisReport {
  productId: string; // Mã hàng
  productName: string; // Tên hàng
  customerCount?: number; // Số lượng khách hàng
  quantitySold?: number; // Số lượng bán
  revenue?: number; // Doanh thu
  returnQuantity?: number; // Số lượng trả
  returnValue?: number; // Giá trị trả
  netRevenue?: number; // Doanh thu thuần
  costPrice?: number; // Giá vốn
  grossProfit?: number; // Lợi nhuận gộp
  profitMargin?: number; // Tỷ suất lợi nhuận (%)
  openingStock?: number; // Tồn đầu kỳ
  openingValue?: number; // Giá trị đầu kỳ
  importedQuantity?: number; // Số lượng nhập
  importedValue?: number; // Giá trị nhập
  importedSupplierQuantity?: number; // Số lượng nhập từ NCC
  importedCheckQuantity?: number; // Số lượng nhập từ kiểm kho
  importedReturnQuantity?: number; // Số lượng nhập từ trả hàng
  importedTransferQuantity?: number; // Số lượng nhập từ chuyển kho
  importedManufactureQuantity?: number; // Số lượng nhập từ sản xuất
  exportedQuantity?: number; // Số lượng xuất
  exportedValue?: number; // Giá trị xuất
  exportedSupplierQuantity?: number; // Số lượng xuất trả NCC
  exportedCheckQuantity?: number; // Số lượng xuất từ kiểm kho
  exportedTransferQuantity?: number; // Số lượng xuất từ chuyển kho
  exportedManufactureQuantity?: number; // Số lượng xuất từ sản xuất
  exportedSaleQuantity?: number; // Số lượng xuất từ bán hàng
  exportedDestroyQuantity?: number; // Số lượng xuất từ hủy hàng
  closingStock?: number; // Tồn cuối kỳ
  closingValue?: number; // Giá trị cuối kỳ
  currentStock: number; // Tồn kho hiện tại
  sellingPrice?: number; // Giá bán
  inventoryValueBySellingPrice?: number; // Giá trị kho theo giá bán
  inventoryValueByCostPrice?: number; // Giá trị kho theo giá vốn
  minStock: number; // Định mức tồn tối thiểu
  maxStock: number; // Định mức tồn tối đa
  staffName?: string; // Tên nhân viên (nếu có)
  customerName?: string; // Tên khách hàng (nếu có)
  supplierName?: string; // Tên nhà cung cấp (nếu có)
  transactionId?: string; // Mã giao dịch (nếu có)
  transactionTime?: Date; // Thời gian giao dịch (nếu có)
  destroyQuantity?: number; // Số lượng hủy
  destroyValue?: number; // Giá trị hủy
}

export interface ProductAnalysisFilters {
  startDate: Date; // Ngày bắt đầu
  endDate: Date; // Ngày kết thúc
  branchId: string; // Chi nhánh
  channel?: string; // Kênh bán hàng
  inventoryFilter?: InventoryFilter; // Bộ lọc tồn kho
  concern: ConcernType; // Mối quan tâm
  productId?: string; // Mã hàng
  productType?: ProductType; // Loại hàng
  attributes?: { [key: string]: string }; // Thuộc tính (màu sắc, kích thước, v.v.)
  groupId?: string; // Nhóm hàng
  businessStatus?: BusinessStatus; // Trạng thái kinh doanh
  staffId?: string; // Nhân viên
  customerId?: string; // Khách hàng
  supplierId?: string; // Nhà cung cấp
  transactionType?: TransactionType; // Loại giao dịch
  page?: number;
  limit?: number;
  lastDoc?: any;
}