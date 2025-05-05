import { FieldValue, FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import { AllowanceType, ApplyStatus, BonusType, DeductionConditionType, DeductionType, Form, SalaryType, ScopeType } from 'firebase/enums/employee';

export interface Salary {
  salaryType: SalaryType;
  salaryTable: ConditionSalary[];
  salaryTemplateId?: string;

  bonusType?: BonusType;
  from?: Form;
  bonuses?: Bonus[];

  commissions?: CommissionTable[];
  allowances?: Allowance[];
  deductions?: Deduction[];
}
interface rewardType {
  from: 'VND' | 'PERCENT';
  value: number;
}
export interface Bonus {
  id?: string;
  revenue: number;
  reward: rewardType;
}
interface ConditionSalary {
  workShifts: WorkShift;
  shiftWage: ShiftWage;
}
// New Types
export interface Deduction {
  id?: string;
  name: string;
  deductionType : DeductionType;
  deductionConditionType ?: DeductionConditionType;
  conditionCount: number; // Số lần or Số block
  amount: number; // khoan giảm trừ
  createdAt?: FirebaseFirestoreTypes.Timestamp | FieldValue;
  updatedAt?: FirebaseFirestoreTypes.Timestamp | FieldValue;
}

export interface WorkShift {
  id?: string;
  name: string;
  type: 'custom' | 'default';                         // Tên ca (ví dụ: Ca sáng, Ca A, v.v.)
  workingTime: {
    start: string;                      // Giờ bắt đầu làm việc (ví dụ: "07:00")
    end: string;                        // Giờ kết thúc làm việc (ví dụ: "11:00")
  };
  allowedCheckIn: {
    start: string;                      // Giờ cho phép bắt đầu chấm công (ví dụ: "04:00")
    end: string;                        // Giờ kết thúc cho phép chấm công (ví dụ: "14:00")
  };
  createdAt?: string;
  updatedAt?: string;
}
export interface ShiftWage {
  name?: string;            
  wage: number;  
  saturday?: number; 
  sunday?: number;    
  holiday?: number; 
  festival?: number;  
}

export interface Allowance {
  id?: string;
  name: string;
  type: AllowanceType; 
  allowanceReceiveType: 'VND' | 'PERCENT';
  amount: number;
  createdAt?: FirebaseFirestoreTypes.Timestamp | FieldValue;
  updatedAt?: FirebaseFirestoreTypes.Timestamp | FieldValue;
}

export interface Department {
  id?: string;
  name: string;
  description?: string;
  status: 'active' | 'inactive';
  createdAt?: FirebaseFirestoreTypes.Timestamp | FieldValue;
  updatedAt?: FirebaseFirestoreTypes.Timestamp | FieldValue;
}

export interface CommissionTable {
  id?: string;
  name: string;
  revenue: number;
  scopeType: ScopeType;
  applyStatus: ApplyStatus;
  applyBranches: string[];
  createdAt?: FirebaseFirestoreTypes.Timestamp | FieldValue;
  updatedAt?: FirebaseFirestoreTypes.Timestamp | FieldValue;
}
