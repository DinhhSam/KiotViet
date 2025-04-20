import { BonusType, Form, SalaryType } from 'firebase/enums/employee';

export interface Salary {
  salaryType: SalaryType;
  salaryTemplateId?: string;

  bonusType?: BonusType;
  from?: Form;
  bonuses?: Bonus[];

  commissions?: Commission[];
  allowances?: Allowance[];
  deductions?: Deduction[];
}
// Thưởng
export interface Bonus {
  pure: number;
  rewards: number;
}
// Hoa hồng
export interface Commission {
  pure: number;
  rewards: number;
}
// Phụ cấp
export interface Allowance {
  name: string;
  type: string;
  amount: number;
}
// Giảm trừ
export interface Deduction {
  reason: string;
  type: string;
  amount: number;
}
