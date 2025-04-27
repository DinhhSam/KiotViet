import COLLECTIONS from 'firebase/collectionNames';
import { Timestamp } from 'firebase/firestore';
import { getDocumentById, queryCollectionWithPagination } from 'firebase/service/firestoreService';
import { calculateDateRange } from 'firebase/utils/DateUtils';
import { TimeFilter } from 'firebase/utils/FillterTimer';
import { GoodsOrderReport, ReportFilters, TransactionOrderReport } from './type';

export class OrderPlacementReportService {
  private getQueryParams(filters: ReportFilters): {
    queryParams: { field: string; operator: string; value: any }[];
    startDate: Date;
    endDate: Date;
  } {
    const {
      timeFilter = TimeFilter.TODAY,
      startDate: customStartDate,
      endDate: customEndDate,
      branchId,
      status,
      customerId,
      staffId,
    } = filters;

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

    if (status) {
      queryParams.push({ field: 'status', operator: '==', value: status });
    }

    if (customerId) {
      queryParams.push({ field: 'customerId', operator: '==', value: customerId });
    }

    if (staffId) {
      queryParams.push({ field: 'staffId', operator: '==', value: staffId });
    }

    return { queryParams, startDate, endDate };
  }
  // Báo cáo đặt hàng theo giao dịch
  async getOrderPlacementReport(filters: ReportFilters): Promise<TransactionOrderReport[]> {
    const { page = 1, limit = 50, lastDoc } = filters;

    const { queryParams } = this.getQueryParams(filters);

    const { data: receipts, lastDoc: newLastDoc } = await queryCollectionWithPagination(
      COLLECTIONS.RECEIPTS,
      queryParams,
      page,
      limit,
      lastDoc
    );

    const orderReports: TransactionOrderReport[] = [];

    for (const receipt of receipts) {
      // Lấy tên khách hàng từ CUSTOMERS
      let customerName = 'Khách lẻ'; // Mặc định nếu không có customerId
      if (receipt.customerId) {
        const customer = await getDocumentById(COLLECTIONS.CUSTOMERS, receipt.customerId);
        customerName = customer?.fullName || 'Khách lẻ';
      }

      // Tính tổng số lượng đặt
      const totalQuantity = receipt.items.reduce((sum: number, item: { quantity: number }) => {
        return sum + item.quantity;
      }, 0);

      orderReports.push({
        receiptId: receipt.id,
        createdAt: receipt.createdAt.toDate().toISOString().split('T')[0], // Định dạng YYYY-MM-DD
        customerName,
        totalQuantity,
        totalAmount: receipt.paymentInfo.total,
      });
    }

    return orderReports;
  }
  // Báo cáo đặt hàng theo hàng hóa
  async getProductOrderReport(filters: ReportFilters): Promise<GoodsOrderReport[]> {
    const { page = 1, limit = 50, lastDoc } = filters;

    const { queryParams } = this.getQueryParams(filters);

    const { data: receipts, lastDoc: newLastDoc } = await queryCollectionWithPagination(
      COLLECTIONS.RECEIPTS,
      queryParams,
      page,
      limit,
      lastDoc
    );

    // Gom nhóm theo sản phẩm
    const productMap: { [productId: string]: { totalQuantity: number; totalAmount: number } } = {};

    for (const receipt of receipts) {
      for (const item of receipt.items) {
        const { productId, quantity, totalPrice } = item;

        if (!productMap[productId]) {
          productMap[productId] = {
            totalQuantity: 0,
            totalAmount: 0,
          };
        }

        productMap[productId].totalQuantity += quantity;
        productMap[productId].totalAmount += totalPrice;
      }
    }

    // Lấy tên sản phẩm và tạo báo cáo
    const productReports: GoodsOrderReport[] = [];
    for (const productId in productMap) {
      const product = await getDocumentById(COLLECTIONS.PRODUCTS, productId);
      productReports.push({
        productId,
        productName: product?.name || 'Unknown Product',
        totalQuantity: productMap[productId].totalQuantity,
        totalAmount: productMap[productId].totalAmount,
      });
    }

    return productReports;
  }
}
