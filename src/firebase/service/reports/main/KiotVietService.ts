import { collection, getDocs, query, where, FirebaseFirestoreTypes, FieldValue, Timestamp } from '@react-native-firebase/firestore';
import { db } from 'firebase/config/firebase';
import { ActivityLog, SalesData, TopCustomer, TopProduct } from './type';
import { Receipt, ReceiptStatus } from 'firebase/types/receipt';
import { Product } from 'firebase/types';
import { Customer } from 'firebase/types/customer';
import { queryCollection } from 'firebase/service/firestoreService';
import { get } from 'react-native/Libraries/TurboModule/TurboModuleRegistry';

class KiotVietService {

  // Xây dựng truy vấn Firestore
  private buildQuery(path: string, queryParams: { field: string; operator: any; value: any }[]) {
    if (!path || !queryParams) {
      throw new Error('Invalid query parameters');
    }

    const base = collection(db, path);
    const constraints = queryParams.map(({ field, operator, value }) => where(field, operator, value));
    return query(base, ...constraints);
  }

  // Chuẩn hóa ngày tháng
  private getValidDate(value: FirebaseFirestoreTypes.Timestamp | Timestamp | Date | string | FirebaseFirestoreTypes.FieldValue | undefined, docId: string): Date {
    let date: Date;

    if (value instanceof Timestamp) {
      date = value.toDate();
    } else if (value instanceof Date) {
      date = value;
    } else {
      throw new Error(`Giá trị thời gian không hợp lệ cho document ${docId}`);
    }

    return date;
  }


  // Lấy dữ liệu bán hàng theo ngày
  async getSalesData(startDate: Date, endDate: Date, branchId: string): Promise<SalesData[]> {
    
    const currentBranchId = branchId
    const queryParams = [
      { field: 'createdAt', operator: '>=', value: startDate },
      { field: 'createdAt', operator: '<=', value: endDate },
    ];
    const receiptsSnap = await getDocs(this.buildQuery(`receipts/${currentBranchId}/receipts`, queryParams));

    const receipts: Receipt[] = [];
    const returns: Receipt[] = [];
    for (const doc of receiptsSnap.docs) {
      const data = doc.data() as Receipt;
      data.id = doc.id;
      receipts.push(data);
    }

    const salesData: { [key: string]: SalesData } = {};
    const currentDate = new Date(startDate);
    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      salesData[dateStr] = {
        date: dateStr,
        grossSales: 0,
        returns: 0,
        netRevenue: 0,
      };
      currentDate.setDate(currentDate.getDate() + 1);
    }

    // Tính tổng tiền bán và trả hàng theo ngày
    for (const receipt of receipts) {
      if (receipt.status !== ReceiptStatus.PAID) continue;
      const dateStr = this.getValidDate(receipt.createdAt, receipt.id ?? '').toISOString().split('T')[0];
      if (salesData[dateStr]) {
        salesData[dateStr].grossSales += Number(receipt.paymentInfo.total) || 0;
      }
    }
    for (const returnItem of returns) {
      if (returnItem.status !== ReceiptStatus.RETURNED) continue;
      const dateStr = this.getValidDate(returnItem.createdAt, returnItem.id ?? '').toISOString().split('T')[0];
      if (salesData[dateStr]) {
        salesData[dateStr].returns += Number(returnItem.paymentInfo.total) || 0;
      }
    }

    // Tính doanh thu thuần
    for (const dateStr in salesData) {
      salesData[dateStr].netRevenue = Number(salesData[dateStr].grossSales) - Number(salesData[dateStr].returns);
    }

