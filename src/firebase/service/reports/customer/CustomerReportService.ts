import { getCollection, getDocumentById, queryCollectionWithPagination } from 'firebase/service/firestoreService';
import { Customer, CustomerGroup } from 'firebase/types/customer';
import { DiscountType, Receipt, ReturnReceipt } from 'firebase/types/receipt';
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
import { FirebaseFirestoreTypes, orderBy, Timestamp } from '@react-native-firebase/firestore';
import { Product } from 'firebase/types';

class CustomerReportService {
  private getValidDate(value: FirebaseFirestoreTypes.Timestamp | Timestamp | Date | string | undefined, docId: string): Date {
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
    returns: ReturnReceipt[],
    customers: Customer[],
    customerGroups: CustomerGroup[],
    filters: ReportFilters,
    startDate: Date,
    endDate: Date
  ): { filteredReceipts: Receipt[]; filteredReturns: ReturnReceipt[], filteredCustomers: Customer[] } {
    
    let filteredReceipts = receipts.filter((receipt) => {      
      const createdAt = this.getValidDate(receipt.createdAt?.toString(), receipt.id || 'unknown');
      return createdAt >= startDate && createdAt <= endDate;
    });
     let filteredCustomers = customers.filter((customer) => {            
      const createdAt = this.getValidDate(customer.createdAt?.toString(), customer.id || 'unknown');
      return createdAt >= startDate && createdAt <= endDate;
    });

    let filteredReturns = returns.filter((returnReceipt) => {
      const createdAt = this.getValidDate(returnReceipt.createdAt?.toString(), returnReceipt.id || 'unknown');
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

      filteredReturns = filteredReturns.filter((returnReceipt) => {
        const customer = customers.find((c) => c.id === returnReceipt.customerId);
        if (!customer || !customer.customerGroup) return false;
        const customerGroupObj = customerGroups.find(
          (cg) => cg.id === customer.customerGroup?.id || cg.name === customer.customerGroup?.name
        );
        return customerGroupObj && (customerGroupObj.id === filters.customerGroup || customerGroupObj.name === filters.customerGroup);
      });
    }

    if (filters.customerId) {
      filteredReceipts = filteredReceipts.filter((receipt) => receipt.customerId === filters.customerId);
      filteredReturns = filteredReturns.filter((returnReceipt) => returnReceipt.customerId === filters.customerId);
    }

    if (filters.productId) {
      filteredReceipts = filteredReceipts.filter((receipt) =>
        receipt.items.some((item) => item.productId === filters.productId)
      );
      filteredReturns = filteredReturns.filter((returnReceipt) =>
        returnReceipt.items.some((item) => item.productId === filters.productId)
      );
    }

    return { filteredReceipts, filteredReturns, filteredCustomers };
  }

  private async generateSalesReport(receipts: Receipt[], returns: ReturnReceipt[], branchId: string): Promise<SalesReport[]> {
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
      }

      if (!sales[customerId]) {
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
      sales[customerId].revenue += total;
    }

    for (const returnReceipt of returns) {
      const customerId = returnReceipt.customerId || 'unknown';
      let customer: Customer | null = null;

      if (returnReceipt.customerId) {
        try {
          customer = await getDocumentById<Customer>(`customers/${branchId}/customers`, returnReceipt.customerId);
        } catch (error) {
          console.warn(`Failed to fetch customer ${returnReceipt.customerId}:`, error);
        }
      }
      if (!sales[customerId]) {        
        sales[customerId] = {
          customerId,
          time: returnReceipt.createdAt?.toString() || 'unknown',
          customerName: customer ? customer.fullName : 'Unknown',
          revenue: 0,
          returnAmount: 0,
          netRevenue: 0,
        };
      }

      const total = Number(returnReceipt.paymentInfo?.total) || 0;
      sales[customerId].returnAmount += total;
    }

    Object.values(sales).forEach((sale) => {
      sale.netRevenue = sale.revenue - sale.returnAmount;
    });

    return Object.values(sales);
  }

