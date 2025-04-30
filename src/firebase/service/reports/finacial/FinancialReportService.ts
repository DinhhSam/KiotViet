import { collection, getDocs, query, Timestamp, where } from '@react-native-firebase/firestore';
import { db } from 'firebase/config/firebase';
import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import { DiscoundType, Receipt } from 'firebase/types/receipt';
import { FinancialReportConcern, FinancialReportFilters, FinancialSummaryReport } from './type';
import { TransactionType } from 'firebase/enums/transaction';
import { TransactionDTO, ExpenseType } from 'firebase/types/transaction';

class FinancialReportService {
  // Chuyển đổi và chuẩn hóa ngày tháng
  private getValidDate(value: FirebaseFirestoreTypes.Timestamp | Date | string | undefined, docId: string): Date {
    let createdAt: Date;
    if (value instanceof Timestamp) {
      createdAt = value.toDate();
    } else if (value instanceof Date) {
      createdAt = value;
    } else if (typeof value === 'string') {
      createdAt = new Date(value);
    } else {
      console.warn(`Invalid createdAt for document ${docId}: ${value}`);
      createdAt = new Date();
    }

    if (isNaN(createdAt.getTime())) {
      console.warn(`Invalid Date for document ${docId}, using current date as fallback`);
      createdAt = new Date();
    }

    return createdAt;
  }

  // Xây dựng truy vấn Firestore
  private buildQuery(path: string, queryParams: { field: string; operator: any; value: any }[]) {
    if (!path || !queryParams) {
      throw new Error('Invalid query parameters');
    }

    const base = collection(db, path);
    const constraints = queryParams.map(({ field, operator, value }) => {
      return where(field, operator, value);
    });

    return query(base, ...constraints);
  }

  // Chia nhỏ mảng thành các nhóm tối đa 10 phần tử (giới hạn của Firestore cho toán tử "in")
  private chunkArray<T>(array: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }

  // Chuẩn hóa bộ lọc và tạo query params
  private getQueryParams(filters: FinancialReportFilters): {
    queryParams: { field: string; operator: string; value: any }[];
    startDate: Date;
    endDate: Date;
  } {
    if (!filters?.startDate || !filters?.endDate) {
      throw new Error('Start date and end date are required');
    }

    const { startDate, endDate } = filters;

    const normalizedStartDate = new Date(startDate.toISOString());
    const normalizedEndDate = new Date(endDate.toISOString());
    normalizedEndDate.setUTCHours(23, 59, 59, 999);

    const queryParams: { field: string; operator: string; value: any }[] = [
      { field: 'createdAt', operator: '>=', value: Timestamp.fromDate(normalizedStartDate) },
      { field: 'createdAt', operator: '<=', value: Timestamp.fromDate(normalizedEndDate) },
    ];

    return { queryParams, startDate: normalizedStartDate, endDate: normalizedEndDate };
  }

  // Lấy danh sách expenseTypes từ Firestore và phân loại
  private async getExpenseTypes(): Promise<{
    operatingExpenseTypes: string[];
    otherExpenseTypes: string[];
  }> {
    const expenseTypesSnap = await getDocs(collection(db, 'expenseTypes'));
    const operatingExpenseTypes: string[] = [];
    const otherExpenseTypes: string[] = [];

    for (const doc of expenseTypesSnap.docs) {
      const expenseType = doc.data() as ExpenseType;
      const expenseId = expenseType.id;
      const expenseName = expenseType.name.toLowerCase().trim();
      const normalizedName = expenseName.normalize('NFC');
      if (
        normalizedName === 'chuyển/rút'.normalize('NFC') ||
        normalizedName === 'selling' ||
        normalizedName === 'admin'
      ) {        
        operatingExpenseTypes.push(expenseId);
      } else if (
        normalizedName === 'financial' ||
        normalizedName === 'other' ||
        normalizedName === 'khác'.normalize('NFC')
      ) {
        otherExpenseTypes.push(expenseId);
      }
      
    }
console.log('operatingExpenseTypes', operatingExpenseTypes);
console.log('otherExpenseTypes', otherExpenseTypes);

    return { operatingExpenseTypes, otherExpenseTypes };
  }

  // Phương thức chính để lấy báo cáo
  async getFinancialReport(filters: FinancialReportFilters): Promise<FinancialSummaryReport[]> {
    if (!filters?.branchId || !filters?.concern) {
      throw new Error('Branch ID and concern are required');
    }

    const { queryParams, startDate, endDate } = this.getQueryParams(filters);
    const { branchId, concern } = filters;

    try {
      switch (concern) {
        case FinancialReportConcern.SUMMARY:
          return await this.getFinancialSummaryReport(branchId, queryParams, startDate, endDate);
        default:
          throw new Error('Invalid report concern');
      }
    } catch (error) {
      console.error(`Error fetching report for ${concern}:`, error);
      throw new Error(`Failed to fetch report: ${error}`);
    }
  }

