import COLLECTIONS from '../collectionNames';
import { Customer, CustomerFilter, CustomerType } from '../types/customer';
import { getCollection, getDocumentById, queryCollectionWithPagination, setDocument } from './firestoreService';
import { calculateDateRange } from '../utils/DateUtils';
import { uploadFileToCloudinary } from './cloudinary/upload';
import { AppError } from 'firebase/exceptions/customException';
import { ErrorCode } from 'firebase/exceptions/errorCode';

class CustomerService {
   private async generateCustomerCode(): Promise<string> {
      const employees = await getCollection<Customer>(COLLECTIONS.CUSTOMERS);
      const count = employees.length + 1;
      return `KH${count.toString().padStart(6, '0')}`;
    }

  // Thêm khách hàng mới
  async createCustomer(
    customerData: Customer,
    createdBy: string,
    localPath?: string
  ): Promise<{ success: true; customerId: string } | AppError> { 
    try {
      if (!customerData.fullName) {
        return {
          success: false,
          code: ErrorCode.MISSING_REQUIRED_FIELD,
        };
      }

      // Kiểm tra branch có tồn tại không
      const branch = await getDocumentById<any>(COLLECTIONS.BRANCHES, customerData.branchId);
      if (!branch) {
        return {
          success: false,
          code: ErrorCode.BRANCH_NOT_EXIST, 
        };
      }
  
      const customerId = customerData.id || await this.generateCustomerCode()
  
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
      const newCustomer: Customer = {
        fullName: customerData.fullName!,
        cardId: customerData.cardId || '',
        taxCode: customerData.taxCode || '',
        customerSegment: {
          type: customerData.customerSegment?.type || CustomerType.PERSONAL,
          companyName: customerData.customerSegment?.companyName || '',
        },
        branchId: customerData.branchId || '',
        avatar: avatarUrl,
        phone: customerData.phone || [],
        email: customerData.email || '',
        facebook: customerData.facebook || '',
        address: customerData.address , 
        noted: customerData.noted || '',
        dob: customerData.dob,
        customerGroup: customerData.customerGroup || '',
        gender: customerData.gender, 
        createdAt: now,
        updatedAt: now,
        createdBy,
        updatedBy: createdBy,
        totalPurchases: 0,
      };
  
      await setDocument(COLLECTIONS.CUSTOMERS, customerId, newCustomer);
      console.log(`Customer created with ID: ${customerId}`);
  
      return { success: true, customerId };   // <-- Trả về success: true
    } catch (error) {
      console.error('Error creating customer:', error);
      return {
        success: false,
        code: ErrorCode.UNKNOWN_ERROR,
      };
    }
  }
  

  // Lấy danh sách khách hàng (có phân trang)
  async getCustomers(
    page: number = 1,
    limitPerPage: number = 10,
    lastDoc?: any
  ): Promise<{ data: Customer[]; lastDoc: any }> {
    console.log(`Fetching customers (page: ${page}, limit: ${limitPerPage})...`);
    const queryParams: { field: string; operator: any; value: any }[] = [];
    const result = await queryCollectionWithPagination<Customer>(
      COLLECTIONS.CUSTOMERS,
      queryParams,
      page,
      limitPerPage,
      lastDoc
    );
    return result;
  }

