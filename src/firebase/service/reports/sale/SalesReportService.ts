import { collection, getDocs, query, Timestamp, where } from '@react-native-firebase/firestore';
import { db } from 'firebase/config/firebase';
import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import { DiscoundType, Receipt } from 'firebase/types/receipt';
import { SalesReportConcern, ReportFilters, TimeSalesReport, InvoiceProfitReport, DiscountReport, InvoiceReturnReport, EmployeeSalesReport, BranchSalesReport } from './type';

class SalesReportService {
  // Chuyển đổi và chuẩn hóa ngày tháng
  private getValidDate(value: Timestamp | Date | string | undefined, docId: string): Date {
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

  // Chuẩn hóa bộ lọc và tạo query params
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

  // Phương thức chính để lấy báo cáo
  async getSalesReport(filters: ReportFilters): Promise<TimeSalesReport[] | InvoiceProfitReport[] | DiscountReport[] | InvoiceReturnReport[] | EmployeeSalesReport[] | BranchSalesReport[]> {
    if (!filters?.branchId || !filters?.concern) {
      throw new Error('Branch ID and concern are required');
    }

    const { queryParams } = this.getQueryParams(filters);
    const { branchId, concern } = filters;
console.log('concern', concern);

    try {
      switch (concern) {
        case SalesReportConcern.TIME_SALES:
          return await this.getTimeSalesReport(branchId, queryParams);
        case SalesReportConcern.INVOICE_PROFIT:
          return await this.getInvoiceProfitReport(branchId, queryParams);
        case SalesReportConcern.DISCOUNT:
          return await this.getDiscountReport(branchId, queryParams);
        case SalesReportConcern.INVOICE_RETURN:
          return await this.getInvoiceReturnReport(branchId, queryParams);
        case SalesReportConcern.EMPLOYEE_SALES:
          return await this.getEmployeeSalesReport(branchId, queryParams);
        case SalesReportConcern.BRANCH_SALES:
          return await this.getBranchSalesReport(queryParams);
        default:
          throw new Error('Invalid report concern');
      }
    } catch (error) {
      console.error(`Error fetching report for ${concern}:`, error);
      throw new Error(`Failed to fetch report: ${error}`);
    }
  }

  // Báo cáo bán hàng theo thời gian
  private async getTimeSalesReport(branchId: string, queryParams: { field: string; operator: string; value: any }[]): Promise<TimeSalesReport[]> {
    const receipts: Receipt[] = [];
    const receiptSnap = await getDocs(this.buildQuery(`receipts/${branchId}/receipts`, queryParams));
    for (const doc of receiptSnap.docs) {
      const receipt = doc.data() as Receipt;
      receipts.push({ ...receipt, id: doc.id });
    }

    const timeMap: { [key: string]: TimeSalesReport } = {};
    const receiptIds: string[] = [];

    for (const receipt of receipts) {
      receiptIds.push(receipt.id);
      const date = this.getValidDate(receipt.createdAt, receipt.id).toISOString().split('T')[0];
      if (!timeMap[date]) {
        timeMap[date] = {
          time: date,
          revenue: 0,
          returnAmount: 0,
          netRevenue: 0,
        };
      }
      timeMap[date].revenue += Math.max(0, receipt.paymentInfo.total || 0);
    }

    if (receiptIds.length) {
      const returnsSnap = await getDocs(this.buildQuery(`receipts/${branchId}/return`, [
        { field: 'id', operator: 'in', value: receiptIds },
      ]));

      const returns: Receipt[] = [];
      for (const doc of returnsSnap.docs) {
        const returnData = doc.data() as Receipt;
        returns.push({ ...returnData, id: doc.id });
      }

      for (const returnData of returns) {
        const date = this.getValidDate(returnData.createdAt, returnData.id).toISOString().split('T')[0];
        if (timeMap[date]) {
          timeMap[date].returnAmount += Math.max(0, returnData.paymentInfo.total || 0);
        }
      }
    }

    Object.values(timeMap).forEach(timeEntry => {
      timeEntry.netRevenue = timeEntry.revenue - timeEntry.returnAmount;
    });

    return Object.values(timeMap).sort((a, b) => a.time.localeCompare(b.time));
  }

  // Báo cáo lợi nhuận theo hóa đơn
  private async getInvoiceProfitReport(branchId: string, queryParams: { field: string; operator: string; value: any }[]): Promise<InvoiceProfitReport[]> {
    const receipts: Receipt[] = [];
    const receiptSnap = await getDocs(this.buildQuery(`receipts/${branchId}/receipts`, queryParams));
    for (const doc of receiptSnap.docs) {
      const receipt = doc.data() as Receipt;
      receipts.push({ ...receipt, id: doc.id });
    }

    const profitMap: { [key: string]: InvoiceProfitReport } = {};

    for (const receipt of receipts) {
      const date = this.getValidDate(receipt.createdAt, receipt.id).toISOString().split('T')[0];

      if (!profitMap[date]) {
        profitMap[date] = {
          date,
          totalAmount: 0,
          totalDiscount: 0,
          totalRevenue: 0,
          totalCOGS: 0,
          grossProfit: 0,
        };
      }

      let totalAmount = 0;
      for (const item of receipt.items || []) {
        let itemPriceBeforeDiscount = item.totalPrice;
        if (item.discount) {
          const discountValue = Math.max(0, item.discount.value || 0);
          if (item.discount.type === DiscoundType.PERCENTANCE) {
            const discountPercentage = Math.min(Math.max(discountValue, 0), 100);
            if (discountPercentage < 100) {
              itemPriceBeforeDiscount = item.totalPrice / (1 - discountPercentage / 100);
            }
          } else if (item.discount.type === DiscoundType.VND) {
            itemPriceBeforeDiscount = item.totalPrice + discountValue;
          }
        }
        totalAmount += Math.max(0, itemPriceBeforeDiscount);
      }

      let totalDiscount = 0;
      if (receipt.paymentInfo.discount) {
        const discountValue = Math.max(0, receipt.paymentInfo.discount.value || 0);
        if (receipt.paymentInfo.discount.type === DiscoundType.PERCENTANCE) {
          const discountPercentage = Math.min(Math.max(discountValue, 0), 100);
          totalDiscount = (totalAmount * discountPercentage) / 100;
        } else if (receipt.paymentInfo.discount.type === DiscoundType.VND) {
          totalDiscount = discountValue;
        }
      }

      profitMap[date].totalAmount += totalAmount;
      profitMap[date].totalDiscount += totalDiscount;
      profitMap[date].totalRevenue += Math.max(0, receipt.paymentInfo.total || 0);

      for (const item of receipt.items || []) {
        const productSnap = await getDocs(this.buildQuery(`products/${branchId}/products`, [
          { field: 'id', operator: '==', value: item.productId },
        ]));
        const product = productSnap.docs[0]?.data();
        if (product) {
          profitMap[date].totalCOGS += (product.costPrice || 0) * (item.quantity || 0);
        }
      }

      profitMap[date].grossProfit = profitMap[date].totalRevenue - profitMap[date].totalCOGS;
    }

    return Object.values(profitMap).sort((a, b) => a.date.localeCompare(b.date));
  }

  // Báo cáo tổng hợp giảm giá hóa đơn
  private async getDiscountReport(branchId: string, queryParams: { field: string; operator: string; value: any }[]): Promise<DiscountReport[]> {
    const receipts: Receipt[] = [];
    const receiptSnap = await getDocs(this.buildQuery(`receipts/${branchId}/receipts`, queryParams));
    for (const doc of receiptSnap.docs) {
      const receipt = doc.data() as Receipt;
      receipts.push({ ...receipt, id: doc.id });
    }

    const discountMap: { [key: string]: DiscountReport } = {};

    for (const receipt of receipts) {
      const date = this.getValidDate(receipt.createdAt, receipt.id).toISOString().split('T')[0];

      if (!discountMap[date]) {
        discountMap[date] = {
          date,
          totalInvoices: 0,
          totalRevenue: 0,
          totalDiscount: 0,
        };
      }

      discountMap[date].totalInvoices += 1;
      discountMap[date].totalRevenue += Math.max(0, receipt.paymentInfo.total || 0);
      discountMap[date].totalDiscount += receipt.paymentInfo.discount?.value || 0;
    }

    return Object.values(discountMap).sort((a, b) => a.date.localeCompare(b.date));
  }

  // Báo cáo trả hàng theo hóa đơn
  private async getInvoiceReturnReport(branchId: string, queryParams: { field: string; operator: string; value: any }[]): Promise<InvoiceReturnReport[]> {
    const returns: Receipt[] = [];
    const returnSnap = await getDocs(this.buildQuery(`receipts/${branchId}/return`, queryParams));
    for (const doc of returnSnap.docs) {
      const returnData = doc.data() as Receipt;
      returns.push({ ...returnData, id: doc.id });
    }

    const returnMap: { [key: string]: InvoiceReturnReport } = {};

    for (const returnData of returns) {
      const date = this.getValidDate(returnData.createdAt, returnData.id).toISOString().split('T')[0];

      if (!returnMap[date]) {
        returnMap[date] = {
          date,
          returnCount: 0,
          totalReturnAmount: 0,
        };
      }

      returnMap[date].returnCount += 1;
      returnMap[date].totalReturnAmount += Math.max(0, returnData.paymentInfo.total || 0);
    }

    return Object.values(returnMap).sort((a, b) => a.date.localeCompare(b.date));
  }

  // Báo cáo bán hàng theo nhân viên
  private async getEmployeeSalesReport(branchId: string, queryParams: { field: string; operator: string; value: any }[]): Promise<EmployeeSalesReport[]> {
    const receipts: Receipt[] = [];
    const receiptSnap = await getDocs(this.buildQuery(`receipts/${branchId}/receipts`, queryParams));
    
    for (const doc of receiptSnap.docs) {
      const receipt = doc.data() as Receipt;
      receipts.push({ ...receipt, id: doc.id });
    }

    const employeeMap: { [key: string]: EmployeeSalesReport } = {};
    const receiptIds: string[] = [];

    for (const receipt of receipts) {
      receiptIds.push(receipt.id);
      const employeeId = receipt.staffId || '';
      if (!employeeMap[employeeId]) {
        const employeeSnap = await getDocs(this.buildQuery(`employees/${branchId}/employees`, [
          { field: 'id', operator: '==', value: employeeId },
        ]));
        const employee = employeeSnap.docs[0]?.data();
        
        employeeMap[employeeId] = {
          employeeId,
          name: employee?.name || 'Không xác định',
          revenue: 0,
          returnAmount: 0,
          netRevenue: 0,
        };
      }
      console.log('11111');

      employeeMap[employeeId].revenue += Math.max(0, receipt.paymentInfo.total || 0);
    }

    if (receiptIds.length) {
      const returnsSnap = await getDocs(this.buildQuery(`receipts/${branchId}/return`, [
        { field: 'id', operator: 'in', value: receiptIds },
      ]));

      const returns: Receipt[] = [];
      for (const doc of returnsSnap.docs) {
        const returnData = doc.data() as Receipt;
        returns.push({ ...returnData, id: doc.id });
      }

      for (const returnData of returns) {
        const employeeId = returnData.staffId;
        if (employeeMap[employeeId]) {
          employeeMap[employeeId].returnAmount += Math.max(0, returnData.paymentInfo.total || 0);
        }
      }
    }

    Object.values(employeeMap).forEach(employee => {
      employee.netRevenue = employee.revenue - employee.returnAmount;
    });

    return Object.values(employeeMap).sort((a, b) => a.name.localeCompare(b.name));
  }

  // Báo cáo bán hàng theo chi nhánh
  private async getBranchSalesReport(queryParams: { field: string; operator: string; value: any }[]): Promise<BranchSalesReport[]> {
    const branchesSnap = await getDocs(collection(db, 'branches'));
    const branches: { id: string; name: string }[] = [];
    for (const doc of branchesSnap.docs) {
      const branch = doc.data();
      branches.push({ id: doc.id, name: branch.name || 'Không xác định' });
    }

    const branchReports: BranchSalesReport[] = [];

    for (const branch of branches) {
      const receipts: Receipt[] = [];
      const receiptSnap = await getDocs(this.buildQuery(`receipts/${branch.id}/receipts`, queryParams));
      for (const doc of receiptSnap.docs) {
        const receipt = doc.data() as Receipt;
        receipts.push({ ...receipt, id: doc.id });
      }

      let revenue = 0;
      const receiptIds: string[] = [];

      for (const receipt of receipts) {
        receiptIds.push(receipt.id);
        revenue += Math.max(0, receipt.paymentInfo.total || 0);
      }

      let returnAmount = 0;
      if (receiptIds.length) {
        const returnsSnap = await getDocs(this.buildQuery(`receipts/${branch.id}/return`, [
          { field: 'id', operator: 'in', value: receiptIds },
        ]));

        const returns: Receipt[] = [];
        for (const doc of returnsSnap.docs) {
          const returnData = doc.data() as Receipt;
          returns.push({ ...returnData, id: doc.id });
        }

        for (const returnData of returns) {
          returnAmount += Math.max(0, returnData.paymentInfo.total || 0);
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

    return branchReports.sort((a, b) => a.name.localeCompare(b.name));
  }
}

export default new SalesReportService();