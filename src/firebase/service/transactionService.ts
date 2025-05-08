import { getDocumentById, queryCollection, queryCollectionWithPagination, setDocument } from 'firebase/service/firestoreService';
import { TransactionType } from '../enums/transaction';
import { TransactionDTO, TransactionFilter, FundSummary } from '../types/transaction';
import { AppError } from 'firebase/exceptions/customException';
import { ErrorCode } from 'firebase/exceptions/errorCode';
import { serverTimestamp, Timestamp } from '@react-native-firebase/firestore';

// Utility function to filter transactions on client-side
const filterTransactions = (transactions: (TransactionDTO & { id: string })[], filter: TransactionFilter): (TransactionDTO & { id: string })[] => {
  return transactions.filter((tx) => {
    if (filter.type && tx.type !== filter.type) return false;
    if (filter.fundSource && tx.fundSource !== filter.fundSource) return false;
    if (filter.expenseType && tx.expenseType !== filter.expenseType) return false;
    if (filter.isAccounted !== undefined && tx.isAccounted !== filter.isAccounted) return false;
    if (filter.status && tx.status !== filter.status) return false;
    if (filter.createdBy && tx.createdBy !== filter.createdBy) return false;
    if (
      filter.recipientName &&
      !tx.recipientName?.toLowerCase().includes(filter.recipientName.toLowerCase())
    ) return false;
    if (filter.relatedPerson && tx.relatedPerson !== filter.relatedPerson) return false;

    const txDate = tx.createdAt instanceof Timestamp ? tx.createdAt.toDate() : new Date(tx.createdAt);
    if (filter.fromDate && txDate < new Date(filter.fromDate)) return false;
    if (filter.toDate && txDate > new Date(filter.toDate)) return false;

    return true;
  });
};

class TransactionService {
  // Tạo mã giao dịch tự động (e.g., THU001, CHI001)
  private async generateTransactionCode(type: TransactionType, branchId: string): Promise<string> {
    const prefix = type === TransactionType.REVENUE ? 'THU' : 'CHI';
    const transactions = await queryCollection<TransactionDTO>(
      `transactions/${branchId}/transactions`,
      [{ field: 'type', operator: '==', value: type }]
    );
    const count = transactions.length + 1;
    return `${prefix}${count.toString().padStart(6, '0')}`;
  }

  // Tạo phiếu thu/chi
  async createTransaction(
    transaction: TransactionDTO,
    branchId: string
  ): Promise<{ success: true; transactionId: string } | AppError> {
    try {
      const transactionId = transaction.id || await this.generateTransactionCode(transaction.type, branchId);

      const existingTransaction = await getDocumentById(
        `transactions/${branchId}/transactions`,
        transactionId
      );
      if (existingTransaction) {
        return {
          success: false,
          code: ErrorCode.ID_EXISTED,
        };
      }

      const dataWithDefaults = {
        ...transaction,
        createdAt: serverTimestamp(),
      };

      await setDocument(
        `transactions/${branchId}/transactions`,
        transactionId,
        dataWithDefaults
      );
      return { success: true, transactionId };
    } catch (error) {
      console.error('Error creating transaction:', error);
      return {
        success: false,
        code: ErrorCode.UNKNOWN_ERROR,
      };
    }
  }