    return Object.values(salesData);
  }

  // Lấy dữ liệu doanh thu theo giờ (cho một ngày cụ thể)
  async getHourlySales(startDate: Date, endDate: Date, branchId: string): Promise<number[]> {
    const currentBranchId = branchId;

    // Xác định khoảng thời gian
    const queryParams = [
      { field: 'createdAt', operator: '>=', value: startDate },
      { field: 'createdAt', operator: '<=', value: endDate },
    ];

    const receiptsSnap = await getDocs(this.buildQuery(`receipts/${currentBranchId}/receipts`, queryParams));

    const receipts: Receipt[] = [];
    const returns: Receipt[] = [];
    for (const doc of receiptsSnap.docs) {
      const data = doc.data() as Receipt;
      data.id = doc.id;
      receipts.push(data);
    }

    // Khởi tạo mảng dữ liệu theo giờ (0-23) với giá trị ban đầu là 0
    const hourlyData: number[] = Array(24).fill(0);

    // Tính tổng doanh thu theo giờ
    for (const receipt of receipts) {
      if (receipt.status !== ReceiptStatus.PAID) continue;
      const createdAt = this.getValidDate(receipt.createdAt, receipt.id ?? '');
      if (createdAt >= startDate && createdAt <= endDate) {
        const hour = createdAt.getHours();
        hourlyData[hour] += Number(receipt.paymentInfo.total) || 0;
      }
    }

    // Trừ đi doanh thu từ trả hàng
    for (const returnItem of returns) {
      if (returnItem.status !== ReceiptStatus.RETURNED) continue;
      const createdAt = this.getValidDate(returnItem.createdAt, returnItem.id ?? '');
      if (createdAt >= startDate && createdAt <= endDate) {
        const hour = createdAt.getHours();
        hourlyData[hour] -= Number(returnItem.paymentInfo.total) || 0;
      }
    }

    return hourlyData;
  }

  // Lấy dữ liệu doanh thu theo thứ (trong khoảng thời gian)
  async getWeeklySales(startDate: Date, endDate: Date, branchId: string): Promise<number[]> {
    const currentBranchId = branchId
    console.log(startDate, endDate);
    
    const queryParams = [
      { field: 'createdAt', operator: '>=', value: startDate },
      { field: 'createdAt', operator: '<=', value: endDate },
    ];
    const receiptsSnap = await getDocs(this.buildQuery(`receipts/${currentBranchId}/receipts`, queryParams));

    const receipts: Receipt[] = [];
    const returns: Receipt[] = [];
    for (const doc of receiptsSnap.docs) {
      const data = doc.data() as Receipt;
      data.id = doc.id;
      receipts.push(data);
    }

    const weeklyData: number[] = Array(7).fill(0); // 0: Chủ nhật, 1: Thứ 2, ..., 6: Thứ 7
    for (const receipt of receipts) {
      if (receipt.status !== ReceiptStatus.PAID) continue;
      const day = this.getValidDate(receipt.createdAt, receipt.id ?? '').getDay();
      weeklyData[day] += Number(receipt.paymentInfo.total) || 0;
    }
    for (const returnItem of returns) {
      if (returnItem.status !== ReceiptStatus.RETURNED) continue;
      const day = this.getValidDate(returnItem.createdAt, returnItem.id ?? '').getDay();
      weeklyData[day] -= Number(returnItem.paymentInfo.total) || 0;
    }

    return weeklyData;
  }

  // Lấy top 10 sản phẩm bán chạy theo số lượng
  async getTopProductsByQuantity(startDate: Date, endDate: Date, branchId: string): Promise<TopProduct[]> {
    const currentBranchId = branchId
    const queryParams = [
      { field: 'createdAt', operator: '>=', value: startDate },
      { field: 'createdAt', operator: '<=', value: endDate },
    ];
    const receiptsSnap = await getDocs(this.buildQuery(`receipts/${currentBranchId}/receipts`, queryParams));

    const receipts: Receipt[] = [];
    for (const doc of receiptsSnap.docs) {
      const data = doc.data() as Receipt;
      data.id = doc.id;
      receipts.push(data);
    }

    const productMap: { [key: string]: { quantity: number; netRevenue: number } } = {};
    for (const receipt of receipts) {
      if (receipt.status !== ReceiptStatus.PAID) continue;      
      for (const item of receipt.items) {
        if (!productMap[item.productId]) {
          productMap[item.productId] = { quantity: 0, netRevenue: 0 };
        }
        productMap[item.productId].quantity += item.quantity;
        productMap[item.productId].netRevenue += item.totalPrice || 0;
      }
    }

    const productsSnap = await getDocs(collection(db, `products/${currentBranchId}/products`));

    const products: Product[] = [];
    for (const doc of productsSnap.docs) products.push({ ...doc.data() as Product, id: doc.id });

    const topProducts: TopProduct[] = [];
    for (const productId in productMap) {
      const product = products.find(p => p.id === productId);
      if (product) {
        topProducts.push({
          productId,
          productName: product.name,
          quantity: productMap[productId].quantity,
          netRevenue: productMap[productId].netRevenue,
        });
      }
    }

    return topProducts.sort((a, b) => b.quantity - a.quantity).slice(0, 10);
  }

  // Lấy top 10 sản phẩm bán chạy theo doanh thu thuần
  async getTopProductsByRevenue(startDate: Date, endDate: Date, branchId: string): Promise<TopProduct[]> {
    const currentBranchId = branchId
    const queryParams = [
      { field: 'createdAt', operator: '>=', value: startDate },
      { field: 'createdAt', operator: '<=', value: endDate },
    ];
    const receiptsSnap = await getDocs(this.buildQuery(`receipts/${currentBranchId}/receipts`, queryParams));
    const returnsSnap = await getDocs(this.buildQuery(`receipts/${currentBranchId}/returns`, queryParams));

    const receipts: Receipt[] = [];
    const returns: Receipt[] = [];

    for (const doc of receiptsSnap.docs) {
      const data = doc.data() as Receipt;
      data.id = doc.id;
      receipts.push(data);
    }
    for (const doc of returnsSnap.docs) {
      const data = doc.data() as Receipt;
      data.id = doc.id;
      returns.push(data);
    }

    const productMap: { [key: string]: { netRevenue: number } } = {};
    for (const receipt of receipts) {
      if (receipt.status !== ReceiptStatus.PAID) continue;
      for (const item of receipt.items) {
        if (!productMap[item.productId]) {
          productMap[item.productId] = { netRevenue: 0 };
        }
        productMap[item.productId].netRevenue += item.totalPrice || 0;
      }
    }
    for (const returnItem of returns) {
      if (returnItem.status !== ReceiptStatus.RETURNED) continue;
      for (const item of returnItem.items) {
        if (productMap[item.productId]) {
          productMap[item.productId].netRevenue -= item.totalPrice || 0;
        }
      }
    }

    const productsSnap = await getDocs(collection(db, `products/${currentBranchId}/products`));
    const products: Product[] = [];
    for (const doc of productsSnap.docs) products.push({ ...doc.data() as Product, id: doc.id });

    const topProducts: TopProduct[] = [];
    for (const productId in productMap) {
      const product = products.find(p => p.id === productId);
      if (product) {
        topProducts.push({
          productId,
          productName: product.name,
          quantity: 0, // Không cần cho top theo doanh thu
          netRevenue: productMap[productId].netRevenue,
        });
      }
    }

    return topProducts.sort((a, b) => b.netRevenue - a.netRevenue).slice(0, 10);
  }

  // Lấy top 10 khách hàng mua nhiều nhất
  async getTopCustomers(startDate: Date, endDate: Date, branchId: string): Promise<TopCustomer[]> {
    const currentBranchId = branchId
    const queryParams = [
      { field: 'createdAt', operator: '>=', value: startDate },
      { field: 'createdAt', operator: '<=', value: endDate },
    ];
    const receiptsSnap = await getDocs(this.buildQuery(`receipts/${currentBranchId}/receipts`, queryParams));

    const receipts: Receipt[] = [];
    for (const doc of receiptsSnap.docs) {
      const data = doc.data() as Receipt;
      data.id = doc.id;
      receipts.push(data);
    }

    const customerMap: { [key: string]: { purchaseAmount: number; purchaseCount: number } } = {};
    for (const receipt of receipts) {
      if (receipt.status !== ReceiptStatus.PAID) continue;
      const customerId = receipt.customerId || 'unknown';
      if (!customerMap[customerId]) {
        customerMap[customerId] = { purchaseAmount: 0, purchaseCount: 0 };
      }
      customerMap[customerId].purchaseAmount += receipt.paymentInfo.total || 0;
      customerMap[customerId].purchaseCount += 1;
    }

    const customersSnap = await getDocs(collection(db, `customers/${currentBranchId}/customers`));
    const customers: Customer[] = [];
    for (const doc of customersSnap.docs) customers.push({ ...doc.data() as Customer, id: doc.id });

    const topCustomers: TopCustomer[] = [];
    for (const customerId in customerMap) {
      const customer = customers.find(c => c.id === customerId) || { id: customerId, fullName: 'Khách lẻ' };
      topCustomers.push({
        customerId,
        customerName: customer.fullName,
        purchaseAmount: customerMap[customerId].purchaseAmount,
        purchaseCount: customerMap[customerId].purchaseCount,
      });
    }

    return topCustomers.sort((a, b) => b.purchaseAmount - a.purchaseAmount).slice(0, 10);
  }

  // Lấy lịch sử hoạt động 
  async getActivityHistory(branchId: string, limit: number = 100): Promise<ActivityLog[]> {
    const currentBranchId = branchId;
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - 24 * 60 * 60 * 1000);

    const queryParams = [
      { field: 'createdAt', operator: '>=', value: startDate },
      { field: 'createdAt', operator: '<=', value: endDate },
    ];

    const receiptsSnap = await getDocs(this.buildQuery(`receipts/${currentBranchId}/receipts`, queryParams));
    const returnsSnap = await getDocs(this.buildQuery(`receipts/${currentBranchId}/returns`, queryParams));
    const inventorySnap = await getDocs(this.buildQuery(`inventoryTransactions/${currentBranchId}/inventoryTransactions`, queryParams));
    const transactionsSnap = await getDocs(this.buildQuery(`transactions/${currentBranchId}/transactions`, queryParams));

    const activityLogs: ActivityLog[] = [];

    // 1. Đơn bán
    for (const doc of receiptsSnap.docs) {
      const data = doc.data() as Receipt;
      const timestamp = this.getValidDate(data.createdAt, doc.id);
      const total = Number(data.paymentInfo.total) || 0;
      const actor = data.createdBy || 'Ai đó';

      activityLogs.push({
        id: doc.id,
        type: 'receipt',
        description: `${actor} vừa bán hàng với giá trị ${total.toLocaleString('vi-VN')}₫`,
        timestamp,
        details: {
          branchId: currentBranchId,
          amount: total,
          customerId: data.customerId || 'unknown',
          customerName: data.customerId ? 'Khách hàng' : 'Khách vãng lai',
          productIds: data.items.map(item => item.productId),
          status: data.status,
        },
      });
    }

    // 2. Trả hàng
    for (const doc of returnsSnap.docs) {
      const data = doc.data() as Receipt;
      const timestamp = this.getValidDate(data.createdAt, doc.id);
      const total = Number(data.paymentInfo.total) || 0;
      const actor = data.createdBy || 'Ai đó';

      activityLogs.push({
        id: doc.id,
        type: 'return',
        description: `${actor} vừa trả hàng với giá trị ${total.toLocaleString('vi-VN')}₫`,
        timestamp,
        details: {
          branchId: currentBranchId,
          amount: total,
          customerId: data.customerId || 'unknown',
          customerName: data.customerId ? 'Khách hàng' : 'Khách vãng lai',
          productIds: data.items.map(item => item.productId),
          status: data.status,
        },
      });
    }

    // 3. Giao dịch kho
    for (const doc of inventorySnap.docs) {
      console.log(doc.data());
      
      const data = doc.data() as {
        id: string;
        createdAt: any;
        type: string;
        quantity: number;
        totalValue?: number;
        productId: string;
        createdBy?: string;
      };
      const product = await this.getProduct(data.productId, branchId);
      const timestamp = this.getValidDate(data.createdAt, doc.id);
      const amount = Number(data.quantity * (product.costPrice || 0));
      const count = data.quantity || 0;
      const actor = data.createdBy || 'Ai đó';

      let action: string;
      switch (data.type) {
        case 'TRANSFER':
          action = `chuyển kho ${count} sản phẩm`;
          break;
        case 'CHECK':
          action = `kiểm kê ${count} sản phẩm`;
          break;
        case 'DESTROY':
          action = `hủy hàng ${count} sản phẩm`;
          break;
        case 'EXPORT':
          action = `xuất kho ${count} sản phẩm`;
          break;
        case 'IMPORT':
          action = `nhập kho ${count} sản phẩm`;
          break;
        default:
          action = `thực hiện giao dịch kho loại ${data.type}`;
      }

      activityLogs.push({
        id: doc.id,
        type: 'inventory',
        description: `${actor} vừa ${action} với giá trị ${amount.toLocaleString('vi-VN')}₫`,
        timestamp,
        details: {
          branchId: currentBranchId,
          amount,
          transactionType: data.type,
        },
      });
    }

    // 4. Giao dịch tài chính
    for (const doc of transactionsSnap.docs) {
      const data = doc.data() as { id: string; createdAt: any; type: string; amount?: number; createdBy?: string };
      const timestamp = this.getValidDate(data.createdAt, doc.id);
      const amount = Number(data.amount) || 0;
      const actor = data.createdBy || 'Ai đó';

      activityLogs.push({
        id: doc.id,
        type: 'transaction',
        description: `${actor} vừa thực hiện giao dịch tài chính (${data.type}) với giá trị ${amount.toLocaleString('vi-VN')}₫`,
        timestamp,
        details: {
          branchId: currentBranchId,
          amount,
          transactionType: data.type,
        },
      });
    }

    return activityLogs
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }
  async getProduct(productId: string, branchId: string): Promise<Product> {
    const products = await queryCollection<Product>(
      `products/${branchId}/products`,
      [
        { field: 'id', operator: '==', value: productId },
      ]
    );
    
    if (!products.length) {
      throw new Error(`Product with ID ${productId} not found in branch ${branchId}`);
    }
    return products[0];
  }
  async getDailySalesSummary(targetDate: Date, branchId: string): Promise<{
    totalSales: number;
    totalReturns: number;
    percentChangeVsYesterday: number;
    percentChangeVsLastMonth: number;
  }> {
    const currentBranchId = branchId;

    // Set time boundaries for the target date (midnight to midnight)
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Query receipts and returns for the target date
    const queryParams = [
      { field: 'createdAt', operator: '>=', value: startOfDay },
      { field: 'createdAt', operator: '<=', value: endOfDay },
    ];
    const receiptsSnap = await getDocs(this.buildQuery(`receipts/${currentBranchId}/receipts`, queryParams));
    const returnsSnap = await getDocs(this.buildQuery(`receipts/${currentBranchId}/returns`, queryParams));

    let totalSales = 0;
    let totalReturns = 0;

    // Calculate total sales
    for (const doc of receiptsSnap.docs) {
      const data = doc.data() as Receipt;
      if (data.status === ReceiptStatus.PAID) {
        totalSales += Number(data.paymentInfo.total) || 0;
      }
    }

    // Calculate total returns
    for (const doc of returnsSnap.docs) {
      const data = doc.data() as Receipt;
      if (data.status === ReceiptStatus.RETURNED) {
        totalReturns += Number(data.paymentInfo.total) || 0;
      }
    }

    // Calculate sales for the previous day
    const previousDayStart = new Date(startOfDay);
    previousDayStart.setDate(startOfDay.getDate() - 1);
    const previousDayEnd = new Date(endOfDay);
    previousDayEnd.setDate(endOfDay.getDate() - 1);

    const prevDayQueryParams = [
      { field: 'createdAt', operator: '>=', value: previousDayStart },
      { field: 'createdAt', operator: '<=', value: previousDayEnd },
    ];
    const prevDayReceiptsSnap = await getDocs(this.buildQuery(`receipts/${currentBranchId}/receipts`, prevDayQueryParams));

    let previousDaySales = 0;
    for (const doc of prevDayReceiptsSnap.docs) {
      const data = doc.data() as Receipt;
      if (data.status === ReceiptStatus.PAID) {
        previousDaySales += Number(data.paymentInfo.total) || 0;
      }
    }

    // Calculate percentage change vs. previous day
    const percentChangeVsYesterday = previousDaySales === 0
      ? (totalSales === 0 ? 0 : Infinity)
      : ((totalSales - previousDaySales) / previousDaySales) * 100;

    // Calculate sales for the same period last month
    const lastMonthStart = new Date(startOfDay);
    lastMonthStart.setMonth(startOfDay.getMonth() - 1);
    const lastMonthEnd = new Date(endOfDay);
    lastMonthEnd.setMonth(endOfDay.getMonth() - 1);

    const lastMonthQueryParams = [
      { field: 'createdAt', operator: '>=', value: lastMonthStart },
      { field: 'createdAt', operator: '<=', value: lastMonthEnd },
    ];
    const lastMonthReceiptsSnap = await getDocs(this.buildQuery(`receipts/${currentBranchId}/receipts`, lastMonthQueryParams));

    let lastMonthSales = 0;
    for (const doc of lastMonthReceiptsSnap.docs) {
      const data = doc.data() as Receipt;
      if (data.status === ReceiptStatus.PAID) {
        lastMonthSales += Number(data.paymentInfo.total) || 0;
      }
    }

    // Calculate percentage change vs. last month
    const percentChangeVsLastMonth = lastMonthSales === 0
      ? (totalSales === 0 ? 0 : Infinity)
      : ((totalSales - lastMonthSales) / lastMonthSales) * 100;

    return {
      totalSales,
      totalReturns,
      percentChangeVsYesterday: Number.isFinite(percentChangeVsYesterday) ? Number(percentChangeVsYesterday.toFixed(2)) : 0,
      percentChangeVsLastMonth: Number.isFinite(percentChangeVsLastMonth) ? Number(percentChangeVsLastMonth.toFixed(2)) : 0,
    };
  }

}

export default new KiotVietService();