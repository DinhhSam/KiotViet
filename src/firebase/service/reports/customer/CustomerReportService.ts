import { Timestamp } from 'firebase/firestore';
import { getCollection, getDocumentById, queryCollectionWithPagination } from 'firebase/service/firestoreService';
import { Customer, CustomerGroup } from 'firebase/types/customer';
import { DiscountType, Receipt, ReceiptStatus } from 'firebase/types/receipt';
import {
  CustomerSalesReportConcern,
  ReportFilters,
  SalesReport,
  ProfitReport,
  DebtReport,
  SalesByCustomerReport,
  CustomerSalesReport,
} from './type';
import { TimeFilter } from 'firebase/utils/FillterTimer';
import { calculateDateRange } from 'firebase/utils/DateUtils';
import { FirebaseFirestoreTypes, orderBy } from '@react-native-firebase/firestore';
import { Product } from 'firebase/types';

class CustomerReportService {
  private getValidDate(value:  FirebaseFirestoreTypes.Timestamp | Timestamp | Date | string | undefined, docId: string): Date {
    let date: Date;
    if (value instanceof Timestamp) {
      date = value.toDate();
    } else if (value instanceof Date) {
      date = value;
    } else if (typeof value === 'string') {
      date = new Date(value);
    } else {
      date = new Date();
    }

    if (isNaN(date.getTime())) {
      console.warn(`Invalid date for document ${docId}, using current date as fallback`);
      date = new Date();
    }

    return date;
  }

  private normalizeTimeFilters(filters: ReportFilters): { startDate: Date; endDate: Date } {
    let startDate: Date;
    let endDate: Date;

    if (filters.timeFilter === TimeFilter.CUSTOM) {
      if (!filters.startDate || !filters.endDate) {
        throw new Error('Invalid report concern');
      }
      startDate = this.getValidDate(filters.startDate, 'startDate');
      endDate = this.getValidDate(filters.endDate, 'endDate');
      endDate.setUTCHours(23, 59, 59, 999);
    } else {        
      const dateRange = calculateDateRange(filters.timeFilter || TimeFilter.THIS_YEAR, new Date());
      startDate = dateRange.startDate;
      endDate = dateRange.endDate;
    }
    return { startDate, endDate };
  }

  private filterReceipts(
    receipts: Receipt[],
    customers: Customer[],
    customerGroups: CustomerGroup[],
    filters: ReportFilters,
    startDate: Date,
    endDate: Date
  ): Receipt[] {
    
    let filteredReceipts = receipts;

    filteredReceipts = filteredReceipts.filter((receipt) => {
      const createdAt = this.getValidDate(receipt.createdAt?.toString(), receipt.id || 'unknown');
      return createdAt >= startDate && createdAt <= endDate;
    });

    if (filters.customerGroup) {
      filteredReceipts = filteredReceipts.filter((receipt) => {
        const customer = customers.find((c) => c.id === receipt.customerId);
        if (!customer || !customer.customerGroup) return false;
        const customerGroupObj = customerGroups.find(
          (cg) => cg.id === customer.customerGroup?.id || cg.name === customer.customerGroup?.name
        );
        return customerGroupObj && (customerGroupObj.id === filters.customerGroup || customerGroupObj.name === filters.customerGroup);
      });
    }

    if (filters.customerId) {
      filteredReceipts = filteredReceipts.filter((receipt) => receipt.customerId === filters.customerId);
    }

    if (filters.productId) {
      filteredReceipts = filteredReceipts.filter((receipt) =>
        receipt.items.some((item) => item.productId === filters.productId)
      );
    }
    return filteredReceipts;
  }