  // Tính thu, chi, tồn khi có quỹ đầu kỳ
  async calculateFundSummaryFromFirestore(
    branchId: string,
    startDate: Date, // Thay đổi từ string sang Date
    endDate: Date,   // Thay đổi từ string sang Date
    beginningFund: number
  ): Promise<FundSummary> {
    // Use minimal query to reduce index requirements
    const queryParams: { field: string; operator: string; value: any }[] = [
      {
        field: 'createdAt',
        operator: '>=',
        value: startDate, // Không cần new Date(startDate) nữa
      },
      {
        field: 'createdAt',
        operator: '<=',
        value: endDate,  // Không cần new Date(endDate) nữa
      },
    ];
  
    console.log('Fund summary query params:', queryParams);
  
    try {
      const snapshot = await queryCollection<TransactionDTO>(
        `transactions/${branchId}/transactions`,
        queryParams
      );
  
      console.log('Fetched transactions for fund summary:', snapshot);
  
      const totalRevenue = snapshot
        .filter((tx) => tx.type === TransactionType.REVENUE)
        .reduce((sum, tx) => sum + tx.amount, 0);
  
      const totalExpense = snapshot
        .filter((tx) => tx.type === TransactionType.EXPENSE)
        .reduce((sum, tx) => sum + tx.amount, 0);
  
      const currentFund = beginningFund + totalRevenue - totalExpense;
  
      return {
        beginningFund,
        totalRevenue,
        totalExpense,
        currentFund,
      };
    } catch (error: any) {
      console.error('Error calculating fund summary:', error);
      if (error.code === 'failed-precondition' && error.message.includes('index')) {
        console.warn('Firestore index required for calculateFundSummaryFromFirestore. Create an index for createdAt (>=, <=) or move date filtering to client-side.');
      }
      throw error;
    }
  }
  
  // Hàm tính quỹ đầu kỳ
  async calculateBeginningFundFromFirestore(
    branchId: string,
    startDate: Date // Thay đổi từ string sang Date
  ): Promise<number> {
    // Use minimal query to reduce index requirements
    const queryParams: { field: string; operator: string; value: any }[] = [
      {
        field: 'createdAt',
        operator: '<',
        value: startDate, // Không cần new Date(startDate) nữa
      },
    ];
  
    console.log('Beginning fund query params:', queryParams);
  
    try {
      const snapshot = await queryCollection<TransactionDTO>(
        `transactions/${branchId}/transactions`,
        queryParams
      );
  
      console.log('Fetched transactions for beginning fund:', snapshot);
  
      return snapshot.reduce((sum, tx) => {
        if (tx.type === TransactionType.REVENUE) return sum + tx.amount;
        if (tx.type === TransactionType.EXPENSE) return sum - tx.amount;
        return sum;
      }, 0);
    } catch (error: any) {
      console.error('Error calculating beginning fund:', error);
      if (error.code === 'failed-precondition' && error.message.includes('index')) {
        console.warn('Firestore index required for calculateBeginningFundFromFirestore. Create an index for createdAt (<) or move date filtering to client-side.');
      }
      throw error;
    }
  }

  // Lọc danh sách giao dịch (trên client-side)
  filterTransactions(
    transactions: (TransactionDTO & { id: string })[],
    filter: TransactionFilter
  ): (TransactionDTO & { id: string })[] {
    return filterTransactions(transactions, filter);
  }

  // Lọc trực tiếp trên Firestore với phân trang
  async filterTransactionsFromFirestore(
    branchId: string,
    filter: TransactionFilter,
    page: number = 1,
    limitPerPage: number = 10,
    lastDoc?: any
  ): Promise<{ data: (TransactionDTO & { id: string })[]; lastDoc: any | null }> {
    // Chỉ lọc 1 field để tránh lỗi index (nếu cần bạn có thể chọn 'status' hoặc 'isAccounted' thay 'type')
    const queryParams: { field: string; operator: string; value: any }[] = [];
  
    if (filter.type) {
      queryParams.push({ field: 'type', operator: '==', value: filter.type });
    }
  
    try {
      const { data, lastDoc: newLastDoc } = await queryCollectionWithPagination<TransactionDTO>(
        `transactions/${branchId}/transactions`,
        queryParams,
        page,
        limitPerPage,
        lastDoc
      );
  
      // Lọc phần còn lại client-side
      const filteredData = this.filterTransactions(data, filter);
  
      return { data: filteredData, lastDoc: newLastDoc };
    } catch (error: any) {
      console.error('Error filtering transactions from Firestore:', error);
      throw error;
    }
  }
  
  // Search theo ID
  async searchTransactionById(
    id: string,
    branchId: string
  ): Promise<(TransactionDTO & { id: string }) | null> {
    try {
      const transaction = await getDocumentById<TransactionDTO>(
        `transactions/${branchId}/transactions`,
        id
      );
      return transaction ? { ...transaction, id } : null;
    } catch (error) {
      console.error('Error searching transaction by ID:', error);
      throw error;
    }
  }
}

export default new TransactionService();