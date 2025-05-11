export enum Recipient {
  CUSTOMER = 'Khách hàng',
  SUPPLIER = 'Nhà cung cấp',
  EMPLOYEE = 'Nhân viên',
  OTHER = 'Khác',
}
export enum FundSource {
  CASH = 'Tiền mặc',
  BANK = 'Ngân hàng',
  E_WALLET = 'Ví điện tử',
  GENERAL = 'Tổng quỷ quỷ',
  POINTS = 'Điểm',
  VOUCHER = 'Voucher',
  CARD = 'Thẻ',
}
export enum TransactionType {
  REVENUE = 'Thu',
  EXPENSE = 'Chi',
}
export enum TransactionStatus {
  PAID = 'Đã thanh toán',
  CANCELLED = 'Đã hủy',
}
