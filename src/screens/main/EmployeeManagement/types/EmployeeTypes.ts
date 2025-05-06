
export interface BonusTier {
  id: string; 
  type?: string | null; 
  revenueThreshold?: string; 
  bonusRate?: string; 

}

// Interface cho một bậc hoa hồng
export interface CommissionTier {
    id: string;
    type?: string | null; 
    revenueThreshold?: string;
    commissionTableId?: string | null; 
}


export interface AllowanceItem {
    id: string;
    name?: string; 
    amount?: string; 
}


export interface DeductionItem {
    id: string;
    name?: string; 
    amount?: string; 
}


// Interface chính cho dữ liệu form nhân viên
export interface EmployeeFormData {
  avatarUri?: string | null;
  employeeCode?: string;
  phoneNumber: string;
  fullName: string;
  salaryLevel: string | null;
  email?: string;
  facebook?: string;
  address?: string;
  area?: string | null; // Giữ null, xử lý bằng || '' trong component
  ward?: string | null; // Giữ null, xử lý bằng || '' trong component
  birthday?: string | null; // Giữ null, xử lý bằng || '' hoặc DatePicker
  gender?: 'Nam' | 'Nữ' | 'Khác' | null;
  idCard?: string;

  // --- Thông tin công việc ---
  payingBranch?: string | null; // Giữ null, xử lý bằng || '' trong component
  workingBranches?: string; // <<< ĐÃ ĐỔI THÀNH string
  startDate?: string | null; // Giữ null, xử lý bằng || '' hoặc DatePicker
  department?: string | null; // Giữ null, xử lý bằng || '' trong component
  position?: string | null; // Giữ null, xử lý bằng || '' trong component
  loginAccount?: string | null; // Giữ null, xử lý bằng || '' trong component
  mobileDevice?: string;
  note?: string;

  // --- Thiết lập Lương ---
  salaryType?: string | null; // Giữ null, xử lý bằng || '' hoặc Picker
  salaryTemplate?: string | null; // Giữ null, xử lý bằng || '' hoặc Picker

  // --- Bật/Tắt các mục cấu hình ---
  enableBonus?: boolean;
  enableCommission?: boolean;
  enableAllowances?: boolean;
  enableDeductions?: boolean;

  // --- Dữ liệu chi tiết cho Thưởng ---
  bonusType?: string | null; // Giữ null, xử lý bằng || '' hoặc Picker
  bonusCalculationMethod?: string | null; // Giữ null, xử lý bằng || '' hoặc Picker
  bonusTiers?: BonusTier[];

  // --- Dữ liệu chi tiết cho Hoa hồng ---
  commissionTiers?: CommissionTier[];

  // --- Dữ liệu chi tiết cho Phụ cấp ---
  allowances?: AllowanceItem[];

  // --- Dữ liệu chi tiết cho Giảm trừ ---
  deductions?: DeductionItem[];

  // --- Thuế & Ngân hàng ---
  applyPersonalIncomeTax?: boolean;
  bankName?: string | null; // Giữ null, xử lý bằng || '' trong component
  bankBranch?: string | null; // Giữ null, xử lý bằng || '' trong component
  accountHolderName?: string | null; // Giữ null, xử lý bằng || '' trong component
  accountNumber?: string | null; // Giữ null, xử lý bằng || '' trong component

  debt?: number;
}