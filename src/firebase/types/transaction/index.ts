import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import { FundSource, Recipient, TransactionStatus, TransactionType } from '../../enums/transaction';

//transaction(thu chi)
export interface TransactionDTO {
  id: string;
  type: TransactionType;
  amount: number;
  date: string;
  time: string;
  branchId: string;
  fundSource: FundSource;
  expenseType?: ExpenseType;
  phone?: string;
  address?: string;
  employee?: string;
  relatedPerson?: Recipient;
  recipient?: PersonSendOrReceive;
  note?: string;
  isAccounted: boolean;
  status: TransactionStatus;
  createdAt: Date;
  createdBy: string;
}

//transaction fillter
export type TransactionFilter = {
  branchId: string;
  type?: TransactionType;
  fundSource?: FundSource;
  fromDate?: Date;
  toDate?: Date;
  expenseType?: ExpenseType;
  isAccounted?: boolean;
  status?: TransactionStatus;
  createdByList?: string[];
  recipientName?: string;
  phone?: string;
  relatedPerson?: Recipient;
};

// transaction stats
export interface TransactionStatsDTO {
  // Tổng số tiền theo từng loại (thu)
  incomeByCategory: Record<string, number>;

  // Tổng số tiền theo từng loại (chi)
  expenseByCategory: Record<string, number>;

  // Dữ liệu biểu đồ thu/chi theo tháng
  monthlyChartData: {
    month: string;
    income: number;
    expense: number;
  }[];
}

export interface ExpenseType {
  id: string;
  name: string;
  description: string;
  type: TransactionType
}
export interface ExpenseTypeFilter {
  type?: TransactionType;
  name?: string; // Lọc theo tên
}
export interface FundSummary {
  beginningFund: number;
  totalRevenue: number;
  totalExpense: number;
  currentFund: number;
}

export interface PersonSendOrReceive{
  id: string;
  name: string;             // Tên người nộp (bắt buộc)
  type: 'PersonSend' | 'PersonReceive';
  phone?: string;           // Điện thoại (tùy chọn)
  address?: string;         // Địa chỉ (tùy chọn)
  region?: string;          // Tỉnh/Thành phố - Quận/Huyện
  ward?: string;            // Phường/Xã
  note?: string;            // Ghi chú
  createdAt: Date;
  createdBy: string;
}