  private async generateSalesReport(receipts: Receipt[], branchId: string): Promise<SalesReport[]> {
    const sales: { [customerId: string]: SalesReport } = {};
  
    for (const receipt of receipts) {
      const customerId = receipt.customerId || 'unknown';
      let customer: Customer | null = null;
  
      if (receipt.customerId) {
        try {
          customer = await getDocumentById<Customer>(`customers/${branchId}/customers`, receipt.customerId);
        } catch (error) {
          console.warn(`Failed to fetch customer ${receipt.customerId}:`, error);
        }
        if (!sales[customerId] ) {
            sales[customerId] = {
              customerId,
              time: receipt.createdAt?.toString() || 'unknown',
              customerName: customer ? customer.fullName : 'Unknown',
              revenue: 0,
              returnAmount: 0,
              netRevenue: 0,
              
            };
          }
      
          const total = receipt.paymentInfo?.total || 0;
          if (receipt.status === ReceiptStatus.PAID) {
            sales[customerId].revenue += total;
          } else if (receipt.status === ReceiptStatus.RETURNED) {
            sales[customerId].returnAmount += total;
          }
          sales[customerId].netRevenue = sales[customerId].revenue - sales[customerId].returnAmount;
      }
    }
  
    return Object.values(sales);
  }
  
  private async generateProfitReport(receipts: Receipt[], branchId: string): Promise<ProfitReport[]> {
    const profit: { [key: string]: ProfitReport } = {};
  
    for (const receipt of receipts) {
      const createdAt = this.getValidDate(receipt.createdAt?.toString(), receipt.id || 'unknown');
      const date = createdAt.toISOString().split('T')[0];
      const customerId = receipt.customerId || 'unknown';
      let customer: Customer | null = null;
  
      if (receipt.customerId) {
        try {
          customer = await getDocumentById<Customer>(`customers/${branchId}/customers`, receipt.customerId);
        } catch (error) {
          console.warn(`Failed to fetch customer ${receipt.customerId}:`, error);
        }
      }
  
      if (!profit[customerId]) {
        profit[customerId] = {
          date,
          customerName: customer ? customer.fullName : 'Unknown',
          totalAmount: 0,
          totalDiscount: 0,
          totalRevenue: 0,
          returnAmount: 0,
          netRevenue: 0,
          totalCOGS: 0,
          grossProfit: 0,
        };
      }
  
      const total = receipt.paymentInfo?.total || 0;
  
      // 1. Tính discount của từng item
      let itemDiscount = 0;
      for (const item of receipt.items || []) {

        const quantity = item.quantity || 0;
        const price = item.totalPrice || 0;
        const discount = item.discount;

        if (discount) {
          const value = discount.value || 0;
          const perItemDiscount = discount.type === DiscountType.PERCENTANCE
            ? price * (value / 100)
            : value;
          itemDiscount += perItemDiscount * quantity;
        }        
      }

      // 2. Discount toàn receipt
      let receiptLevelDiscount = 0;
      if (receipt.paymentInfo?.discount) {
        const d = receipt.paymentInfo.discount;
        receiptLevelDiscount = d.type === DiscountType.PERCENTANCE
          ? total * (d.value / 100)
          : d.value;
      }
  
      const totalDiscount = itemDiscount + receiptLevelDiscount;
      const amountBeforeDiscount = total + totalDiscount;
      let cogs = 0;
      for (const item of receipt.items || []) {
        try {
          const product = await getDocumentById<Product>(`products/${branchId}/products`, item.productId);
          const quantity = item.quantity || 0;
          const cost = product?.costPrice || 0;
          cogs += cost * quantity;
        } catch (error) {
          console.warn(`Failed to fetch product ${item.productId}:`, error);
        }
      }  
      if (receipt.status === ReceiptStatus.PAID) {
        
        profit[customerId].totalAmount += amountBeforeDiscount;
        profit[customerId].totalDiscount += totalDiscount;
        profit[customerId].totalRevenue += total;
        profit[customerId].totalCOGS += cogs;
        profit[customerId].grossProfit += total - cogs;
        
      } else if (receipt.status === ReceiptStatus.RETURNED) {
        profit[customerId].returnAmount += total;
      }
  
      profit[customerId].netRevenue =
        profit[customerId].totalRevenue - profit[customerId].returnAmount;
    }
  
    return Object.values(profit);
  }
  

