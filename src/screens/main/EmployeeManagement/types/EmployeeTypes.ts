/** Dữ liệu cho một bậc thưởng */
export interface BonusTier {
  id: string; 
  type?: string | null; 
  revenueThreshold?: string; 
  bonusRate?: string; 
}

/** Dữ liệu cho một bậc áp dụng hoa hồng */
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

export interface CommissionConditionData {
  id: string; 
  name: string; 
  scope: 'all' | 'branch';
  branchName?: string;
  status: 'active' | 'inactive'; 
}

// --- Định nghĩa các mã cho Loại Phụ Cấp ---
export type AllowanceTypeCode = 'daily_fixed' | 'monthly_fixed' | 'monthly_workday';

// --- Định nghĩa các mã cho Hình thức Thụ hưởng Phụ Cấp ---
export type BenefitFormatCode = 'vnd' | 'percent_salary';


export interface AllowanceTypeData {
  id?: string; 
  name: string; 
  allowanceType: AllowanceTypeCode; 
  amount: string; 
  benefitFormat: BenefitFormatCode; 
}


export interface EmployeeFormData {
  // Thông tin cá nhân
  avatarUri?: string | null;
  employeeCode?: string; 
  phoneNumber: string; 
  fullName: string; 
  salaryLevel: string | null; 
  email?: string;
  facebook?: string;
  address?: string; 
  area?: string | null; 
  ward?: string | null; 
  birthday?: string | null; 
  gender?: 'Nam' | 'Nữ' | 'Khác' | null; 
  idCard?: string; 

  // Thông tin công việc
  payingBranch?: string | null; 
  workingBranches?: string;
  startDate?: string | null; 
  department?: string | null; 
  position?: string | null;
  loginAccount?: string | null; 
  mobileDevice?: string; 
  note?: string;

  // Thiết lập Lương cơ bản
  salaryType?: string | null; 
  salaryTemplate?: string | null; 

  // Bật/Tắt các cấu hình lương chi tiết
  enableBonus?: boolean;
  enableCommission?: boolean;
  enableAllowances?: boolean;
  enableDeductions?: boolean;

  // Dữ liệu chi tiết cho Thưởng
  bonusType?: string | null; 
  bonusCalculationMethod?: string | null;
  bonusTiers?: BonusTier[]; 

  // Dữ liệu chi tiết cho Hoa hồng
  commissionTiers?: CommissionTier[]; 
  // Dữ liệu chi tiết cho Phụ cấp
  allowances?: AllowanceItem[]; 

  // Dữ liệu chi tiết cho Giảm trừ
  deductions?: DeductionItem[]; 

  // Thuế & Ngân hàng
  applyPersonalIncomeTax?: boolean; 
  bankName?: string | null; 
  bankBranch?: string | null; 
  accountHolderName?: string | null; 
  accountNumber?: string | null; 
  debt?: number; 
}