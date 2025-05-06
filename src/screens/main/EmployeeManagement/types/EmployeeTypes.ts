/**
 * Ví dụ Đường dẫn: src/screens/main/EmployeeManagement/types/EmployeeTypes.ts
 * File này chứa tất cả các định nghĩa kiểu dữ liệu liên quan đến form nhân viên.
 */

// --- Các kiểu dữ liệu cho các Bậc/Mục cấu hình chi tiết ---

/** Dữ liệu cho một bậc thưởng */
export interface BonusTier {
  id: string; // ID duy nhất của bậc thưởng này
  type?: string | null; // Loại hình/Tên bậc thưởng (VD: "Mốc 1", "Đạt KPI")
  revenueThreshold?: string; // Ngưỡng doanh thu để đạt thưởng (dạng string)
  bonusRate?: string; // Tỷ lệ hoặc số tiền thưởng (dạng string)
}

/** Dữ liệu cho một bậc áp dụng hoa hồng */
export interface CommissionTier {
    id: string; // ID duy nhất của bậc hoa hồng này
    type?: string | null; // Loại hình áp dụng (VD: "Doanh số cá nhân", "Sản phẩm X")
    revenueThreshold?: string; // Ngưỡng doanh thu để bắt đầu tính hoa hồng (dạng string)
    /** ID tham chiếu đến một CommissionConditionData (Bảng/Điều kiện hoa hồng cụ thể) */
    commissionTableId?: string | null;
}

/**
 * Dữ liệu cho một dòng phụ cấp cụ thể áp dụng cho nhân viên.
 * Lưu ý: Tên và số tiền ở đây có thể là giá trị cụ thể cho nhân viên này,
 * có thể được điền tự động hoặc ghi đè từ một AllowanceTypeData chung.
 */
export interface AllowanceItem {
    id: string; // ID duy nhất của dòng phụ cấp này
    name?: string; // Tên phụ cấp (VD: "Phụ cấp ăn trưa")
    amount?: string; // Số tiền phụ cấp cho nhân viên này (dạng string)
    // allowanceTypeId?: string; // Có thể thêm trường này để liên kết với AllowanceTypeData nếu cần
}

/**
 * Dữ liệu cho một dòng giảm trừ cụ thể áp dụng cho nhân viên.
 */
export interface DeductionItem {
    id: string; // ID duy nhất của dòng giảm trừ này
    name?: string; // Tên khoản giảm trừ (VD: "Đi muộn")
    amount?: string; // Số tiền giảm trừ (dạng string)
}

// --- Kiểu dữ liệu cho cấu hình chung của một Điều kiện/Bảng Hoa hồng ---
// (Dữ liệu này thường được quản lý ở một nơi riêng)
export interface CommissionConditionData {
  id: string; // ID của Bảng/Điều kiện hoa hồng
  name: string; // Tên Bảng/Điều kiện hoa hồng (VD: "HH Tết 2024")
  scope: 'all' | 'branch'; // Phạm vi áp dụng
  branchName?: string; // Tên chi nhánh nếu scope là 'branch'
  status: 'active' | 'inactive'; // Trạng thái áp dụng
}

// --- Định nghĩa các mã cho Loại Phụ Cấp ---
export type AllowanceTypeCode = 'daily_fixed' | 'monthly_fixed' | 'monthly_workday';

// --- Định nghĩa các mã cho Hình thức Thụ hưởng Phụ Cấp ---
export type BenefitFormatCode = 'vnd' | 'percent_salary';

/**
 * Kiểu dữ liệu cho cấu hình chung của một "Loại Phụ Cấp"
 * (Dữ liệu được quản lý bởi modal AddAllowanceTypeModal, thường lưu ở nơi riêng)
 */
export interface AllowanceTypeData {
  id?: string; // ID của Loại phụ cấp (có khi đã lưu)
  name: string; // Tên Loại phụ cấp (VD: "Hỗ trợ Xăng xe")
  allowanceType: AllowanceTypeCode; // Mã loại tính phụ cấp
  amount: string; // Số tiền gốc của loại phụ cấp này
  benefitFormat: BenefitFormatCode; // Hình thức thụ hưởng gốc
}


// --- Interface Chính: Dữ liệu của Form Nhân Viên ---
export interface EmployeeFormData {
  // Thông tin cá nhân
  avatarUri?: string | null;
  employeeCode?: string; // Mã nhân viên
  phoneNumber: string; // Số điện thoại (bắt buộc)
  fullName: string; // Họ và tên (bắt buộc)
  salaryLevel: string | null; // Bậc lương
  email?: string;
  facebook?: string;
  address?: string; // Địa chỉ chi tiết
  area?: string | null; // Khu vực/Tỉnh/Thành phố
  ward?: string | null; // Phường/Xã
  birthday?: string | null; // Ngày sinh (YYYY-MM-DD hoặc dạng khác tùy DatePicker)
  gender?: 'Nam' | 'Nữ' | 'Khác' | null; // Giới tính
  idCard?: string; // Số CMND/CCCD

  // Thông tin công việc
  payingBranch?: string | null; // Chi nhánh trả lương
  workingBranches?: string; // Các chi nhánh làm việc (có thể là chuỗi ID cách nhau bởi dấu phẩy)
  startDate?: string | null; // Ngày bắt đầu làm việc
  department?: string | null; // Phòng ban
  position?: string | null; // Chức danh
  loginAccount?: string | null; // Tài khoản đăng nhập hệ thống
  mobileDevice?: string; // Thiết bị di động đăng ký
  note?: string; // Ghi chú chung

  // Thiết lập Lương cơ bản
  salaryType?: string | null; // Loại lương (VD: "Cố định", "Theo giờ")
  salaryTemplate?: string | null; // Mẫu lương áp dụng

  // Bật/Tắt các cấu hình lương chi tiết
  enableBonus?: boolean;
  enableCommission?: boolean;
  enableAllowances?: boolean;
  enableDeductions?: boolean;

  // Dữ liệu chi tiết cho Thưởng
  bonusType?: string | null; // Loại thưởng (VD: "Doanh số", "KPI")
  bonusCalculationMethod?: string | null; // Hình thức tính thưởng
  bonusTiers?: BonusTier[]; // Danh sách các bậc thưởng

  // Dữ liệu chi tiết cho Hoa hồng
  commissionTiers?: CommissionTier[]; // Danh sách các bậc hoa hồng

  // Dữ liệu chi tiết cho Phụ cấp
  allowances?: AllowanceItem[]; // Danh sách các dòng phụ cấp cụ thể cho NV này

  // Dữ liệu chi tiết cho Giảm trừ
  deductions?: DeductionItem[]; // Danh sách các dòng giảm trừ cụ thể cho NV này

  // Thuế & Ngân hàng
  applyPersonalIncomeTax?: boolean; // Có áp dụng thuế TNCN không?
  bankName?: string | null; // Tên ngân hàng
  bankBranch?: string | null; // Chi nhánh ngân hàng
  accountHolderName?: string | null; // Tên chủ tài khoản
  accountNumber?: string | null; // Số tài khoản
  debt?: number; // Công nợ (nếu có)
}