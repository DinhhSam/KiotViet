import COLLECTIONS from '../collectionNames';
import { Customer, CustomerFilter, CustomerType } from '../types/customer';
import { getCollection, getDocumentById, queryCollectionWithPagination, setDocument, queryCollection } from './firestoreService';
import { calculateDateRange } from '../utils/DateUtils';
import { uploadFileToCloudinary } from './cloudinary/upload';
import { AppError } from 'firebase/exceptions/customException';
import { ErrorCode } from 'firebase/exceptions/errorCode';
import { Receipt, ReceiptStatus } from 'firebase/types/receipt';

class CustomerService {
  private async generateCustomerCode(branchId: string): Promise<string> {
    const customers = await getCollection<Customer>(`customers/${branchId}/customers`);
    const count = customers.length + 1;
    return `KH${count.toString().padStart(6, '0')}`;
  }
  private getValidDate(value: any): Date {
    if (value instanceof Date) {
      return value;
    } else if (value?.toDate) {
      // Firestore Timestamp hoặc FieldValue có thể có toDate()
      return value.toDate();
    } else if (typeof value === 'string' || typeof value === 'number') {
      return new Date(value);
    } else {
      // fallback nếu undefined hoặc sai định dạng
      return new Date();
    }
  }
  
  // Thêm khách hàng mới
  async createCustomer(
    customerData: Customer,
    localPath?: string
  ): Promise<{ success: true; customerId: string } | AppError> {
    try {
      if (!customerData.fullName) {
        return {
          success: false,
          code: ErrorCode.MISSING_REQUIRED_FIELD,
        };
      }

      const branchId = customerData.branchId;
      const branch = await getDocumentById<any>(COLLECTIONS.BRANCHES, branchId);
      if (!branch) {
        return {
          success: false,
          code: ErrorCode.BRANCH_NOT_EXIST,
        };
      }

      const customerId = customerData.id || await this.generateCustomerCode(branchId);

      let avatarUrl: string = '';
      if (localPath) {
        try {
          avatarUrl = await uploadFileToCloudinary(localPath);
        } catch (error: any) {
          console.error('Failed to upload avatar to Cloudinary:', error.message || error);
          avatarUrl = '';
        }
      }

      const now = new Date();
      const newCustomer = {
        ...customerData,
        id: customerId,
        avatar: avatarUrl || customerData.avatar || '',
        createdAt: now,
        updatedAt: now,
        createdBy: customerData.createdBy || '',
        updatedBy: customerData.updatedBy || customerData.createdBy || '',
        totalPurchases: customerData.totalPurchases || 0,
        debt: customerData.debt || 0,
      };

      await setDocument(`customers/${branchId}/customers`, customerId, newCustomer);
      console.log(`Customer created with ID: ${customerId}`);

      return { success: true, customerId };
    } catch (error) {
      console.error('Error creating customer:', error);
      return {
        success: false,
        code: ErrorCode.UNKNOWN_ERROR,
      };
    }
  }

  // Lấy danh sách khách hàng (có phân trang) và bao gồm các trường thống kê
  async getCustomers(
    branchId: string,
    startDate: Date,
    endDate: Date,
    page: number = 1,
    limitPerPage: number = 10,
    lastDoc?: any
  ): Promise<{ data: (Customer & {
    totalSales: number;
    totalSalesExcludingReturns: number;
    currentDebt: number;
  })[]; lastDoc: any }> {
    const queryParams: { field: string; operator: any; value: any }[] = [];
    const result = await queryCollectionWithPagination<Customer>(
      `customers/${branchId}/customers`,
      queryParams,
      page,
      limitPerPage,
      lastDoc
    );

    // Lấy tất cả receipts (sales) trong khoảng thời gian với status == 'paid'
    const salesQueryParams = [
      { field: 'createdAt', operator: '>=', value: startDate },
      { field: 'createdAt', operator: '<=', value: endDate },
      { field: 'status', operator: '==', value: ReceiptStatus.PAID },
    ];
    const receipts = await queryCollection(`receipts/${branchId}/receipts`, salesQueryParams) as Receipt[];

    // Lấy tất cả receipts (returns) trong khoảng thời gian với status == 'returned'
    const returnsQueryParams = [
      { field: 'createdAt', operator: '>=', value: startDate },
      { field: 'createdAt', operator: '<=', value: endDate },
      { field: 'status', operator: '==', value: ReceiptStatus.RETURNED },
    ];
    const returns = await queryCollection(`receipts/${branchId}/receipts`, returnsQueryParams) as Receipt[];

    // Tính toán các trường thống kê cho từng khách hàng
    const enhancedData = result.data.map((customer) => {   
      // Tính tổng bán cho khách hàng này
      const customerReceipts = receipts.filter((receipt) => receipt.customerId === customer.id);
      const totalSales = customerReceipts.reduce((sum, receipt) => {
        return sum + (receipt.paymentInfo?.total || 0);
      }, 0);

      // Tính tổng trả hàng cho khách hàng này
      const customerReturns = returns.filter((returnItem) => returnItem.customerId === customer.id);      
      const totalReturns = customerReturns.reduce((sum, returnItem) => {
        return sum + (returnItem.paymentInfo?.total || 0);
      }, 0);
      
      // Tính tổng bán trừ trả hàng
      const totalSalesExcludingReturns = totalSales - totalReturns;

      // Nợ hiện tại lấy từ trường debt
      const currentDebt = customer.debt || 0;

      return {
        ...customer,
        totalSales,
        totalSalesExcludingReturns,
        currentDebt,
      };
    });

    return { data: enhancedData, lastDoc: result.lastDoc };
  }

