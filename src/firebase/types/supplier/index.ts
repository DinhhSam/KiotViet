export interface Supplier {
  id?: string;
  branch: string; // Chi nhánh
  name: string; // Tên nhà cung cấp
  code?: string; // Mã nhà cung cấp (tự động)
  phone?: string; // Điện thoại
  email?: string; // Email

  // Thông tin địa chỉ
  address?: {
    street?: string; // Địa chỉ
    area?: string; // Khu vực
    ward?: string; // Phường/Xã
  };

  // Thông tin nhóm
  group?: string; // Nhóm nhà cung cấp
  note?: string; // Ghi chú

  // Thông tin xuất hoá đơn
  invoiceInfo?: {
    companyName?: string; // Tên công ty
    taxCode?: string; // Mã số thuế
  };

  // Metadata
  createdAt?: Date;
  updatedAt?: Date;
  createdBy?: string;
  updatedBy?: string;
}