  // Báo cáo tài chính tổng hợp
  private async getFinancialSummaryReport(branchId: string, queryParams: { field: string; operator: string; value: any }[], startDate: Date, endDate: Date): Promise<FinancialSummaryReport[]> {
    // Lấy danh sách expenseTypes và phân loại
    const { operatingExpenseTypes, otherExpenseTypes } = await this.getExpenseTypes();

    // Tính toán các khoảng thời gian (quý và tổng)
    const periods: { label: string; start: Date; end: Date }[] = [];
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Tính các quý trong khoảng thời gian
    while (start <= end) {
      const quarterStart = new Date(start.getFullYear(), Math.floor(start.getMonth() / 3) * 3, 1);
      const quarterEnd = new Date(quarterStart.getFullYear(), quarterStart.getMonth() + 3, 0);
      quarterEnd.setUTCHours(23, 59, 59, 999);

      if (quarterEnd > end) quarterEnd.setTime(end.getTime());
      if (quarterStart < start) quarterStart.setTime(start.getTime());

      periods.push({ label: `Q${Math.floor(quarterStart.getMonth() / 3) + 1}/${quarterStart.getFullYear()}`, start: quarterStart, end: quarterEnd });

      start.setMonth(start.getMonth() + 3);
    }

    // Thêm khoảng "Tổng"
    periods.push({ label: 'Tổng', start: startDate, end: endDate });

    const reports: FinancialSummaryReport[] = [];

    for (const period of periods) {
      const periodQueryParams = [
        { field: 'createdAt', operator: '>=', value: Timestamp.fromDate(period.start) },
        { field: 'createdAt', operator: '<=', value: Timestamp.fromDate(period.end) },
      ];

      // Lấy dữ liệu receipts
      const receipts: Receipt[] = [];
      const receiptSnap = await getDocs(this.buildQuery(`receipts/${branchId}/receipts`, periodQueryParams));
      for (const doc of receiptSnap.docs) {
        const receipt = doc.data() as Receipt;
        receipts.push({ ...receipt, id: doc.id });
      }

      // Tính toán các chỉ số
      let salesRevenue = 0;
      let commercialDiscount = 0;
      let salesReturns = 0;
      const receiptIds: string[] = [];

      for (const receipt of receipts) {
        receiptIds.push(receipt.id);
        salesRevenue += Math.max(0, receipt.paymentInfo.total || 0);

        // Tính chiết khấu thương mại
        if (receipt.paymentInfo.discount) {
          const discountValue = Math.max(0, receipt.paymentInfo.discount.value || 0);
          if (receipt.paymentInfo.discount.type === DiscoundType.PERCENTANCE) {
            const discountPercentage = Math.min(Math.max(discountValue, 0), 100);
            commercialDiscount += (salesRevenue * discountPercentage) / 100;
          } else if (receipt.paymentInfo.discount.type === DiscoundType.VND) {
            commercialDiscount += discountValue;
          }
        }
      }

      // Lấy dữ liệu returns
      const receiptIdChunks = this.chunkArray(receiptIds.filter(id => id), 10);
      for (const chunk of receiptIdChunks) {
        if (chunk.length === 0) continue;

        const returnsSnap = await getDocs(this.buildQuery(`receipts/${branchId}/return`, [
          { field: 'id', operator: 'in', value: chunk },
        ]));

        const returns: Receipt[] = [];
        for (const doc of returnsSnap.docs) {
          const returnData = doc.data() as Receipt;
          returns.push({ ...returnData, id: doc.id });
        }

        for (const returnData of returns) {
          salesReturns += Math.max(0, returnData.paymentInfo.total || 0);
        }
      }

      const salesDeductions = commercialDiscount + salesReturns;
      const netRevenue = salesRevenue - salesDeductions;

      // Tính giá vốn hàng bán (COGS)
      let costOfGoodsSold = 0;
      for (const receipt of receipts) {
        for (const item of receipt.items || []) {
          const productSnap = await getDocs(this.buildQuery(`products/${branchId}/products`, [
            { field: 'id', operator: '==', value: item.productId },
          ]));
          const product = productSnap.docs[0]?.data();
          if (product) {
            costOfGoodsSold += (product.costPrice || 0) * (item.quantity || 0);
          }
        }
      }

      const grossProfit = netRevenue - costOfGoodsSold;

      // Lấy chi phí hoạt động kinh doanh từ transactions
      let operatingExpenses = 0;
      const transactionsSnap = await getDocs(this.buildQuery(`transactions/${branchId}/transactions`, [
        ...periodQueryParams,
        { field: 'type', operator: '==', value: TransactionType.EXPENSE },
      ]));

      for (const doc of transactionsSnap.docs) {
        const transaction = doc.data() as TransactionDTO;
        console.log('transaction', transaction.expenseType);
        console.log('operatingExpenseTypes', operatingExpenseTypes);
        
        if (transaction.expenseType && operatingExpenseTypes.includes(transaction.expenseType.id)) {
          operatingExpenses += transaction.amount || 0;
        }
      }

      const operatingProfit = grossProfit - operatingExpenses;

      // Lấy chi phí khác từ transactions
      let otherExpenses = 0;
      for (const doc of transactionsSnap.docs) {
        const transaction = doc.data() as TransactionDTO;
        if (transaction.expenseType && otherExpenseTypes.includes(transaction.expenseType.id)) {
          otherExpenses += transaction.amount || 0;
        }
      }

      const netProfit = operatingProfit - otherExpenses;

      reports.push({
        period: period.label,
        salesRevenue,
        salesDeductions,
        commercialDiscount,
        salesReturns,
        netRevenue,
        costOfGoodsSold,
        grossProfit,
        operatingExpenses,
        operatingProfit,
        otherExpenses,
        netProfit,
      });
    }

    return reports;
  }
}

export default new FinancialReportService();