  private async generateProfitReport(receipts: Receipt[], returns: ReturnReceipt[], branchId: string): Promise<ProfitReport[]> {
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
          customerId,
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

      const totalDiscount = Number(itemDiscount + receiptLevelDiscount) || 0;
      const amountBeforeDiscount = Number(total + totalDiscount) || 0;
      let cogs = 0;
      for (const item of receipt.items || []) {
        try {
          const product = await getDocumentById<Product>(`products/${branchId}/products`, item.productId);
          const quantity = item.quantity || 0;
          const cost = product?.costPrice || 0;
          cogs += Number(cost * quantity) || 0;
        } catch (error) {
          console.warn(`Failed to fetch product ${item.productId}:`, error);
        }
      }

      profit[customerId].totalAmount += amountBeforeDiscount;
      profit[customerId].totalDiscount += totalDiscount;
      profit[customerId].totalRevenue += total;
      profit[customerId].totalCOGS += cogs;
      profit[customerId].grossProfit += total - cogs;
    }

    for (const returnReceipt of returns) {
      const customerId = returnReceipt.customerId || 'unknown';
      let customer: Customer | null = null;

      if (returnReceipt.customerId) {
        try {
          customer = await getDocumentById<Customer>(`customers/${branchId}/customers`, returnReceipt.customerId);
        } catch (error) {
          console.warn(`Failed to fetch customer ${returnReceipt.customerId}:`, error);
        }
      }

      if (!profit[customerId]) {
        const createdAt = this.getValidDate(returnReceipt.createdAt?.toString(), returnReceipt.id || 'unknown');
        const date = createdAt.toISOString().split('T')[0];
        profit[customerId] = {
          customerId,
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

      const total = Number(returnReceipt.paymentInfo?.total) || 0;
      profit[customerId].returnAmount += total;
    }

    Object.values(profit).forEach((report) => {
      report.netRevenue = report.totalRevenue - report.returnAmount;
    });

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

  private async generateSalesByCustomerReport(receipts: Receipt[], returns: ReturnReceipt[], branchId: string): Promise<SalesByCustomerReport[]> {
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
      salesByCustomer[receipt.customerId].quantitySold += quantity;
      salesByCustomer[receipt.customerId].revenue += total;
    }

    for (const returnReceipt of returns) {
      if (!returnReceipt.customerId) continue;
      let customer: Customer | null = null;
      try {
        customer = await getDocumentById<Customer>(`customers/${branchId}/customers`, returnReceipt.customerId);
      } catch (error) {
        console.warn(`Failed to fetch customer ${returnReceipt.customerId}:`, error);
      }

      if (!salesByCustomer[returnReceipt.customerId]) {
        salesByCustomer[returnReceipt.customerId] = {
          customerId: returnReceipt.customerId,
          customerName: customer ? customer.fullName : 'Unknown',
          quantitySold: 0,
          quantityReturned: 0,
          revenue: 0,
          returnAmount: 0,
          netRevenue: 0,
        };
      }

      const total = returnReceipt.paymentInfo?.total || 0;
      const quantity = returnReceipt.items?.reduce((sum, item) => sum + (item.quantity || 0), 0) || 0;
      salesByCustomer[returnReceipt.customerId].quantityReturned += quantity;
      salesByCustomer[returnReceipt.customerId].returnAmount += total;
    }

    Object.values(salesByCustomer).forEach((report) => {
      report.netRevenue = report.revenue - report.returnAmount;
    });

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

      const returns = await queryCollectionWithPagination<ReturnReceipt>(
        `receipts/${branchId}/returns`,
        [],
        page || 1,
        limit || 10,
        lastDoc
      );

      const customers = await getCollection<Customer>(`customers/${branchId}/customers`);
      const customerGroups = await getCollection<CustomerGroup>(`customers/${branchId}/customerGroups`);

      const { startDate, endDate } = this.normalizeTimeFilters(filters);
      const { filteredReceipts, filteredReturns, filteredCustomers } = this.filterReceipts(receipts.data, returns.data, customers, customerGroups, filters, startDate, endDate);

      switch (concern) {
        case CustomerSalesReportConcern.SALES:
          return await this.generateSalesReport(filteredReceipts, filteredReturns, branchId);
        case CustomerSalesReportConcern.PROFIT:
          return await this.generateProfitReport(filteredReceipts, filteredReturns, branchId);
        case CustomerSalesReportConcern.DEBT:
          return this.generateDebtReport(filteredCustomers, filters);
        case CustomerSalesReportConcern.SALES_BY_CUSTOMER:
          return await this.generateSalesByCustomerReport(filteredReceipts, filteredReturns, branchId);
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