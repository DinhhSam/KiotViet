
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
  email?: string;
  facebook?: string;
  address?: string;
  area?: string | null;
  ward?: string | null;
  birthday?: string | null;
  gender?: 'Nam' | 'Nữ' | 'Khác' | null;
  idCard?: string;

  // --- Thông tin công việc ---
  payingBranch?: string | null;
  workingBranches?: string[];
  startDate?: string | null;
  department?: string | null;
  position?: string | null;
  loginAccount?: string | null;
  mobileDevice?: string;
  note?: string;

  // --- Thiết lập Lương ---
  salaryType?: string | null;
  salaryTemplate?: string | null;

  // --- Bật/Tắt các mục cấu hình ---
  enableBonus?: boolean;
  enableCommission?: boolean; 
  enableAllowances?: boolean;
  enableDeductions?: boolean;

  // --- Dữ liệu chi tiết cho Thưởng ---
  bonusType?: string | null;
  bonusCalculationMethod?: string | null;
  bonusTiers?: BonusTier[];

  // --- Dữ liệu chi tiết cho Hoa hồng ---
  commissionTiers?: CommissionTier[]; 

  // --- Dữ liệu chi tiết cho Phụ cấp ---
  allowances?: AllowanceItem[];

  // --- Dữ liệu chi tiết cho Giảm trừ ---
  deductions?: DeductionItem[];

  // --- Thuế & Ngân hàng ---
  applyPersonalIncomeTax?: boolean;
  bankName?: string | null;
  bankBranch?: string | null;
  accountHolderName?: string | null;
  accountNumber?: string | null;

  debt?: number;
}