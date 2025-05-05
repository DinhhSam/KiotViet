import { collection, getDocs, query, Timestamp, where, FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import { db } from 'firebase/config/firebase';
import { InventoryReport, ProductReport, ReceiptPaymentReport, ReportConcern, ReportFilters, SaleReport, SummaryReport } from './type';
import { FundSource, TransactionType } from 'firebase/enums/transaction';
import { TransactionDTO } from 'firebase/types/transaction';
import { ReceiptStatus } from 'firebase/types/receipt';

// Định nghĩa các type cụ thể cho dữ liệu từ Firestore
interface ReceiptDTO {
  id?: string;
  createdAt: FirebaseFirestoreTypes.Timestamp | Date | string;
  status?: string; // Thêm status để phân biệt sale và return
  items: Array<{
    productId: string;
    productName?: string;
    quantity: number;
    totalPrice: number;
  }>;
  paymentInfo?: {
    total: number;
    vat?: number;
    paymentMethod?: string;
  };
  customerId?: string;
  voucherId?: string;
}

interface PaymentDTO {
  createdAt: FirebaseFirestoreTypes.Timestamp | Date | string;
  paymentInfo?: {
    total: number;
    paymentMethod?: string;
  };
  supplierId?: string;
  voucherId?: string;
}

interface InventorySnapshotDTO {
  productId: string;
  productName?: string;
  quantity: number;
  date: FirebaseFirestoreTypes.Timestamp | Date | string;
}

interface InventoryTransactionDTO {
  productId: string;
  productName?: string;
  type: 'IMPORT' | 'EXPORT';
  quantity: number;
  status: string;
  createdAt: FirebaseFirestoreTypes.Timestamp | Date | string;
}

class EndOfDayReportService {
  // Hàm tiện ích để xử lý createdAt
  private getValidDate(value: FirebaseFirestoreTypes.Timestamp | Date | string | null, docId: string): Date {
    let createdAt: Date;
    if (value instanceof Timestamp) {
      createdAt = value.toDate();
    } else if (value instanceof Date) {
      createdAt = value;
    } else if (typeof value === 'string') {
      createdAt = new Date(value);
    } else {
      console.warn(`Invalid createdAt for document ${docId}: ${value}`);
      createdAt = new Date(); // Giá trị mặc định
    }

    if (isNaN(createdAt.getTime())) {
      console.warn(`Invalid Date for document ${docId}, using current date as fallback`);
      createdAt = new Date();
    }

    return createdAt;
  }

  // Tạo query với các điều kiện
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

  // Tạo queryParams từ filters
  private getQueryParams(filters: ReportFilters): {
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

  // Lấy báo cáo cuối ngày theo mối quan tâm
  async getEndOfDayReport(filters: ReportFilters) {
    if (!filters?.branchId || !filters?.concern) {
      throw new Error('Branch ID and concern are required');
    }

    const { queryParams } = this.getQueryParams(filters);
    const { branchId, concern } = filters;

    try {
      switch (concern) {
        case ReportConcern.SALE:
          return await this.getSaleReport(branchId, queryParams);
        case ReportConcern.RECEIPT_PAYMENT:
          return await this.getReceiptPaymentReport(branchId, queryParams);
        case ReportConcern.PRODUCT:
          return await this.getProductReport(branchId, queryParams);
        case ReportConcern.SUMMARY:
          return await this.getSummaryReport(branchId, queryParams);
        case ReportConcern.INVENTORY:
          return await this.getInventoryReport(branchId, queryParams);
        default:
          throw new Error('Invalid report concern');
      }
    } catch (error) {
      console.error(`Error fetching report for ${concern}:`, error);
      throw new Error(`Failed to fetch report: ${error}`);
    }
  }

  // Báo cáo bán hàng
  private async getSaleReport(branchId: string, queryParams: { field: string; operator: string; value: any }[]): Promise<SaleReport[]> {
    const transactions: SaleReport[] = [];

    // Lấy dữ liệu bán hàng (SALE)
    const saleQueryParams = [
      ...queryParams,
      { field: 'status', operator: '==', value: ReceiptStatus.PAID },
    ];
    const saleSnap = await getDocs(this.buildQuery(`receipts/${branchId}/receipts`, saleQueryParams));
    for (const doc of saleSnap.docs) {
      const receipt = doc.data() as ReceiptDTO;
      const createdAt = this.getValidDate(receipt.createdAt, doc.id);

      let totalQuantity = 0;
      let totalRevenue = 0;
      for (const item of receipt.items || []) {
        totalQuantity += item.quantity || 0;
        totalRevenue += item.totalPrice || 0;
      }

      transactions.push({
        transactionId: doc.id,
        createdAt,
        quantity: totalQuantity,
        revenue: totalRevenue,
        customerPayment: receipt.paymentInfo?.total || 0,
        vat: receipt.paymentInfo?.vat || 0,
        returnAmount: 0,
        netRevenue: receipt.paymentInfo?.total || 0,
      });
    }

    // Lấy dữ liệu trả hàng (RETURN)
    const returnQueryParams = [
      ...queryParams,
      { field: 'status', operator: '==', value: ReceiptStatus.RETURNED },
    ];
    const returnSnap = await getDocs(this.buildQuery(`receipts/${branchId}/receipts`, returnQueryParams));
    for (const doc of returnSnap.docs) {
      const returnDoc = doc.data() as ReceiptDTO;
      const createdAt = this.getValidDate(returnDoc.createdAt, doc.id);
      const dateStr = createdAt.toISOString().split('T')[0];

      let totalReturnAmount = 0;
      for (const item of returnDoc.items || []) {
        totalReturnAmount += item.totalPrice || 0;
      }

      // Cập nhật transaction dựa trên ngày thay vì transactionId
      transactions.forEach(t => {
        const transactionDateStr = t.createdAt.toISOString().split('T')[0];
        if (transactionDateStr === dateStr) {
          t.returnAmount += totalReturnAmount; // Cộng dồn returnAmount cho cùng ngày
          t.netRevenue -= totalReturnAmount;
        }
      });
    }

    return transactions;
  }

  // Báo cáo thu chi
  private async getReceiptPaymentReport(
    branchId: string,
    queryParams: { field: string; operator: string; value: any }[]
  ): Promise<ReceiptPaymentReport[]> {
    const transactions: ReceiptPaymentReport[] = [];

    // Lấy dữ liệu thu (REVENUE)
    const revenueQueryParams = [
      ...queryParams,
      { field: 'type', operator: '==', value: TransactionType.REVENUE },
    ];
    const revenueSnap = await getDocs(this.buildQuery(`transactions/${branchId}/transactions`, revenueQueryParams));
    for (const doc of revenueSnap.docs) {
      const transaction = doc.data() as TransactionDTO;
      const createdAt = this.getValidDate(transaction.createdAt, doc.id);

      transactions.push({
        receiptId: doc.id,
        source: transaction.recipientName || 'Khách lẻ',
        type: TransactionType.REVENUE,
        createdAt,
        voucherId: '',
      });
    }

    // Lấy dữ liệu chi (EXPENSE)
    const expenseQueryParams = [
      ...queryParams,
      { field: 'type', operator: '==', value: TransactionType.EXPENSE },
    ];
    const expenseSnap = await getDocs(this.buildQuery(`transactions/${branchId}/transactions`, expenseQueryParams));
    for (const doc of expenseSnap.docs) {
      const transaction = doc.data() as TransactionDTO;
      const createdAt = this.getValidDate(transaction.createdAt, doc.id);

      transactions.push({
        receiptId: doc.id,
        source: transaction.recipientName || 'Nhà cung cấp',
        type: TransactionType.EXPENSE,
        createdAt,
        voucherId: '',
      });
    }

    // Sắp xếp theo createdAt
    transactions.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

    return transactions;
  }

  // Báo cáo hàng hóa
  private async getProductReport(branchId: string, queryParams: { field: string; operator: string; value: any }[]): Promise<ProductReport[]> {
    const productMap: { [key: string]: ProductReport } = {};

    // Lấy dữ liệu bán hàng (SALE)
    const saleQueryParams = [
      ...queryParams,
      { field: 'status', operator: '==', value: ReceiptStatus.PAID },
    ];
    const saleSnap = await getDocs(this.buildQuery(`receipts/${branchId}/receipts`, saleQueryParams));
    for (const doc of saleSnap.docs) {
      const receipt = doc.data() as ReceiptDTO;
      for (const item of receipt.items || []) {
        const productId = item.productId;
        if (!productId) continue; // Bỏ qua nếu productId không tồn tại

        if (!productMap[productId]) {
          productMap[productId] = {
            productId,
            productName: item.productName || 'Unknown',
            saleQuantity: 0,
            revenue: 0,
            returnQuantity: 0,
            returnValue: 0,
            netRevenue: 0,
          };
        }
        productMap[productId].saleQuantity += item.quantity || 0;
        productMap[productId].revenue += item.totalPrice || 0;
        productMap[productId].netRevenue += item.totalPrice || 0;
      }
    }

    // Lấy dữ liệu trả hàng (RETURN)
    const returnQueryParams = [
      ...queryParams,
      { field: 'status', operator: '==', value: ReceiptStatus.RETURNED },
    ];
    const returnSnap = await getDocs(this.buildQuery(`receipts/${branchId}/receipts`, returnQueryParams));
    for (const doc of returnSnap.docs) {
      const returnDoc = doc.data() as ReceiptDTO;
      for (const item of returnDoc.items || []) {
        const productId = item.productId;
        if (!productId) continue;

        if (!productMap[productId]) {
          productMap[productId] = {
            productId,
            productName: item.productName || 'Unknown',
            saleQuantity: 0,
            revenue: 0,
            returnQuantity: 0,
            returnValue: 0,
            netRevenue: 0,
          };
        }
        productMap[productId].returnQuantity += item.quantity || 0;
        productMap[productId].returnValue += item.totalPrice || 0;
        productMap[productId].netRevenue -= item.totalPrice || 0;
      }
    }

    return Object.values(productMap);
  }

  // Báo cáo tổng hợp
  private async getSummaryReport(branchId: string, queryParams: { field: string; operator: string; value: any }[]): Promise<SummaryReport> {
    const report: SummaryReport = {
      receiptPayment: { type: TransactionType.REVENUE, cash: 0, transfer: 0, card: 0, wallet: 0, points: 0, voucher: 0, total: 0 },
      sales: { cash: 0, transfer: 0, card: 0, wallet: 0, points: 0, voucher: 0, total: 0 },
      transactionCount: { cash: 0, transfer: 0, card: 0, wallet: 0, points: 0, voucher: 0 },
      productSummary: [], // Thêm mới
    };

    // Tổng kết thu (REVENUE)
    const revenueQueryParams = [
      ...queryParams,
      { field: 'type', operator: '==', value: TransactionType.REVENUE },
    ];
    const receiptSnap = await getDocs(this.buildQuery(`transactions/${branchId}/transactions`, revenueQueryParams));
    for (const doc of receiptSnap.docs) {
      const transaction = doc.data() as TransactionDTO;
      const amount = transaction.amount || 0;
      const method = transaction.fundSource || FundSource.CASH;

      report.receiptPayment.type = TransactionType.REVENUE;
      report.receiptPayment.total += amount;

      if (method === FundSource.CASH) {
        report.receiptPayment.cash += amount;
        report.transactionCount.cash += 1;
      } else if (method === FundSource.BANK) {
        report.receiptPayment.transfer += amount;
        report.transactionCount.transfer += 1;
      } else if (method === FundSource.E_WALLET) {
        report.receiptPayment.wallet += amount;
        report.transactionCount.wallet += 1;
      }
    }

    // Tổng kết chi (EXPENSE)
    const expenseQueryParams = [
      ...queryParams,
      { field: 'type', operator: '==', value: TransactionType.EXPENSE },
    ];
    const paymentSnap = await getDocs(this.buildQuery(`transactions/${branchId}/transactions`, expenseQueryParams));
    for (const doc of paymentSnap.docs) {
      const transaction = doc.data() as TransactionDTO;
      const amount = transaction.amount || 0;
      const method = transaction.fundSource || FundSource.CASH;

      report.receiptPayment.type = TransactionType.EXPENSE;
      report.receiptPayment.total -= amount;

      if (method === FundSource.CASH) {
        report.receiptPayment.cash -= amount;
      } else if (method === FundSource.BANK) {
        report.receiptPayment.transfer -= amount;
      } else if (method === FundSource.E_WALLET) {
        report.receiptPayment.wallet -= amount;
      }
    }

    // Tổng kết bán hàng & Hàng hóa
    const saleQueryParams = [
      ...queryParams,
      { field: 'status', operator: '==', value: ReceiptStatus.PAID },
    ];
    const saleSnap = await getDocs(this.buildQuery(`receipts/${branchId}/receipts`, saleQueryParams));
    for (const doc of saleSnap.docs) {
      const receipt = doc.data() as ReceiptDTO;
      const amount = receipt.paymentInfo?.total || 0;
      const method = receipt.paymentInfo?.paymentMethod || 'cash';

      // Tổng kết doanh số
      report.sales.total += amount;
      if (method === 'cash') {
        report.sales.cash += amount;
      } else if (method === 'transfer') {
        report.sales.transfer += amount;
      } else if (method === 'wallet') {
        report.sales.wallet += amount;
      }

      // Tổng kết Hàng hóa
      const items = receipt.items || [];
      const itemCount = items.length;
      const quantity = items.reduce((sum, item) => sum + (item.quantity || 0), 0);

      report.productSummary?.push({
        transactionId: receipt.id || doc.id,
        itemCount,
        quantity,
      });
    }

    return report;
  }

  // Báo cáo tồn kho
  private async getInventoryReport(branchId: string, queryParams: { field: string; operator: string; value: any }[]): Promise<InventoryReport[]> {
    const inventoryMap: { [key: string]: InventoryReport } = {};

    // Lấy dữ liệu tồn đầu kỳ
    const snapshotSnap = await getDocs(this.buildQuery(`inventorySnapshots/${branchId}/snapshots`, [
      { field: 'date', operator: '==', value: Timestamp.fromDate(queryParams[0].value) },
    ]));
    for (const doc of snapshotSnap.docs) {
      const snapshot = doc.data() as InventorySnapshotDTO;
      const productId = snapshot.productId;
      if (!productId) continue;

      inventoryMap[productId] = {
        productId,
        productName: snapshot.productName || 'Unknown',
        openingStock: snapshot.quantity || 0,
        importQuantity: 0,
        exportQuantity: 0,
        closingStock: snapshot.quantity || 0,
      };
    }

    // Lấy dữ liệu nhập/xuất trong ngày
    const inventoryQueryParams = [...queryParams, {
      field: 'status',
      operator: '==',
      value: 'completed',
    }];
    const inventorySnap = await getDocs(this.buildQuery(`inventoryTransactions/${branchId}/inventoryTransactions`, inventoryQueryParams));
    for (const doc of inventorySnap.docs) {
      const inv = doc.data() as InventoryTransactionDTO;
      const productId = inv.productId;
      if (!productId) continue;

      if (!inventoryMap[productId]) {
        inventoryMap[productId] = {
          productId,
          productName: inv.productName || 'Unknown',
          openingStock: 0,
          importQuantity: 0,
          exportQuantity: 0,
          closingStock: 0,
        };
      }

      if (inv.type === 'IMPORT') {
        inventoryMap[productId].importQuantity += inv.quantity || 0;
        inventoryMap[productId].closingStock += inv.quantity || 0;
      } else if (inv.type === 'EXPORT') {
        inventoryMap[productId].exportQuantity += inv.quantity || 0;
        inventoryMap[productId].closingStock -= inv.quantity || 0;
      }
    }

    return Object.values(inventoryMap);
  }
}

export default new EndOfDayReportService();