  private generateDebtReport(customers: Customer[], filters: ReportFilters): DebtReport[] {
    const debt: { [key: string]: DebtReport } = {};
    const initialDebtMap: { [key: string]: number } = {};

    let filteredCustomers = customers;
    if (filters.customerId) {
      filteredCustomers = filteredCustomers.filter((customer) => customer.id === filters.customerId);
    }

    for (const customer of filteredCustomers) {
      initialDebtMap[customer.id!] = customer.debt || 0;
    }

    for (const customer of filteredCustomers) {
      if (!customer.id) continue;
      debt[customer.id] = {
        customerId: customer.id,
        customerName: customer.fullName,
        initialDebt: initialDebtMap[customer.id] || 0,
        creditAmount: 0,
        debitAmount: customer.debt || 0,
        finalDebt: (initialDebtMap[customer.id] || 0) + (customer.debt || 0),
      };

      if (filters.debtLimit && debt[customer.id].finalDebt > filters.debtLimit) {
        delete debt[customer.id];
      }
    }

    return Object.values(debt);
  }

  private async generateSalesByCustomerReport(receipts: Receipt[], branchId: string): Promise<SalesByCustomerReport[]> {
    const salesByCustomer: { [key: string]: SalesByCustomerReport } = {};
    for (const receipt of receipts) {
      if (!receipt.customerId) continue;
      let customer: Customer | null = null;
      try {
        customer = await getDocumentById<Customer>(`customers/${branchId}/customers`, receipt.customerId);
      } catch (error) {
        console.warn(`Failed to fetch customer ${receipt.customerId}:`, error);
      }

      if (!salesByCustomer[receipt.customerId]) {
        salesByCustomer[receipt.customerId] = {
          customerId: receipt.customerId,
          customerName: customer ? customer.fullName : 'Unknown',
          quantitySold: 0,
          quantityReturned: 0,
          revenue: 0,
          returnAmount: 0,
          netRevenue: 0,
        };
      }

      const total = receipt.paymentInfo?.total || 0;
      const quantity = receipt.items?.reduce((sum, item) => sum + (item.quantity || 0), 0) || 0;
      if (receipt.status === ReceiptStatus.PAID) {
        salesByCustomer[receipt.customerId].quantitySold += quantity;
        salesByCustomer[receipt.customerId].revenue += total;
      } else if (receipt.status === ReceiptStatus.RETURNED) {
        salesByCustomer[receipt.customerId].quantityReturned += quantity;
        salesByCustomer[receipt.customerId].returnAmount += total;
      }
      salesByCustomer[receipt.customerId].netRevenue =
        salesByCustomer[receipt.customerId].revenue - salesByCustomer[receipt.customerId].returnAmount;
    }

    return Object.values(salesByCustomer);
  }

  async generateCustomerSalesReport(filters: ReportFilters): Promise<CustomerSalesReport[]> {
    if (!filters?.branchId || !filters?.concern) {
      throw new Error('Invalid report concern');
    }

    const { branchId, concern, page, limit, lastDoc } = filters;

    try {
      const receipts = await queryCollectionWithPagination<Receipt>(
        `receipts/${branchId}/receipts`,
        [],
        page || 1,
        limit || 10,
        lastDoc
      );

      const customers = await getCollection<Customer>(`customers/${branchId}/customers`);
      const customerGroups = await getCollection<CustomerGroup>(`customers/${branchId}/customerGroups`);

      const { startDate, endDate } = this.normalizeTimeFilters(filters);
      const filteredReceipts = this.filterReceipts(receipts.data, customers, customerGroups, filters, startDate, endDate);

      switch (concern) {
        case CustomerSalesReportConcern.SALES:
          return await this.generateSalesReport(filteredReceipts, branchId);
        case CustomerSalesReportConcern.PROFIT:
          return await this.generateProfitReport(filteredReceipts, branchId);
        case CustomerSalesReportConcern.DEBT:
          return this.generateDebtReport(customers, filters);
        case CustomerSalesReportConcern.SALES_BY_CUSTOMER:
          return await this.generateSalesByCustomerReport(filteredReceipts, branchId);
        default:
          throw new Error('Invalid report concern');
      }
    } catch (error) {
      console.error('Error generating report:', error);
      throw error;
    }
  }
}

export default new CustomerReportService();