import { getDocumentById, queryCollection, queryCollectionWithPagination, setDocument } from 'firebase/service/firestoreService';
import { TransactionType } from '../enums/transaction';
import { TransactionDTO, TransactionFilter, FundSummary } from '../types/transaction';
import COLLECTIONS from 'firebase/collectionNames';
import { AppError } from 'firebase/exceptions/customException';
import { ErrorCode } from 'firebase/exceptions/errorCode';
import { serverTimestamp } from '@react-native-firebase/firestore';

// Tạo phiếu thu/chi
class TransactionService {
  // Tạo mã giao dịch tự động (e.g., THU001, CHI001)
  private async generateTransactionCode(type: TransactionType, branchId: string): Promise<string> {
    const prefix = type === TransactionType.REVENUE ? 'THU' : 'CHI';
    const transactions = await queryCollection<TransactionDTO>(
      `transactions/${branchId}/transactions`, // Thay đổi đường dẫn
      [{ field: 'type', operator: '==', value: type }]
    );
    const count = transactions.length + 1;
    return `${prefix}${count.toString().padStart(6, '0')}`; 
  }

  // Tạo phiếu thu/chi
  async createTransaction(
    transaction: TransactionDTO,
    branchId: string // Thêm branchId vào tham số
  ): Promise<{ success: true; transactionId: string } | AppError> {
    try {
      // Tạo id tự động
      const transactionId = transaction.id || await this.generateTransactionCode(transaction.type, branchId);

      // Kiểm tra xem id đã tồn tại chưa trong subcollection của chi nhánh
      const existingTransaction = await getDocumentById(
        `transactions/${branchId}/transactions`, // Thay đổi đường dẫn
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
        `transactions/${branchId}/transactions`, // Thay đổi đường dẫn
        transactionId,
        dataWithDefaults
      );
      return { success: true, transactionId };
    } catch (error) {
      console.log('error', error);
      
      return {
        success: false,
        code: ErrorCode.UNKNOWN_ERROR,
      };
    }
  }

  // Tính thu, chi, tồn khi có quỹ đầu kỳ
  async calculateFundSummaryFromFirestore(
    branchId: string, // Thêm branchId vào tham số
    startDate: string,
    endDate: string,
    beginningFund: number
  ): Promise<FundSummary> {
    const snapshot = await queryCollection<TransactionDTO>(
      `transactions/${branchId}/transactions`, // Thay đổi đường dẫn
      [
        {
          field: 'createdAt',
          operator: '>=',
          value: new Date(startDate),
        },
        {
          field: 'createdAt',
          operator: '<=',
          value: new Date(endDate),
        },
      ]
    );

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
  }

  // Tính quỹ đầu kỳ
  async calculateBeginningFundFromFirestore(
    branchId: string, // Thêm branchId vào tham số
    startDate: string
  ): Promise<number> {
    const snapshot = await queryCollection<TransactionDTO>(
      `transactions/${branchId}/transactions`, // Thay đổi đường dẫn
      [
        {
          field: 'createdAt',
          operator: '<',
          value: new Date(startDate),
        },
      ]
    );

    return snapshot.reduce((sum, tx) => {
      if (tx.type === TransactionType.REVENUE) return sum + tx.amount;
      if (tx.type === TransactionType.EXPENSE) return sum - tx.amount;
      return sum;
    }, 0);
  }

  // Lọc danh sách giao dịch (trên client-side)
  filterTransactions(
    transactions: TransactionDTO[],
    filter: TransactionFilter
  ): TransactionDTO[] {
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
      )
        return false;
      if (filter.relatedPerson && tx.relatedPerson !== filter.relatedPerson) return false;

      const txDate = new Date(tx.date);
      if (filter.fromDate && txDate < new Date(filter.fromDate)) return false;
      if (filter.toDate && txDate > new Date(filter.toDate)) return false;

      return true;
    });
  }

  // Lọc trực tiếp trên Firestore với phân trang
  async filterTransactionsFromFirestore(
    branchId: string, // Thêm branchId vào tham số
    filter: TransactionFilter,
    page: number = 1,
    limitPerPage: number = 10,
    lastDoc?: any
  ): Promise<{ data: (TransactionDTO & { id: string })[]; lastDoc: any }> {
    const queryParams: { field: string; operator: any; value: any }[] = [];

    if (filter.type) {
      queryParams.push({ field: 'type', operator: '==', value: filter.type });
    }

    if (filter.fundSource) {
      queryParams.push({ field: 'fundSource', operator: '==', value: filter.fundSource });
    }

    if (filter.expenseType) {
      queryParams.push({ field: 'expenseType', operator: '==', value: filter.expenseType });
    }

    if (filter.isAccounted !== undefined) {
      queryParams.push({ field: 'isAccounted', operator: '==', value: filter.isAccounted });
    }

    if (filter.status) {
      queryParams.push({ field: 'status', operator: '==', value: filter.status });
    }

    if (filter.createdBy) {
      queryParams.push({ field: 'createdBy', operator: '==', value: filter.createdBy });
    }

    if (filter.fromDate) {
      queryParams.push({ field: 'date', operator: '>=', value: new Date(filter.fromDate) });
    }

    if (filter.toDate) {
      queryParams.push({ field: 'date', operator: '<=', value: new Date(filter.toDate) });
    }

    try {
      const { data, lastDoc: newLastDoc } = await queryCollectionWithPagination<TransactionDTO>(
        `transactions/${branchId}/transactions`, // Thay đổi đường dẫn
        queryParams,
        page,
        limitPerPage,
        lastDoc
      );

      const filteredData = this.filterTransactions(data, filter);
      return { data: filteredData, lastDoc: newLastDoc };
    } catch (error) {
      console.error('Error filtering transactions from Firestore:', error);
      throw error;
    }
  }

  // Search theo ID
  async searchTransactionById(
    id: string,
    branchId: string // Thêm branchId vào tham số
  ): Promise<(TransactionDTO & { id: string }) | null> {
    try {
      const transaction = await getDocumentById<TransactionDTO>(
        `transactions/${branchId}/transactions`, // Thay đổi đường dẫn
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