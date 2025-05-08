import COLLECTIONS from '../collectionNames';
import { Customer, CustomerFilter, CustomerGroup, CustomerStatus, CustomerType } from '../types/customer';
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
      return value.toDate();
    } else if (typeof value === 'string' || typeof value === 'number') {
      return new Date(value);
    } else {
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
        status: customerData.status || CustomerStatus.ACTIVE,
      };

      await setDocument(`customers/${branchId}/customers`, customerId, newCustomer);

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
    limitPerPage: number = 20,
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

    const salesQueryParams = [
      { field: 'createdAt', operator: '>=', value: startDate },
      { field: 'createdAt', operator: '<=', value: endDate },
      { field: 'status', operator: '==', value: ReceiptStatus.PAID },
    ];
    const receipts = await queryCollection(`receipts/${branchId}/receipts`, salesQueryParams) as Receipt[];

    const returnsQueryParams = [
      { field: 'createdAt', operator: '>=', value: startDate },
      { field: 'createdAt', operator: '<=', value: endDate },
      { field: 'status', operator: '==', value: ReceiptStatus.RETURNED },
    ];
    const returns = await queryCollection(`receipts/${branchId}/receipts`, returnsQueryParams) as Receipt[];

    const enhancedData = result.data.map((customer) => {   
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

    return { data: enhancedData, lastDoc: result.lastDoc };
  }

  async getCustomerById(branchId: string, customerId: string): Promise<Customer | null> {
    try {
      const customer = await getDocumentById<Customer>(`customers/${branchId}/customers`, customerId);
      return customer;
    } catch (error) {
      console.error('Error getting customer by ID:', error);
      return null;
    }
  }

  async filterCustomers(
    branchId: string,
    filters: CustomerFilter,
    page: number = 1,
    limitPerPage: number = 20,
    lastDoc?: any
  ): Promise<{ data: Customer[]; lastDoc: any }> {
    const queryParams: { field: string; operator: any; value: any }[] = [];
  
    // Hàm parseDate để xử lý chuỗi ngày
    const parseDate = (dateStr?: string): Date | undefined => {
      if (!dateStr) return undefined;
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) {
        console.warn(`Invalid date format: ${dateStr}`);
        return undefined;
      }
      return date;
    };
  
    // Chỉ sử dụng các trường chính trong truy vấn Firestore
    if (filters.customerGroup) {
      queryParams.push({ field: 'customerGroup.id', operator: '==', value: filters.customerGroup.id });
    }
  
    const createdFrom = parseDate(filters.createdFromDate);
    if (createdFrom) {
      queryParams.push({ field: 'createdAt', operator: '>=', value: createdFrom });
    } else if (filters.timeFilter) {
      try {
        const { startDate } = calculateDateRange(filters.timeFilter);
        queryParams.push({ field: 'createdAt', operator: '>=', value: startDate });
      } catch (error) {
        console.error(`Invalid timeFilter: ${filters.timeFilter}`, error);
      }
    }
  
    const createdTo = parseDate(filters.createdToDate);
    if (createdTo) {
      queryParams.push({ field: 'createdAt', operator: '<=', value: createdTo });
    } else if (filters.timeFilter) {
      try {
        const { endDate } = calculateDateRange(filters.timeFilter);
        queryParams.push({ field: 'createdAt', operator: '<=', value: endDate });
      } catch (error) {
        console.error(`Invalid timeFilter: ${filters.timeFilter}`, error);
      }
    }
  
    if (filters.status) {
      queryParams.push({ field: 'status', operator: '==', value: filters.status });
    }
  
    // Thực hiện truy vấn Firestore với các trường đã chọn
    const result = await queryCollectionWithPagination<any>(
      `customers/${branchId}/customers`,
      queryParams,
      page,
      limitPerPage,
      lastDoc
    );
  
    // Lọc các trường còn lại trong bộ nhớ
    let filteredData = [...result.data];
  
    // Lọc createdBy
    if (filters.createdBy) {
      filteredData = filteredData.filter((customer) => customer.createdBy === filters.createdBy);
    }
  
    // Lọc customerType
    if (filters.customerType) {
      filteredData = filteredData.filter(
        (customer) => customer.customerSegment?.type === filters.customerType
      );
    }
  
    // Lọc gender
    if (filters.gender) {
      filteredData = filteredData.filter((customer) => customer.gender === filters.gender);
    }
  
    // Lọc dob
    const dobFrom = parseDate(filters.dobFromDate);
    if (dobFrom) {
      filteredData = filteredData.filter((customer) => new Date(customer.dob) >= dobFrom);
    } else if (filters.timeFilter && !filters.dobFromDate && !filters.dobToDate) {
      try {
        const { startDate } = calculateDateRange(filters.timeFilter);
        filteredData = filteredData.filter((customer) => new Date(customer.dob) >= startDate);
      } catch (error) {
        console.error(`Invalid timeFilter for dob: ${filters.timeFilter}`, error);
      }
    }
  
    const dobTo = parseDate(filters.dobToDate);
    if (dobTo) {
      filteredData = filteredData.filter((customer) => new Date(customer.dob) <= dobTo);
    } else if (filters.timeFilter && !filters.dobFromDate && !filters.dobToDate) {
      try {
        const { endDate } = calculateDateRange(filters.timeFilter);
        filteredData = filteredData.filter((customer) => new Date(customer.dob) <= endDate);
      } catch (error) {
        console.error(`Invalid timeFilter for dob: ${filters.timeFilter}`, error);
      }
    }
  
    // Lọc lastTransactionDate
    const lastTransactionFrom = parseDate(filters.lastTransactionFromDate);
    if (lastTransactionFrom) {
      filteredData = filteredData.filter(
        (customer) => new Date(customer.lastTransactionDate) >= lastTransactionFrom
      );
    } else if (filters.timeFilter && !filters.lastTransactionFromDate && !filters.lastTransactionToDate) {
      try {
        const { startDate } = calculateDateRange(filters.timeFilter);
        filteredData = filteredData.filter(
          (customer) => new Date(customer.lastTransactionDate) >= startDate
        );
      } catch (error) {
        console.error(`Invalid timeFilter for lastTransactionDate: ${filters.timeFilter}`, error);
      }
    }
  
    const lastTransactionTo = parseDate(filters.lastTransactionToDate);
    if (lastTransactionTo) {
      filteredData = filteredData.filter(
        (customer) => new Date(customer.lastTransactionDate) <= lastTransactionTo
      );
    } else if (filters.timeFilter && !filters.lastTransactionFromDate && !filters.lastTransactionToDate) {
      try {
        const { endDate } = calculateDateRange(filters.timeFilter);
        filteredData = filteredData.filter(
          (customer) => new Date(customer.lastTransactionDate) <= endDate
        );
      } catch (error) {
        console.error(`Invalid timeFilter for lastTransactionDate: ${filters.timeFilter}`, error);
      }
    }
  
    // Lọc transactionDate
    const transactionFrom = parseDate(filters.transactionFromDate);
    if (transactionFrom) {
      filteredData = filteredData.filter((customer) => new Date(customer.transactionDate) >= transactionFrom);
    } else if (filters.timeFilter && !filters.transactionFromDate && !filters.transactionToDate) {
      try {
        const { startDate } = calculateDateRange(filters.timeFilter);
        filteredData = filteredData.filter((customer) => new Date(customer.transactionDate) >= startDate);
      } catch (error) {
        console.error(`Invalid timeFilter for transactionDate: ${filters.timeFilter}`, error);
      }
    }
  
    const transactionTo = parseDate(filters.transactionToDate);
    if (transactionTo) {
      filteredData = filteredData.filter((customer) => new Date(customer.transactionDate) <= transactionTo);
    } else if (filters.timeFilter && !filters.transactionFromDate && !filters.transactionToDate) {
      try {
        const { endDate } = calculateDateRange(filters.timeFilter);
        filteredData = filteredData.filter((customer) => new Date(customer.transactionDate) <= endDate);
      } catch (error) {
        console.error(`Invalid timeFilter for transactionDate: ${filters.timeFilter}`, error);
      }
    }
  
    // Lọc totalPurchases
    if (filters.totalPurchasesFrom !== undefined) {
      filteredData = filteredData.filter((customer) => (customer.totalPurchases || 0) >= filters.totalPurchasesFrom!);
    }
    if (filters.totalPurchasesTo !== undefined) {
      filteredData = filteredData.filter((customer) => (customer.totalPurchases || 0) <= filters.totalPurchasesTo!);
    }
  
    // Lọc currentDebt
    if (filters.currentDebtFrom !== undefined) {
      filteredData = filteredData.filter((customer) => (customer.debt || 0) >= filters.currentDebtFrom!);
    }
    if (filters.currentDebtTo !== undefined) {
      filteredData = filteredData.filter((customer) => (customer.debt || 0) <= filters.currentDebtTo!);
    }
  
    // Lọc province và district
    if (filters.province) {
      filteredData = filteredData.filter((customer) => customer.address?.city === filters.province);
    }
    if (filters.district) {
      filteredData = filteredData.filter((customer) => customer.address?.district === filters.district);
    }
  
    return { data: filteredData, lastDoc: result.lastDoc };
  }

  // Lấy danh sách khách hàng đã lọc với các trường thống kê
  async getFilteredCustomersWithStats(
    branchId: string,
    filters: CustomerFilter,
    startDate: Date,
    endDate: Date,
    page: number = 1,
    limitPerPage: number = 20,
    lastDoc?: any
  ): Promise<{ data: (Customer & {
    totalSales: number;
    totalSalesExcludingReturns: number;
    currentDebt: number;
  })[]; lastDoc: any }> {
    const filterResult = await this.filterCustomers(branchId, filters, page, limitPerPage, lastDoc);

    const salesQueryParams = [
      { field: 'createdAt', operator: '>=', value: startDate },
      { field: 'createdAt', operator: '<=', value: endDate },
      { field: 'status', operator: '==', value: ReceiptStatus.PAID },
    ];
    const receipts = await queryCollection(`receipts/${branchId}/receipts`, salesQueryParams) as Receipt[];

    const returnsQueryParams = [
      { field: 'createdAt', operator: '>=', value: startDate },
      { field: 'createdAt', operator: '<=', value: endDate },
      { field: 'status', operator: '==', value: ReceiptStatus.RETURNED },
    ];
    const returns = await queryCollection(`receipts/${branchId}/receipts`, returnsQueryParams) as Receipt[];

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
    const newDebt = (customer.debt || 0) + (isReturn ? amount : 0);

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
    const queryParams: any[] = [];
    if (startDate) queryParams.push({ field: 'createdAt', operator: '>=', value: startDate });
    if (endDate) queryParams.push({ field: 'createdAt', operator: '<=', value: endDate });

    const allReceipts = await queryCollection(`receipts/${branchId}/receipts`, queryParams) as Receipt[];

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

    const allReceipts = await queryCollection(`receipts/${branchId}/receipts`, []) as Receipt[];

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

  private async generateGroupCode(branchId: string): Promise<string> {
    const groups = await getCollection<CustomerGroup>(`customers/${branchId}/customerGroups`);
    const count = groups.length + 1;
    return `GP${count.toString().padStart(6, '0')}`;
  }

  // Create a new customer group
  async createCustomerGroup(
    groupData: Omit<CustomerGroup, 'id' | 'createdAt' | 'updatedAt'>,
    localImagePath?: string
  ): Promise<{ success: true; groupId: string } | AppError> {
    try {
      if (!groupData.name) {
        return {
          success: false,
          code: ErrorCode.MISSING_REQUIRED_FIELD,
        };
      }

      const branchId = groupData.branchId;
      const branch = await getDocumentById<any>(COLLECTIONS.BRANCHES, branchId);
      if (!branch) {
        return {
          success: false,
          code: ErrorCode.BRANCH_NOT_EXIST,
        };
      }

      const groupId = await this.generateGroupCode(branchId);

      const now = new Date();
      const newGroup = {
        ...groupData,
        id: groupId,
        createdAt: now,
        updatedAt: now,
        createdBy: groupData.createdBy || '',
        updatedBy: groupData.updatedBy || groupData.createdBy || '',
      };

      await setDocument(`customers/${branchId}/customerGroups`, groupId, newGroup);

      return { success: true, groupId };
    } catch (error) {
      console.error('Error creating customer group:', error);
      return {
        success: false,
        code: ErrorCode.UNKNOWN_ERROR,
      };
    }
  }

  // Get customer group by ID
  async getCustomerGroup(branchId: string, groupId: string): Promise<CustomerGroup | AppError> {
    try {
      const group = await getDocumentById<CustomerGroup>(`customers/${branchId}/customerGroups`, groupId);
      if (!group) {
        return {
          success: false,
          code: ErrorCode.GROUP_NOT_FOUND,
        };
      }
      return group;
    } catch (error) {
      console.error('Error getting customer group:', error);
      return {
        success: false,
        code: ErrorCode.UNKNOWN_ERROR,
      };
    }
  }
  
  async getAllCustomerGroups(branchId: string): Promise<CustomerGroup[] | AppError> {
    try {
      const groups = await getCollection<CustomerGroup>(`customers/${branchId}/customerGroups`);
      return groups;
    } catch (error) {
      console.error('Error getting all customer groups:', error);
      return {
        success: false,
        code: ErrorCode.UNKNOWN_ERROR,
      };
    }
  }
  // Update customer group
  async updateCustomerGroup(
    branchId: string,
    groupId: string,
    updatedData: Partial<Omit<CustomerGroup, 'id' | 'createdAt' | 'branchId'>>,
    localImagePath?: string
  ): Promise<{ success: true } | AppError> {
    try {
      const group = await getDocumentById<CustomerGroup>(`customers/${branchId}/customerGroups`, groupId);
      if (!group) {
        return {
          success: false,
          code: ErrorCode.GROUP_NOT_FOUND,
        };
      }

      const now = new Date();
      const updatedGroup = {
        ...group,
        ...updatedData,
        updatedAt: now,
        updatedBy: updatedData.updatedBy || group.updatedBy,
      };

      await setDocument(`customers/${branchId}/customerGroups`, groupId, updatedGroup);

      return { success: true };
    } catch (error) {
      console.error('Error updating customer group:', error);
      return {
        success: false,
        code: ErrorCode.UNKNOWN_ERROR,
      };
    }
  }

  async updateCustomer(
    customerId: string,
    branchId: string,
    updatedData: Partial<Omit<Customer, 'id' | 'createdAt' | 'branchId'>>,
    updatedBy: string
  ): Promise<{ success: true } | AppError> {
    try {
      const customer = await getDocumentById<Customer>(`customers/${branchId}/customers`, customerId);
      if (!customer) {
        return { success: false, code: ErrorCode.CUSTOMER_NOT_FOUND };
      }

      await setDocument(`customers/${branchId}/customers`, customerId, {
        ...updatedData,
        updatedAt: new Date(),
        updatedBy,
      });

      return { success: true };
    } catch (error) {
      console.error('Error updating customer:', error);
      return { success: false, code: ErrorCode.UNKNOWN_ERROR };
    }
  }

  async updateCustomerStatus(
    customerId: string,
    branchId: string,
    status: CustomerStatus,
    updatedBy: string
  ): Promise<{ success: true } | AppError> {
    try {
      const customer = await getDocumentById<Customer>(`customers/${branchId}/customers`, customerId);
      if (!customer) {
        return { success: false, code: ErrorCode.CUSTOMER_NOT_FOUND };
      }

      if (!Object.values(CustomerStatus).includes(status)) {
        return { success: false, code: ErrorCode.INVALID_STATUS };
      }

      await setDocument(`customers/${branchId}/customers`, customerId, {
        status,
        updatedAt: new Date(),
        updatedBy,
      });

      return { success: true };
    } catch (error) {
      console.error('Error updating customer status:', error);
      return { success: false, code: ErrorCode.UNKNOWN_ERROR };
    }
  }
}

export default new CustomerService();