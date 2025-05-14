export interface Transaction {
  id: string;
  voucherCode: string; // Mã phiếu
  time: string;        // Thời gian
  transactionType: 'Thu' | 'Chi'; // Loại (Thu/Chi)
  amount: number;      // Giá trị
  partner?: string;     // Người nộp/nhận (Tên)
  partnerCode?: string; // Mã người nộp/nhận
  phone?: string;       // Số điện thoại
  address?: string;     // Địa chỉ
  status: string;      // Trạng thái
  notes?: string;       // Ghi chú
  ledgerType: 'Tiền mặt' | 'Ngân hàng'; // Loại sổ quỹ

  // --- Các trường cần thêm cho giao diện chi tiết ---
  branchName?: string;         // Tên chi nhánh
  paymentReason?: string;      // Loại thu chi chi tiết (VD: "Thu Tiền khách trả")
  createdBy?: string;          // Người tạo (đã có trong comment, thêm vào đây)
  employeeName?: string;       // Nhân viên thực hiện (có thể trùng người tạo)
  payerType?: string;          // Đối tượng nộp (VD: "Khách hàng", "Nhà cung cấp")
  relatedInvoiceId?: string;   // Mã hóa đơn liên quan
  transferContent?: string;    // Nội dung chuyển khoản (nếu là ngân hàng)
  accountName?: string;        // Tên tài khoản (nếu là ngân hàng)
  accountNumber?: string;      // Số tài khoản (nếu là ngân hàng)
  // ... các trường khác nếu cần
}

export interface Column {
  key: string;
  title: string | React.ReactNode;
  width?: number | string;
  dataIndex?: keyof Transaction | (keyof Transaction)[];
  render?: (value: any, record: Transaction, index: number) => React.ReactNode;
  isDefaultVisible?: boolean;
  sortable?: boolean;
}