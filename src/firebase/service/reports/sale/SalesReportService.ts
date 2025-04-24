import { Timestamp } from 'firebase/firestore';
import COLLECTIONS from '../../../collectionNames';
import {
  queryCollection,
  queryCollectionWithPagination,
  getDocumentById,
  getCollection,
} from '../../../../firebase/service/firestoreService';
import { calculateDateRange } from 'firebase/utils/DateUtils';
import { TimeFilter } from 'firebase/utils/FillterTimer';
import { BranchSalesReport, DiscountReport, EmployeeSalesReport, InvoiceProfitReport, InvoiceReturnReport, ReportFilters, TimeSalesReport } from './type';

export class SalesReportService {
  private getQueryParams(filters: ReportFilters): { queryParams: { field: string; operator: string; value: any }[], startDate: Date, endDate: Date } {
    const { timeFilter = TimeFilter.TODAY, startDate: customStartDate, endDate: customEndDate, branchId, priceListId, salesMethod, salesChannel } = filters;

    let startDate: Date;
    let endDate: Date;

    if (timeFilter === TimeFilter.CUSTOM && customStartDate && customEndDate) {
      startDate = new Date(customStartDate);
      endDate = new Date(customEndDate);
      endDate.setHours(23, 59, 59, 999);
    } else {
      const dateRange = calculateDateRange(timeFilter);
      startDate = dateRange.startDate;
      endDate = dateRange.endDate;
    }

    const queryParams: { field: string; operator: string; value: any }[] = [];

    queryParams.push({ field: 'createdAt', operator: '>=', value: Timestamp.fromDate(startDate) });
    queryParams.push({ field: 'createdAt', operator: '<=', value: Timestamp.fromDate(endDate) });

    if (branchId) {
      queryParams.push({ field: 'storeId', operator: '==', value: branchId });
    }

    if (priceListId) {
      queryParams.push({ field: 'priceListId', operator: '==', value: priceListId });
    }

    if (salesMethod) {
      queryParams.push({ field: 'salesMethod', operator: '==', value: salesMethod });
    }

    if (salesChannel) {
      queryParams.push({ field: 'salesChannel', operator: '==', value: salesChannel });
    }

    return { queryParams, startDate, endDate };
  }

  // Báo cáo theo Lợi nhuận (Nhóm theo ngày)
  async getInvoiceProfitReport(filters: ReportFilters): Promise<InvoiceProfitReport[]> {
    const { page = 1, limit = 50, lastDoc } = filters;

    const { queryParams } = this.getQueryParams(filters);

    const { data: receipts, lastDoc: newLastDoc } = await queryCollectionWithPagination(
      COLLECTIONS.RECEIPTS,
      queryParams,
      page,
      limit,
      lastDoc
    );

    const profitMap: { [key: string]: InvoiceProfitReport } = {};

    for (const receipt of receipts) {
      const date = receipt.createdAt.toDate().toISOString().split('T')[0]; // YYYY-MM-DD

      if (!profitMap[date]) {
        profitMap[date] = {
          date,
          totalInvoices: 0,
          totalDiscount: 0,
          totalRevenue: 0,
          totalCOGS: 0,
          grossProfit: 0,
        };
      }

      profitMap[date].totalInvoices += 1;
      profitMap[date].totalDiscount += receipt.paymentInfo.discount?.value || 0;
      profitMap[date].totalRevenue += receipt.paymentInfo.total;

      if (receipt.items && Array.isArray(receipt.items)) {
        for (const item of receipt.items) {
          const product = await getDocumentById(COLLECTIONS.PRODUCTS, item.productId);
          if (product) {
            profitMap[date].totalCOGS += product.costPrice * item.quantity;
          }
        }
      }

      profitMap[date].grossProfit = profitMap[date].totalRevenue - profitMap[date].totalCOGS;
    }

    return Object.values(profitMap);
  }

  // Báo cáo theo Trả hàng (Nhóm theo ngày)
  async getInvoiceReturnReport(filters: ReportFilters): Promise<InvoiceReturnReport[]> {
    const { page = 1, limit = 50, lastDoc } = filters;

    const { queryParams } = this.getQueryParams(filters);

    const { data: returns, lastDoc: newLastDoc } = await queryCollectionWithPagination(
      COLLECTIONS.RETURNS,
      queryParams,
      page,
      limit,
      lastDoc
    );

    const returnMap: { [key: string]: InvoiceReturnReport } = {};

    for (const returnData of returns) {
      const date = returnData.createdAt.toDate().toISOString().split('T')[0]; // YYYY-MM-DD

      if (!returnMap[date]) {
        returnMap[date] = {
          date,
          returnCount: 0,
          totalReturnAmount: 0,
        };
      }

      returnMap[date].returnCount += 1;
      returnMap[date].totalReturnAmount += returnData.returnAmount;
    }

    return Object.values(returnMap);
  }