  // Bộ lọc khách hàng (có phân trang)
  async filterCustomers(
    branchId: string,
    filters: CustomerFilter,
    page: number = 1,
    limitPerPage: number = 10,
    lastDoc?: any
  ): Promise<{ data: Customer[]; lastDoc: any }> {
    const queryParams: { field: string; operator: any; value: any }[] = [];

    let createdDateRange: { startDate: Date; endDate: Date } | undefined;
    let dobDateRange: { startDate: Date; endDate: Date } | undefined;
    let lastTransactionDateRange: { startDate: Date; endDate: Date } | undefined;
    let transactionDateRange: { startDate: Date; endDate: Date } | undefined;

    // Validate and apply timeFilter for date-related fields
    if (filters.timeFilter) {
      try {
        const { startDate, endDate } = calculateDateRange(filters.timeFilter);
        if (!filters.createdFromDate && !filters.createdToDate) createdDateRange = { startDate, endDate };
        if (!filters.dobFromDate && !filters.dobToDate) dobDateRange = { startDate, endDate };
        if (!filters.lastTransactionFromDate && !filters.lastTransactionToDate)
          lastTransactionDateRange = { startDate, endDate };
        if (!filters.transactionFromDate && !filters.transactionToDate)
          transactionDateRange = { startDate, endDate };
      } catch (error) {
        console.error(`Invalid timeFilter: ${filters.timeFilter}`, error);
      }
    }

    // Helper function to validate and parse dates (only for date fields)
    const parseDate = (dateStr?: string): Date | undefined => {
      if (!dateStr) return undefined;
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) {
        console.warn(`Invalid date format: ${dateStr}`);
        return undefined;
      }
      return date;
    };

    // Apply filters
    if (filters.customerGroup) {
      queryParams.push({ field: 'customerGroup', operator: '==', value: filters.customerGroup.trim() });
    }

    const createdFrom = parseDate(filters.createdFromDate);
    if (createdFrom) {
      queryParams.push({ field: 'createdAt', operator: '>=', value: createdFrom });
    } else if (createdDateRange) {
      queryParams.push({ field: 'createdAt', operator: '>=', value: createdDateRange.startDate });
    }

    const createdTo = parseDate(filters.createdToDate);
    if (createdTo) {
      queryParams.push({ field: 'createdAt', operator: '<=', value: createdTo });
    } else if (createdDateRange) {
      queryParams.push({ field: 'createdAt', operator: '<=', value: createdDateRange.endDate });
    }

    if (filters.createdBy) {
      queryParams.push({ field: 'createdBy', operator: '==', value: filters.createdBy.trim() });
    }

    if (filters.customerType) {
      queryParams.push({ field: 'customerSegment.type', operator: '==', value: filters.customerType });
    }

    if (filters.gender) {
      queryParams.push({ field: 'gender', operator: '==', value: filters.gender });
    }

    const dobFrom = parseDate(filters.dobFromDate);
    if (dobFrom) {
      queryParams.push({ field: 'dob', operator: '>=', value: dobFrom });
    } else if (dobDateRange) {
      queryParams.push({ field: 'dob', operator: '>=', value: dobDateRange.startDate });
    }

    const dobTo = parseDate(filters.dobToDate);
    if (dobTo) {
      queryParams.push({ field: 'dob', operator: '<=', value: dobTo });
    } else if (dobDateRange) {
      queryParams.push({ field: 'dob', operator: '<=', value: dobDateRange.endDate });
    }

