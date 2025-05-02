import { collection, getDocs, query, Timestamp, where } from '@react-native-firebase/firestore';
import { db } from 'firebase/config/firebase';
import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import { DiscoundType, Receipt, ReceiptItem } from 'firebase/types/receipt';
import { OrderByProductReport, OrderListReport, OrderReportConcern, ReportFilters } from './type';

class OrderReportService {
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

    // Bộ lọc employee ánh xạ vào staffId
    if (filters.employee) {
      queryParams.push({ field: 'staffId', operator: '==', value: filters.employee });
    }

    // Bộ lọc customer ánh xạ vào customerId
    if (filters.customer) {
      queryParams.push({ field: 'customerId', operator: '==', value: filters.customer });
    }

    return { queryParams, startDate: normalizedStartDate, endDate: normalizedEndDate };
  }

  async getOrderReport(filters: ReportFilters): Promise<OrderListReport[] | OrderByProductReport[]> {
    if (!filters?.branchId || !filters?.concern) {
      throw new Error('Branch ID and concern are required');
    }

    const { queryParams } = this.getQueryParams(filters);
    const { branchId, concern } = filters;

    try {
      switch (concern) {
        case OrderReportConcern.ORDER_LIST:
          return await this.getOrderListReport(branchId, queryParams, filters);
        case OrderReportConcern.ORDER_BY_PRODUCT:
          return await this.getOrderByProductReport(branchId, queryParams, filters);
        default:
          throw new Error('Invalid report concern');
      }
    } catch (error) {
      console.error(`Error fetching report for ${concern}:`, error);
      throw new Error(`Failed to fetch report: ${error}`);
    }
  }

  private async getOrderListReport(
    branchId: string,
    queryParams: { field: string; operator: string; value: any }[],
    filters: ReportFilters
  ): Promise<OrderListReport[]> {
    const receipts: Receipt[] = [];

    // Lấy dữ liệu từ collection receipts
    const receiptSnap = await getDocs(this.buildQuery(`receipts/${branchId}/receipts`, queryParams));
    for (const doc of receiptSnap.docs) {
      const receipt = doc.data() as Receipt;
      receipts.push({ ...receipt, id: doc.id });
    }

    const filteredReceipts = this.applyItemFilters(receipts, filters);

    const orderReports: OrderListReport[] = filteredReceipts.map(receipt => {
      const createdAt = this.getValidDate(receipt.createdAt, receipt.id);

      // Tính tổng số lượng và tổng tiền trước giảm giá
      let quantity = 0;
      let totalPriceBeforeDiscount = 0;
      for (const item of receipt.items || []) {
        quantity += item.quantity || 0;

        // Tính giá trước giảm giá của sản phẩm
        let itemPriceBeforeDiscount = item.totalPrice;
        if (item.discount) {
          console.log('item.discount', item.discount);
          
          if (item.discount.type === DiscoundType.PERCENTANCE) {
            itemPriceBeforeDiscount = item.totalPrice / (1 - item.discount.value / 100);
          } else if (item.discount.type === DiscoundType.VND) {
            itemPriceBeforeDiscount = item.totalPrice + item.discount.value;
          }
        }
        totalPriceBeforeDiscount += itemPriceBeforeDiscount;
      }

      // Tính giảm giá tổng
      let totalDiscount = 0;
      if (receipt.paymentInfo.discount) {
        if (receipt.paymentInfo.discount.type === DiscoundType.PERCENTANCE) {
          totalDiscount = (totalPriceBeforeDiscount * receipt.paymentInfo.discount.value) / 100;
        } else if (receipt.paymentInfo.discount.type === DiscoundType.VND) {
          totalDiscount = receipt.paymentInfo.discount.value;
        }
      }
console.log('totalDiscount', totalDiscount);
console.log('totalPriceBeforeDiscount', totalPriceBeforeDiscount);

      const totalPrice = totalPriceBeforeDiscount - totalDiscount;
      const vat = 0; // Không có dữ liệu VAT
      const finalPrice = receipt.paymentInfo.total;
      const paidAmount = receipt.paymentInfo.total; // Giả định đã thanh toán toàn bộ
      const remainingAmount = finalPrice - paidAmount;

      return {
        orderId: receipt.id,
        createdAt,
        customerName: 'Khách lẻ', // Cần truy vấn thêm từ customerId nếu có
        quantity,
        totalPrice,
        discount: totalDiscount,
        vat,
        finalPrice,
        paidAmount,
        remainingAmount,
        status: 'Đã xác nhận', // Giả định vì không có trường status
      };
    });

    // Không có salesChannelDetail trong dữ liệu, bỏ qua bộ lọc này
    orderReports.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

    return orderReports;
  }

  private async getOrderByProductReport(
    branchId: string,
    queryParams: { field: string; operator: string; value: any }[],
    filters: ReportFilters
  ): Promise<OrderByProductReport[]> {
    const receipts: Receipt[] = [];

    // Lấy dữ liệu từ collection receipts
    const receiptSnap = await getDocs(this.buildQuery(`receipts/${branchId}/receipts`, queryParams));
    for (const doc of receiptSnap.docs) {
      const receipt = doc.data() as Receipt;
      receipts.push({ ...receipt, id: doc.id });
    }

    const filteredReceipts = this.applyItemFilters(receipts, filters);

    const productMap: { [key: string]: OrderByProductReport } = {};

    for (const receipt of filteredReceipts) {
      for (const item of receipt.items || []) {
        const productId = item.productId;
        if (!productId) continue;

        if (!productMap[productId]) {
          productMap[productId] = {
            productId,
            productName: 'Unknown', // Cần truy vấn thêm từ productId nếu có
            orderedQuantity: 0,
            listedValue: 0,
            orderedValue: 0,
            discount: 0,
            receivedQuantity: 0,
            remainingQuantity: 0,
          };
        }

        const productReport = productMap[productId];
        productReport.orderedQuantity += item.quantity || 0;
        productReport.orderedValue += item.totalPrice || 0;

        // Tính giá trị niêm yết (trước giảm giá)
        let listedValue = item.totalPrice;
        if (item.discount) {
          if (item.discount.type === DiscoundType.PERCENTANCE) {
            listedValue = item.totalPrice / (1 - item.discount.value / 100);
          } else if (item.discount.type === DiscoundType.VND) {
            listedValue = item.totalPrice + item.discount.value;
          }
        }
        productReport.listedValue += listedValue;

        productReport.receivedQuantity += 0; // Không có dữ liệu receivedQuantity
      }
    }

    const productReports: OrderByProductReport[] = Object.values(productMap).map(report => {
      report.discount = report.listedValue - report.orderedValue;
      report.remainingQuantity = report.orderedQuantity - report.receivedQuantity;
      return report;
    });

    productReports.sort((a, b) => a.productId.localeCompare(b.productId));

    return productReports;
  }

  private applyItemFilters(receipts: Receipt[], filters: ReportFilters): Receipt[] {
    let filteredReceipts = receipts;

    if (filters.product) {
      filteredReceipts = filteredReceipts.filter(receipt => {
        const receiptItems = receipt.items || [];
        return receiptItems.some((item: ReceiptItem) =>
          item.productId?.toLowerCase().includes(filters.product!.toLowerCase())
        );
      });
    }

    // Không có productType, brand, productGroup trong dữ liệu, bỏ qua các bộ lọc này
    return filteredReceipts;
  }
}

export default new OrderReportService();