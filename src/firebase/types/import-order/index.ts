export interface ImportOrderItem {
  productId: string; // Mã hàng
  productName: string; // Tên hàng
  quantity: number; // Số lượng
  unitPrice: number; // Đơn giá
  totalPrice: number; // Thành tiền
  discount?: number; // Giảm giá (nếu có)
  note?: string; // Ghi chú
}

export enum ImportOrderStatus {
  PENDING = 'pending', // Chờ nhập kho
  IMPORTED = 'imported', // Nhập kho
  RETURN = 'returned', // Hoàn trả
}

export interface ImportOrder {
  id?: string; // Mã phiếu nhập (tự động)
  branchId: string; // Mã chi nhánh
  supplierId?: string; // Mã nhà cung cấp
  supplierName?: string; // Tên nhà cung cấp
  orderCode?: string; // Mã đặt hàng nhập
  items: ImportOrderItem[]; // Danh sách hàng nhập
  status: ImportOrderStatus; // Trạng thái phiếu

  totalQuantity: number; // Tổng số lượng hàng nhập
  totalAmount: number; // Tổng tiền hàng
  discount?: number; // Tổng giảm giá
  amountToPay: number; // Cần trả nhà cung cấp
  paidByCash?: number; // Tiền mặt đã trả
  paidByBank?: number; // Tiền trả qua ngân hàng

  debt?: number; // Tính vào công nợ
  note?: string; // Ghi chú

  createdAt?: Date; // Ngày tạo phiếu
  createdBy?: string; // Người tạo
  returnBy?: string; // Người trả
  updatedAt?: Date; // Ngày cập nhật
  updatedBy?: string; // Người cập nhật
}
