// Dữ liệu bán hàng theo ngày
export interface SalesData {
    date: string; // YYYY-MM-DD
    grossSales: number;
    returns: number;
    netRevenue: number;
  }
  
  // Sản phẩm bán chạy
  export interface TopProduct {
    productId: string;
    productName: string;
    quantity: number;
    netRevenue: number;
  }
  
  // Khách hàng mua nhiều
  export interface TopCustomer {
    customerId: string;
    customerName: string;
    purchaseAmount: number; // Tổng tiền mua
    purchaseCount: number; // Số lần mua
  }