    const lastTransactionFrom = parseDate(filters.lastTransactionFromDate);
    if (lastTransactionFrom) {
      queryParams.push({ field: 'lastTransactionDate', operator: '>=', value: lastTransactionFrom });
    } else if (lastTransactionDateRange) {
      queryParams.push({ field: 'lastTransactionDate', operator: '>=', value: lastTransactionDateRange.startDate });
    }

    const lastTransactionTo = parseDate(filters.lastTransactionToDate);
    if (lastTransactionTo) {
      queryParams.push({ field: 'lastTransactionDate', operator: '<=', value: lastTransactionTo });
    } else if (lastTransactionDateRange) {
      queryParams.push({ field: 'lastTransactionDate', operator: '<=', value: lastTransactionDateRange.endDate });
    }

    const transactionFrom = parseDate(filters.transactionFromDate);
    if (transactionFrom) {
      queryParams.push({ field: 'transactionDate', operator: '>=', value: transactionFrom });
    } else if (transactionDateRange) {
      queryParams.push({ field: 'transactionDate', operator: '>=', value: transactionDateRange.startDate });
    }

    const transactionTo = parseDate(filters.transactionToDate);
    if (transactionTo) {
      queryParams.push({ field: 'transactionDate', operator: '<=', value: transactionTo });
    } else if (transactionDateRange) {
      queryParams.push({ field: 'transactionDate', operator: '<=', value: transactionDateRange.endDate });
    }

    if (filters.status !== undefined) {
      queryParams.push({ field: 'status', operator: '==', value: filters.status });
    }

    const result = await queryCollectionWithPagination<Customer>(
      `customers/${branchId}/customers`,
      queryParams,
      page,
      limitPerPage,
      lastDoc
    );

    let filteredData = result.data;  
    // Numeric range filters for totalPurchases and currentDebt
    if (filters.totalPurchasesFrom !== undefined) {
      filteredData = filteredData.filter((customer) => (customer.totalPurchases || 0) >= filters.totalPurchasesFrom!);
    }
    if (filters.totalPurchasesTo !== undefined) {
      filteredData = filteredData.filter((customer) => (customer.totalPurchases || 0) <= filters.totalPurchasesTo!);
    }
    if (filters.currentDebtFrom !== undefined) {
      filteredData = filteredData.filter((customer) => (customer.debt || 0) >= filters.currentDebtFrom!);
    }
    if (filters.currentDebtTo !== undefined) {
      filteredData = filteredData.filter((customer) => (customer.debt || 0) <= filters.currentDebtTo!);
    }
    if (filters.province) {
      filteredData = filteredData.filter((customer) => customer.address?.city === filters.province);
    }
    if (filters.district) {
      filteredData = filteredData.filter((customer) => customer.address?.district === filters.district);
    }