  // Báo cáo theo Nhân viên
  async getEmployeeSalesReport(filters: ReportFilters): Promise<EmployeeSalesReport[]> {
    const { page = 1, limit = 50, lastDoc } = filters;

    const { queryParams } = this.getQueryParams(filters);

    const { data: receipts, lastDoc: newLastDoc } = await queryCollectionWithPagination(
      COLLECTIONS.RECEIPTS,
      queryParams,
      page,
      limit,
      lastDoc
    );

    const employeeMap: { [key: string]: EmployeeSalesReport } = {};
    const receiptIds: string[] = [];

    for (const receipt of receipts) {
      receiptIds.push(receipt.id);
      const employeeId = receipt.staffId;
      if (!employeeMap[employeeId]) {
        const employee = await getDocumentById(COLLECTIONS.EMPLOYEES, employeeId);
        employeeMap[employeeId] = {
          employeeId,
          name: employee?.name || '',
          revenue: 0,
          returnAmount: 0,
          netRevenue: 0,
        };
      }
      employeeMap[employeeId].revenue += receipt.paymentInfo.total;
    }

    if (receiptIds.length) {
      const returns = await queryCollection(COLLECTIONS.RETURNS, [
        { field: 'orderId', operator: 'in', value: receiptIds },
      ]);

      for (const returnData of returns) {
        const receipt = await getDocumentById(COLLECTIONS.RECEIPTS, returnData.orderId);
        if (receipt && employeeMap[receipt.staffId]) {
          employeeMap[receipt.staffId].returnAmount += returnData.returnAmount;
        }
      }
    }

    Object.values(employeeMap).forEach(employee => {
      employee.netRevenue = employee.revenue - employee.returnAmount;
    });

    return Object.values(employeeMap);
  }

  // Báo cáo theo Chi nhánh
  async getBranchSalesReport(filters: ReportFilters): Promise<BranchSalesReport[]> {
    const { page = 1, limit = 50, lastDoc } = filters;

    const { queryParams: baseQueryParams } = this.getQueryParams(filters);
    const branches = await getCollection(COLLECTIONS.BRANCHES);
    const branchReports: BranchSalesReport[] = [];

    for (const branch of branches) {
      const queryParams = [
        ...baseQueryParams,
        { field: 'storeId', operator: '==', value: branch.id },
      ];

      const { data: receipts, lastDoc: newLastDoc } = await queryCollectionWithPagination(
        COLLECTIONS.RECEIPTS,
        queryParams,
        page,
        limit,
        lastDoc
      );

      let revenue = 0;
      const receiptIds: string[] = [];

      for (const receipt of receipts) {
        receiptIds.push(receipt.id);
        revenue += receipt.paymentInfo.total;
      }

      let returnAmount = 0;
      if (receiptIds.length) {
        const returns = await queryCollection(COLLECTIONS.RETURNS, [
          { field: 'orderId', operator: 'in', value: receiptIds },
        ]);

        for (const returnData of returns) {
          returnAmount += returnData.returnAmount;
        }
      }

      const netRevenue = revenue - returnAmount;

      branchReports.push({
        branchId: branch.id,
        name: branch.name,
        revenue,
        returnAmount,
        netRevenue,
      });
    }

    return branchReports;
  }

  // Báo cáo theo Thời gian
  async getTimeSalesReport(filters: ReportFilters): Promise<TimeSalesReport[]> {
    const { page = 1, limit = 50, lastDoc } = filters;

    const { queryParams, startDate, endDate } = this.getQueryParams(filters);

    const { data: receipts, lastDoc: newLastDoc } = await queryCollectionWithPagination(
      COLLECTIONS.RECEIPTS,
      queryParams,
      page,
      limit,
      lastDoc
    );

    const timeMap: { [key: string]: TimeSalesReport } = {};
    const receiptIds: string[] = [];

    for (const receipt of receipts) {
      receiptIds.push(receipt.id);
      const date = receipt.createdAt.toDate().toISOString().split('T')[0];
      if (!timeMap[date]) {
        timeMap[date] = {
          time: date,
          revenue: 0,
          returnAmount: 0,
          netRevenue: 0,
        };
      }
      timeMap[date].revenue += receipt.paymentInfo.total;
    }

    if (receiptIds.length) {
      const returns = await queryCollection(COLLECTIONS.RETURNS, [
        { field: 'orderId', operator: 'in', value: receiptIds },
      ]);

      for (const returnData of returns) {
        const receipt = await getDocumentById(COLLECTIONS.RECEIPTS, returnData.orderId);
        if (receipt) {
          const date = receipt.createdAt.toDate().toISOString().split('T')[0];
          if (timeMap[date]) {
            timeMap[date].returnAmount += returnData.returnAmount;
          }
        }
      }
    }

    Object.values(timeMap).forEach(timeEntry => {
      timeEntry.netRevenue = timeEntry.revenue - timeEntry.returnAmount;
    });

    return Object.values(timeMap);
  }

  // Báo cáo Giảm giá hóa đơn (Nhóm theo ngày)
  async getDiscountReport(filters: ReportFilters): Promise<DiscountReport[]> {
    const { page = 1, limit = 50, lastDoc } = filters;

    const { queryParams } = this.getQueryParams(filters);

    const { data: receipts, lastDoc: newLastDoc } = await queryCollectionWithPagination(
      COLLECTIONS.RECEIPTS,
      queryParams,
      page,
      limit,
      lastDoc
    );

    const discountMap: { [key: string]: DiscountReport } = {};

    for (const receipt of receipts) {
      const date = receipt.createdAt.toDate().toISOString().split('T')[0]; // YYYY-MM-DD

      if (!discountMap[date]) {
        discountMap[date] = {
          date,
          totalDiscount: 0,
          discountedOrderCount: 0,
          averageDiscount: 0,
        };
      }

      const discountValue = receipt.paymentInfo.discount?.value || 0;
      if (discountValue > 0) {
        discountMap[date].totalDiscount += discountValue;
        discountMap[date].discountedOrderCount += 1;
      }

      discountMap[date].averageDiscount =
        discountMap[date].discountedOrderCount > 0
          ? discountMap[date].totalDiscount / discountMap[date].discountedOrderCount
          : 0;
    }

    return Object.values(discountMap);
  }
}