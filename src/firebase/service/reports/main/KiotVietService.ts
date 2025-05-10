import { collection, getDocs, query, where, FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import { FieldValue } from 'firebase/firestore';
import { db } from 'firebase/config/firebase';
import { SalesData, TopCustomer, TopProduct } from './type';
import { Receipt, ReceiptStatus } from 'firebase/types/receipt';
import { Product } from 'firebase/types';
import { Customer } from 'firebase/types/customer';

class KiotVietService {
  // Thêm branchId làm tham số mặc định, có thể truyền vào từ bên ngoài
  private branchId: string = 'defaultBranch'; // Giá trị mặc định, có thể thay đổi khi gọi service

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
  private getValidDate(value: FirebaseFirestoreTypes.Timestamp | Date | string | FieldValue | undefined, docId: string): Date {
    let createdAt: Date;
    if (value instanceof FirebaseFirestoreTypes.Timestamp) {
      createdAt = value.toDate();
    } else if (value instanceof Date) {
      createdAt = value;
    } else if (typeof value === 'string') {
      createdAt = new Date(value);
    } else if (value instanceof FieldValue) {
      console.warn(`FieldValue encountered for document ${docId}, using current date as fallback`);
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

  // Lấy dữ liệu bán hàng theo ngày
  async getSalesData(startDate: Date, endDate: Date, branchId?: string): Promise<SalesData[]> {
    const currentBranchId = branchId || this.branchId;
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
        salesData[dateStr].grossSales += receipt.paymentInfo.total || 0;
      }
    }
    for (const returnItem of returns) {
      if (returnItem.status !== ReceiptStatus.RETURNED) continue;
      const dateStr = this.getValidDate(returnItem.createdAt, returnItem.id ?? '').toISOString().split('T')[0];
      if (salesData[dateStr]) {
        salesData[dateStr].returns += returnItem.paymentInfo.total || 0;
      }
    }

    // Tính doanh thu thuần
    for (const dateStr in salesData) {
      salesData[dateStr].netRevenue = salesData[dateStr].grossSales - salesData[dateStr].returns;
    }

    return Object.values(salesData);
  }

  // Lấy dữ liệu doanh thu theo giờ (cho một ngày cụ thể)
  async getHourlySales(date: string, branchId?: string): Promise<number[]> {
    const currentBranchId = branchId || this.branchId;
    const startDate = new Date(date);
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);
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

    const hourlyData: number[] = Array(24).fill(0);
    for (const receipt of receipts) {
      if (receipt.status !== ReceiptStatus.PAID) continue;
      const hour = this.getValidDate(receipt.createdAt, receipt.id ?? '').getHours();
      hourlyData[hour] += receipt.paymentInfo.total || 0;
    }
    for (const returnItem of returns) {
      if (returnItem.status !== ReceiptStatus.RETURNED) continue;
      const hour = this.getValidDate(returnItem.createdAt, returnItem.id ?? '').getHours();
      hourlyData[hour] -= returnItem.paymentInfo.total || 0;
    }

    return hourlyData;
  }

  // Lấy dữ liệu doanh thu theo thứ (trong khoảng thời gian)
  async getWeeklySales(startDate: Date, endDate: Date, branchId?: string): Promise<number[]> {
    const currentBranchId = branchId || this.branchId;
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

    const weeklyData: number[] = Array(7).fill(0); // 0: Chủ nhật, 1: Thứ 2, ..., 6: Thứ 7
    for (const receipt of receipts) {
      if (receipt.status !== ReceiptStatus.PAID) continue;
      const day = this.getValidDate(receipt.createdAt, receipt.id ?? '').getDay();
      weeklyData[day] += receipt.paymentInfo.total || 0;
    }
    for (const returnItem of returns) {
      if (returnItem.status !== ReceiptStatus.RETURNED) continue;
      const day = this.getValidDate(returnItem.createdAt, returnItem.id ?? '').getDay();
      weeklyData[day] -= returnItem.paymentInfo.total || 0;
    }

    return weeklyData;
  }

  // Lấy top 10 sản phẩm bán chạy theo số lượng
  async getTopProductsByQuantity(startDate: Date, endDate: Date, branchId?: string): Promise<TopProduct[]> {
    const currentBranchId = branchId || this.branchId;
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
  async getTopProductsByRevenue(startDate: Date, endDate: Date, branchId?: string): Promise<TopProduct[]> {
    const currentBranchId = branchId || this.branchId;
    const queryParams = [
      { field: 'createdAt', operator: '>=', value: startDate },
      { field: 'createdAt', operator: '<=', value: endDate },
    ];
    const receiptsSnap = await getDocs(this.buildQuery(`receipts/${currentBranchId}/receipts`, queryParams));
    const returnsSnap = await getDocs(this.buildQuery(`receipts/${currentBranchId}/returns`, queryParams));

    const receipts: Receipt[] = [];
    const returns: Receipt[] = [];
    console.log(receiptsSnap.docs.length, returnsSnap.docs.length);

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
  async getTopCustomers(startDate: Date, endDate: Date, branchId?: string): Promise<TopCustomer[]> {
    const currentBranchId = branchId || this.branchId;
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
}

export default new KiotVietService();