  // Bộ lọc khách hàng (có phân trang)
  async filterCustomers(
    filters: CustomerFilter,
    page: number = 1,
    limitPerPage: number = 10,
    lastDoc?: any
  ): Promise<{ data: Customer[]; lastDoc: any }> {
    const queryParams: { field: string; operator: any; value: any }[] = [];

    // Nếu có timeFilter, tính toán khoảng thời gian cho các trường ngày tháng
    let createdDateRange: any
    let dobDateRange: any
    let lastTransactionDateRange: any
    let transactionDateRange: any

    if (filters.timeFilter) {
      const { startDate, endDate } = calculateDateRange(filters.timeFilter);

      // Áp dụng timeFilter cho createdAt nếu không có createdFromDate/createdToDate
      if (!filters.createdFromDate && !filters.createdToDate) {
        createdDateRange = { startDate, endDate };
      }

      // Áp dụng timeFilter cho dob nếu không có dobFromDate/dobToDate
      if (!filters.dobFromDate && !filters.dobToDate) {
        dobDateRange = { startDate, endDate };
      }

      // Áp dụng timeFilter cho lastTransactionDate nếu không có lastTransactionFromDate/lastTransactionToDate
      if (!filters.lastTransactionFromDate && !filters.lastTransactionToDate) {
        lastTransactionDateRange = { startDate, endDate };
      }

      // Áp dụng timeFilter cho transactionDate nếu không có transactionFromDate/transactionToDate
      if (!filters.transactionFromDate && !filters.transactionToDate) {
        transactionDateRange = { startDate, endDate };
      }
    }

    // Lọc theo nhóm khách hàng
    if (filters.customerGroup) {
      queryParams.push({ field: 'customerGroup', operator: '==', value: filters.customerGroup });
    }

    // Lọc theo ngày tạo
    if (filters.createdFromDate) {
      queryParams.push({ field: 'createdAt', operator: '>=', value: new Date(filters.createdFromDate) });
    } else if (createdDateRange) {
      queryParams.push({ field: 'createdAt', operator: '>=', value: createdDateRange.startDate });
    }
    if (filters.createdToDate) {
      queryParams.push({ field: 'createdAt', operator: '<=', value: new Date(filters.createdToDate) });
    } else if (createdDateRange) {
      queryParams.push({ field: 'createdAt', operator: '<=', value: createdDateRange.endDate });
    }

    // Lọc theo người tạo
    if (filters.createdBy) {
      queryParams.push({ field: 'createdBy', operator: '==', value: filters.createdBy });
    }

    // Lọc theo loại khách hàng
    if (filters.customerType) {
      queryParams.push({ field: 'customerSegment.type', operator: '==', value: filters.customerType });
    }

    // Lọc theo giới tính
    if (filters.gender) {
      queryParams.push({ field: 'gender', operator: '==', value: filters.gender });
    }

    // Lọc theo sinh nhật
    if (filters.dobFromDate) {
      queryParams.push({ field: 'dob', operator: '>=', value: new Date(filters.dobFromDate) });
    } else if (dobDateRange) {
      queryParams.push({ field: 'dob', operator: '>=', value: dobDateRange.startDate });
    }
    if (filters.dobToDate) {
      queryParams.push({ field: 'dob', operator: '<=', value: new Date(filters.dobToDate) });
    } else if (dobDateRange) {
      queryParams.push({ field: 'dob', operator: '<=', value: dobDateRange.endDate });
    }

    // Lọc theo ngày giao dịch cuối (nếu có trường lastTransactionDate)
    if (filters.lastTransactionFromDate) {
      queryParams.push({ field: 'lastTransactionDate', operator: '>=', value: new Date(filters.lastTransactionFromDate) });
    } else if (lastTransactionDateRange) {
      queryParams.push({ field: 'lastTransactionDate', operator: '>=', value: lastTransactionDateRange.startDate });
    }
    if (filters.lastTransactionToDate) {
      queryParams.push({ field: 'lastTransactionDate', operator: '<=', value: new Date(filters.lastTransactionToDate) });
    } else if (lastTransactionDateRange) {
      queryParams.push({ field: 'lastTransactionDate', operator: '<=', value: lastTransactionDateRange.endDate });
    }

    // Lọc theo thời gian giao dịch (nếu có trường transactionDate)
    if (filters.transactionFromDate) {
      queryParams.push({ field: 'transactionDate', operator: '>=', value: new Date(filters.transactionFromDate) });
    } else if (transactionDateRange) {
      queryParams.push({ field: 'transactionDate', operator: '>=', value: transactionDateRange.startDate });
    }
    if (filters.transactionToDate) {
      queryParams.push({ field: 'transactionDate', operator: '<=', value: new Date(filters.transactionToDate) });
    } else if (transactionDateRange) {
      queryParams.push({ field: 'transactionDate', operator: '<=', value: transactionDateRange.endDate });
    }

    // Lọc theo trạng thái
    if (filters.status !== undefined) {
      queryParams.push({ field: 'status', operator: '==', value: filters.status });
    }

    // Lọc trên Firestore trước
    const result = await queryCollectionWithPagination<Customer>(
      COLLECTIONS.CUSTOMERS,
      queryParams,
      page,
      limitPerPage,
      lastDoc
    );

    // Lọc phía client cho các trường không thể truy vấn trực tiếp trên Firestore
    let filteredData = result.data;

    // Lọc theo tổng bán
    if (filters.totalPurchasesFrom !== undefined) {
      filteredData = filteredData.filter(customer => (customer.totalPurchases || 0) >= filters.totalPurchasesFrom!);
    }
    if (filters.totalPurchasesTo !== undefined) {
      filteredData = filteredData.filter(customer => (customer.totalPurchases || 0) <= filters.totalPurchasesTo!);
    }

    // Lọc theo khu vực giao hàng (tỉnh, quận)
    if (filters.province) {
      filteredData = filteredData.filter(customer => customer.address?.city === filters.province);
    }
    if (filters.district) {
      filteredData = filteredData.filter(customer => customer.address?.district === filters.district);
    }

    return { data: filteredData, lastDoc: result.lastDoc };
  }

  // Cập nhật thông tin mua hàng của khách hàng
  async updateCustomerPurchases(customerId: string, purchaseAmount: number, updatedBy: string): Promise<void> {
    const customers = await getCollection<Customer>(COLLECTIONS.CUSTOMERS);
    const customer = customers.find((c) => c.id === customerId);
    if (!customer) {
      throw new Error('Customer not found');
    }
    const newTotalPurchases = (customer.totalPurchases || 0) + purchaseAmount;
    await setDocument(COLLECTIONS.CUSTOMERS, customerId, {
      totalPurchases: newTotalPurchases,
      updatedAt: new Date(),
      updatedBy,
    });
  }
}

export default new CustomerService;