    console.log('Filtered data count:', filteredData.length);
    return { data: filteredData, lastDoc: result.lastDoc };
  }

  // Lấy danh sách khách hàng đã lọc với các trường thống kê
  async getFilteredCustomersWithStats(
    branchId: string,
    filters: CustomerFilter,
    startDate: Date,
    endDate: Date,
    page: number = 1,
    limitPerPage: number = 10,
    lastDoc?: any
  ): Promise<{ data: (Customer & {
    totalSales: number;
    totalSalesExcludingReturns: number;
    currentDebt: number;
  })[]; lastDoc: any }> {
    // Gọi filterCustomers để lấy danh sách khách hàng đã lọc
    const filterResult = await this.filterCustomers(branchId, filters, page, limitPerPage, lastDoc);

    // Lấy tất cả receipts (sales) trong khoảng thời gian với status == 'paid'
    const salesQueryParams = [
      { field: 'createdAt', operator: '>=', value: startDate },
      { field: 'createdAt', operator: '<=', value: endDate },
      { field: 'status', operator: '==', value: ReceiptStatus.PAID },
    ];
    const receipts = await queryCollection(`receipts/${branchId}/receipts`, salesQueryParams) as Receipt[];

    // Lấy tất cả receipts (returns) trong khoảng thời gian với status == 'returned'
    const returnsQueryParams = [
      { field: 'createdAt', operator: '>=', value: startDate },
      { field: 'createdAt', operator: '<=', value: endDate },
      { field: 'status', operator: '==', value: ReceiptStatus.RETURNED },
    ];
    const returns = await queryCollection(`receipts/${branchId}/receipts`, returnsQueryParams) as Receipt[];

    // Tính toán các trường thống kê cho từng khách hàng
    const enhancedData = filterResult.data.map((customer) => {
      const customerReceipts = receipts.filter((receipt) => receipt.customerId === customer.id);
      const totalSales = customerReceipts.reduce((sum, receipt) => sum + (receipt.paymentInfo?.total || 0), 0);

      const customerReturns = returns.filter((returnItem) => returnItem.customerId === customer.id);
      const totalReturns = customerReturns.reduce((sum, returnItem) => sum + (returnItem.paymentInfo?.total || 0), 0);

      const totalSalesExcludingReturns = totalSales - totalReturns;
      const currentDebt = customer.debt || 0;

      return {
        ...customer,
        totalSales,
        totalSalesExcludingReturns,
        currentDebt,
      };
    });
console.log(enhancedData.length);

    return { data: enhancedData, lastDoc: filterResult.lastDoc };
  }

  // Cập nhật thông tin mua hàng của khách hàng (bao gồm cả trả hàng)
  async updateCustomerPurchases(
    customerId: string,
    amount: number,
    isReturn: boolean,
    updatedBy: string,
    branchId: string
  ): Promise<void> {
    const customer = (await getCollection<Customer>(`customers/${branchId}/customers`)).find((c) => c.id === customerId);
    if (!customer) {
      throw new Error('Customer not found');
    }
    const adjustment = isReturn ? -amount : amount;
    const newTotalPurchases = (customer.totalPurchases || 0) + adjustment;
    const newDebt = (customer.debt || 0) + (isReturn ? amount : 0); // Debt increases with returns

    await setDocument(
      `customers/${branchId}/customers`,
      customerId,
      {
        totalPurchases: newTotalPurchases,
        debt: newDebt,
        updatedAt: new Date(),
        updatedBy,
      }
    );
  }

  // Hàm mới: Lấy lịch sử bán và trả hàng của khách hàng
  async getCustomerTransactionHistory(
    branchId: string,
    customerId: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<(Receipt | any)[]> {
    // Fetch all receipts within the date range (if provided), without customerId or status filters
    const queryParams: any[] = [];
    if (startDate) queryParams.push({ field: 'createdAt', operator: '>=', value: startDate });
    if (endDate) queryParams.push({ field: 'createdAt', operator: '<=', value: endDate });

    const allReceipts = await queryCollection(`receipts/${branchId}/receipts`, queryParams) as Receipt[];

    // Filter locally for the specific customer and status (PAID or RETURNED)
    const sales = allReceipts.filter(
      receipt => receipt.customerId === customerId && receipt.status === ReceiptStatus.PAID
    );
    
    const returns = allReceipts.filter(
      receipt => receipt.customerId === customerId && receipt.status === ReceiptStatus.RETURNED
    );

    // Combine and sort transactions by createdAt
    const transactions = [...sales, ...returns].sort((a, b) => {
      const dateA = this.getValidDate(a.createdAt);
      const dateB = this.getValidDate(b.createdAt);
      return dateA.getTime() - dateB.getTime();
    });
    

    return transactions;
  }

  // Hàm mới: Lấy nợ cần thu từ khách hàng (số dư nợ hiện tại)
  async getCustomerDebtDetails(branchId: string, customerId: string): Promise<{ totalDebt: number; transactions: Receipt[] } | AppError> {
    const customer = await getDocumentById<Customer>(`customers/${branchId}/customers`, customerId);
    if (!customer) {
      return {
        success: false,
        code: ErrorCode.CUSTOMER_NOT_FOUND,
      };
    }

    // Fetch all receipts for the branch without filters
    const allReceipts = await queryCollection(`receipts/${branchId}/receipts`, []) as Receipt[];

    // Filter locally for the specific customer and status (PAID or RETURNED)
    const sales = allReceipts.filter(
      receipt => receipt.customerId === customerId && receipt.status === ReceiptStatus.PAID
    );
    const returns = allReceipts.filter(
      receipt => receipt.customerId === customerId && receipt.status === ReceiptStatus.RETURNED
    );

    const transactions = [...sales, ...returns].sort((a, b) => {
      const dateA = this.getValidDate(a.createdAt);
      const dateB = this.getValidDate(b.createdAt);
      return dateA.getTime() - dateB.getTime();
    });
    
    return {
      totalDebt: customer.debt || 0,
      transactions,
    };
  }
}

export default new CustomerService();