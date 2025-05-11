import { collection, FieldValue, FirebaseFirestoreTypes, getDocs, query, Timestamp, where } from '@react-native-firebase/firestore';
import { db } from 'firebase/config/firebase';
import { InventoryReport, ProductReport, ReceiptPaymentReport, ReportConcern, SaleReport, SummaryReport } from './type';
import { FundSource, TransactionType } from 'firebase/enums/transaction';
import { TransactionDTO } from 'firebase/types/transaction';
import { SaleReportFilters, ReceiptPaymentReportFilters, ProductReportFilters, SummaryReportFilters } from './type';
import { PaymentMethod, Receipt, ReceiptStatus } from 'firebase/types/receipt';
import customerService from 'firebase/service/customerService';

interface PaymentDTO {
  createdAt: FirebaseFirestoreTypes.Timestamp | Date | string;
  paymentInfo?: {
    total: number;
    paymentMethod?: PaymentMethod;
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
  private getValidDate(value: FirebaseFirestoreTypes.Timestamp | Date | string | FieldValue | undefined | null, docId: string): Date {
    let createdAt: Date;
    if (value instanceof Timestamp) {
      createdAt = value.toDate();
    } else if (value instanceof Date) {
      createdAt = value;
    } else if (typeof value === 'string') {
      createdAt = new Date(value);
    } else if (value instanceof FieldValue) {
      createdAt = new Date();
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

  private getQueryParams(filters: SaleReportFilters | ReceiptPaymentReportFilters | ProductReportFilters | SummaryReportFilters) {
    if (!filters?.startDate || !filters?.endDate || !filters?.branchId || !filters?.concern) {
      throw new Error('Start date, end date, branch ID, and concern are required');
    }

    const normalizedStartDate = new Date(filters.startDate.toISOString());
    const normalizedEndDate = new Date(filters.endDate.toISOString());
    normalizedEndDate.setUTCHours(23, 59, 59, 999);

    const queryParams: { field: string; operator: string; value: any }[] = [
      { field: 'createdAt', operator: '>=', value: Timestamp.fromDate(normalizedStartDate) },
      { field: 'createdAt', operator: '<=', value: Timestamp.fromDate(normalizedEndDate) },
    ];

    switch (filters.concern) {
      case ReportConcern.SALE:
      case ReportConcern.PRODUCT:
        break;
      case ReportConcern.RECEIPT_PAYMENT:
        const receiptFilters = filters as ReceiptPaymentReportFilters;
        if (receiptFilters.transactionType) {
          queryParams.push({ field: 'type', operator: '==', value: receiptFilters.transactionType });
        } else {
          queryParams.push({ field: 'type', operator: 'in', value: [TransactionType.REVENUE, TransactionType.EXPENSE] });
        }
        break;
      case ReportConcern.SUMMARY:
        queryParams.push({ field: 'type', operator: 'in', value: [TransactionType.REVENUE, TransactionType.EXPENSE] });
        break;
      case ReportConcern.INVENTORY:
        queryParams.push({ field: 'status', operator: '==', value: 'completed' });
        break;
    }

    return { queryParams, startDate: normalizedStartDate, endDate: normalizedEndDate };
  }

  async getEndOfDayReport(filters: SaleReportFilters | ReceiptPaymentReportFilters | ProductReportFilters | SummaryReportFilters) {
    if (!filters?.branchId || !filters?.concern) {
      throw new Error('Branch ID and concern are required');
    }

    const { queryParams, startDate, endDate } = this.getQueryParams(filters);
    const { branchId, concern } = filters;

    try {
      switch (concern) {
        case ReportConcern.SALE:
          return await this.getSaleReport(branchId, queryParams, filters as SaleReportFilters, startDate, endDate);
        case ReportConcern.RECEIPT_PAYMENT:
          return await this.getReceiptPaymentReport(branchId, queryParams, filters as ReceiptPaymentReportFilters, startDate, endDate);
        case ReportConcern.PRODUCT:
          return await this.getProductReport(branchId, queryParams, filters as ProductReportFilters, startDate, endDate);
        case ReportConcern.SUMMARY:
          return await this.getSummaryReport(branchId, queryParams, filters as SummaryReportFilters, startDate, endDate);
        case ReportConcern.INVENTORY:
          return await this.getInventoryReport(branchId, queryParams, startDate, endDate);
        default:
          throw new Error('Invalid report concern');
      }
    } catch (error) {
      console.error(`Error fetching report for ${concern}:`, error);
      throw new Error(`Failed to fetch report: ${error}`);
    }
  }

  private async getSaleReport(
    branchId: string,
    queryParams: { field: string; operator: string; value: any }[],
    filters: SaleReportFilters,
    startDate: Date,
    endDate: Date
  ): Promise<SaleReport[]> {
    const transactions: SaleReport[] = [];
  
    // Lấy dữ liệu bán hàng từ receipts
    const saleSnap = await getDocs(this.buildQuery(`receipts/${branchId}/receipts`, queryParams));
  
    for (const doc of saleSnap.docs) {
      const receipt = doc.data() as Receipt;
      const createdAt = this.getValidDate(receipt.createdAt, doc.id);
  
      // Bộ lọc
      if (filters.customerName && !this.matchCustomer(receipt.customerId, filters.customerName, branchId)) continue;
      if (filters.employeeId && receipt.createdBy && receipt.createdBy !== filters.employeeId) continue;
      if (filters.creatorId && receipt.createdBy && receipt.createdBy !== filters.creatorId) continue;
      if (filters.paymentMethod && receipt.paymentInfo?.paymentMethod !== filters.paymentMethod) continue;
  
      // Tính toán các chỉ số
      let totalQuantity = 0;
      let totalRevenue = 0;
      let discount = 0;
  
      for (const item of receipt.items || []) {
        discount += item.discount?.value || 0;
        totalQuantity += item.quantity || 0;
        totalRevenue += Number(item.totalPrice || 0);
      }
  
      const vat = 0;
      const customerPayment = 0;
  
      transactions.push({
        transactionId: doc.id,
        createdAt,
        quantity: totalQuantity,
        revenue: totalRevenue,
        customerPayment,
        vat,
        returnAmount: 0,
        netRevenue: totalRevenue - discount - vat || 0, // Có thể là total = revenue - discount + vat + phụ phí
        type: 'RECEIPT', // => Giao dịch bán hàng
      });
    }
  
    // Lấy dữ liệu trả hàng từ returns
    const returnSnap = await getDocs(this.buildQuery(`receipts/${branchId}/returns`, queryParams));
  
    for (const doc of returnSnap.docs) {
      const returnReceipt = doc.data() as Receipt;
      const createdAt = this.getValidDate(returnReceipt.createdAt, doc.id);
  
      if (filters.customerName && !this.matchCustomer(returnReceipt.customerId, filters.customerName, branchId)) continue;
      if (filters.employeeId && returnReceipt.createdBy && returnReceipt.createdBy !== filters.employeeId) continue;
      if (filters.creatorId && returnReceipt.createdBy && returnReceipt.createdBy !== filters.creatorId) continue;
      if (filters.paymentMethod && returnReceipt.paymentInfo?.paymentMethod !== filters.paymentMethod) continue;
  
      let totalQuantity = 0;
      let totalReturnAmount = 0;
      
      for (const item of returnReceipt.items || []) {
        totalReturnAmount += Number(item.totalPrice || 0);
        totalQuantity += item.quantity || 0;
      }
  
      transactions.push({
        transactionId: doc.id,
        createdAt,
        quantity: totalQuantity,
        revenue: 0,
        customerPayment: 0,
        vat: 0,
        returnAmount: totalReturnAmount,
        netRevenue: -totalReturnAmount,
        type: 'RETURN'
      });
    }
    console.log(transactions);
    
    return transactions;
  }
  

  private async matchCustomer(customerId: string | undefined, customerName: string, branchId: string): Promise<boolean> {
    const customer = await customerService.getCustomerById(customerId || '', branchId);
    return customer?.fullName === customerName;
  }

  private matchDateRange(date: Date, startDate: Date, endDate: Date): boolean {
    return date >= startDate && date <= endDate;
  }

  private async getReceiptPaymentReport(
    branchId: string,
    queryParams: { field: string; operator: string; value: any }[],
    filters: ReceiptPaymentReportFilters,
    startDate: Date,
    endDate: Date
  ): Promise<ReceiptPaymentReport[]> {
    const transactions: ReceiptPaymentReport[] = [];

    const snap = await getDocs(this.buildQuery(`transactions/${branchId}/transactions`, queryParams));
    for (const doc of snap.docs) {
      const transaction = doc.data() as TransactionDTO;
      const createdAt = this.getValidDate(transaction.createdAt, doc.id);

      if (filters.employeeId && transaction.createdBy && transaction.createdBy !== filters.employeeId) continue;
      if (filters.creatorId && transaction.createdBy && transaction.createdBy !== filters.creatorId) continue;
      if (filters.source && (transaction.recipient?.name || 'Khách lẻ') !== filters.source) continue;
      if (filters.paymentMethod && transaction.fundSource !== filters.paymentMethod) continue;

      transactions.push({
        transactionId: doc.id,
        amount: transaction.amount || 0,
        source: transaction.recipient?.name || 'Khách lẻ',
        type: transaction.type as TransactionType,
        createdAt,
      });
    }

    transactions.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    return transactions;
  }

  private async getProductReport(
    branchId: string,
    queryParams: { field: string; operator: string; value: any }[],
    filters: ProductReportFilters,
    startDate: Date,
    endDate: Date
  ): Promise<ProductReport[]> {
    const productMap: { [key: string]: ProductReport } = {};

    // Lấy dữ liệu bán hàng từ receipts
    const saleSnap = await getDocs(this.buildQuery(`receipts/${branchId}/receipts`, queryParams));
    for (const doc of saleSnap.docs) {
      const receipt = doc.data() as Receipt;
      const createdAt = this.getValidDate(receipt.createdAt, doc.id);

      if (filters.customerName && !this.matchCustomer(receipt.customerId, filters.customerName, branchId)) continue;
      if (filters.employeeId && receipt.createdBy && receipt.createdBy !== filters.employeeId) continue;

      for (const item of receipt.items || []) {
        const productId = item.productId;
        if (!productId) continue;

        if (filters.productName && !item.productName?.includes(filters.productName)) continue;

        const quantity = Number(item.quantity) || 0;
        const totalPrice = Number(item.totalPrice) || 0;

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

        productMap[productId].saleQuantity += quantity;
        productMap[productId].revenue += totalPrice;
        productMap[productId].netRevenue += totalPrice;
      }
    }

    // Lấy dữ liệu trả hàng từ returns
    const returnSnap = await getDocs(this.buildQuery(`receipts/${branchId}/returns`, queryParams));
    for (const doc of returnSnap.docs) {
      const receipt = doc.data() as Receipt;
      const createdAt = this.getValidDate(receipt.createdAt, doc.id);

      if (filters.customerName && !this.matchCustomer(receipt.customerId, filters.customerName, branchId)) continue;
      if (filters.employeeId && receipt.createdBy && receipt.createdBy !== filters.employeeId) continue;

      for (const item of receipt.items || []) {
        const productId = item.productId;
        if (!productId) continue;

        if (filters.productName && !item.productName?.includes(filters.productName)) continue;

        const quantity = Number(item.quantity) || 0;
        const totalPrice = Number(item.totalPrice) || 0;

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

        productMap[productId].returnQuantity += quantity;
        productMap[productId].returnValue += totalPrice;
        productMap[productId].netRevenue -= totalPrice;
      }
    }

    return Object.values(productMap);
  }


  private async getSummaryReport(
    branchId: string,
    queryParams: { field: string; operator: string; value: any }[],
    filters: SummaryReportFilters,
    startDate: Date,
    endDate: Date
  ): Promise<SummaryReport> {
    if (!branchId || !startDate || !endDate) {
      throw new Error('Invalid input parameters');
    }

    const report: SummaryReport = {
      receiptPayment: { cash: 0, transfer: 0, card: 0, wallet: 0, points: 0, voucher: 0, total: 0, type: TransactionType.REVENUE },
      sales: { cash: 0, transfer: 0, card: 0, wallet: 0, points: 0, voucher: 0, total: 0 },
      transactionCount: { cash: 0, transfer: 0, card: 0, wallet: 0, points: 0, voucher: 0 },
      productSummary: [],
    };

    try {
      // Transactions
      const receiptSnap = await getDocs(this.buildQuery(`transactions/${branchId}/transactions`, queryParams));
      for (const doc of receiptSnap.docs) {
        const transaction = doc.data() as TransactionDTO;
        if (filters.employeeId && transaction.createdBy !== filters.employeeId) continue;
        if (filters.creatorId && transaction.createdBy !== filters.creatorId) continue;

        const amount = transaction.amount || 0;
        const method = transaction.fundSource || FundSource.CASH;

        if (transaction.type === TransactionType.REVENUE) {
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
          } else if (method === FundSource.CARD) {
            report.receiptPayment.card += amount;
            report.transactionCount.card += 1;
          } else if (method === FundSource.POINTS) {
            report.receiptPayment.points += amount;
            report.transactionCount.points += 1;
          } else if (method === FundSource.VOUCHER) {
            report.receiptPayment.voucher += amount;
            report.transactionCount.voucher += 1;
          }
        } else if (transaction.type === TransactionType.EXPENSE) {
          report.receiptPayment.total -= amount;
          if (method === FundSource.CASH) {
            report.receiptPayment.cash -= amount;
            report.transactionCount.cash += 1;
          } else if (method === FundSource.BANK) {
            report.receiptPayment.transfer -= amount;
            report.transactionCount.transfer += 1;
          } else if (method === FundSource.E_WALLET) {
            report.receiptPayment.wallet -= amount;
            report.transactionCount.wallet += 1;
          } else if (method === FundSource.CARD) {
            report.receiptPayment.card -= amount;
            report.transactionCount.card += 1;
          } else if (method === FundSource.POINTS) {
            report.receiptPayment.points -= amount;
            report.transactionCount.points += 1;
          } else if (method === FundSource.VOUCHER) {
            report.receiptPayment.voucher -= amount;
            report.transactionCount.voucher += 1;
          }
        }
      }

      // Sales
      const saleQueryParams = [
        { field: 'createdAt', operator: '>=', value: Timestamp.fromDate(startDate) },
        { field: 'createdAt', operator: '<=', value: Timestamp.fromDate(endDate) },
      ];
      const saleSnap = await getDocs(this.buildQuery(`receipts/${branchId}/receipts`, saleQueryParams));
      for (const doc of saleSnap.docs) {
        const receipt = doc.data() as Receipt;
        if (filters.employeeId && receipt.createdBy !== filters.employeeId) continue;
        if (filters.creatorId && receipt.createdBy !== filters.creatorId) continue;

        const amount = Number(receipt.paymentInfo?.total) || 0;
        const method = receipt.paymentInfo?.paymentMethod || PaymentMethod.CASH;

        report.sales.total += amount;
        if (method === PaymentMethod.CASH) {
          report.sales.cash += amount;
        } else if (method === PaymentMethod.TRANSFER) {
          report.sales.transfer += amount;
        } else if (method === PaymentMethod.E_WALLET) {
          report.sales.wallet += amount;
        } else if (method === PaymentMethod.CARD) {
          report.sales.card += amount;
        } else if (method === PaymentMethod.POINTS) {
          report.sales.points += amount;
        } else if (method === PaymentMethod.VOUCHER) {
          report.sales.voucher += amount;
        }

        const items = receipt.items || [];
        const itemCount = items.length;
        const quantity = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

        report.productSummary?.push({
          transactionId: receipt.id || doc.id,
          itemCount,
          quantity,
        });
      }

      // Returns
      const returnSnap = await getDocs(this.buildQuery(`receipts/${branchId}/returns`, saleQueryParams));
      for (const doc of returnSnap.docs) {
        const receipt = doc.data() as Receipt;
        if (filters.employeeId && receipt.createdBy !== filters.employeeId) continue;
        if (filters.creatorId && receipt.createdBy !== filters.creatorId) continue;

        const amount = Number(receipt.paymentInfo?.total) || 0;
        const method = receipt.paymentInfo?.paymentMethod || PaymentMethod.CASH;

        report.sales.total -= amount;
        if (method === PaymentMethod.CASH) {
          report.sales.cash -= amount;
        } else if (method === PaymentMethod.TRANSFER) {
          report.sales.transfer -= amount;
        } else if (method === PaymentMethod.E_WALLET) {
          report.sales.wallet -= amount;
        } else if (method === PaymentMethod.CARD) {
          report.sales.card -= amount;
        } else if (method === PaymentMethod.POINTS) {
          report.sales.points -= amount;
        } else if (method === PaymentMethod.VOUCHER) {
          report.sales.voucher -= amount;
        }
      }

      return report;
    } catch (error) {
      console.error('Error generating summary report:', error);
      throw new Error('Failed to generate summary report');
    }
  }

  private async getInventoryReport(branchId: string, queryParams: { field: string; operator: string; value: any }[], startDate: Date, endDate: Date): Promise<InventoryReport[]> {
    const inventoryMap: { [key: string]: InventoryReport } = {};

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

    const inventorySnap = await getDocs(this.buildQuery(`inventoryTransactions/${branchId}/inventoryTransactions`, queryParams));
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