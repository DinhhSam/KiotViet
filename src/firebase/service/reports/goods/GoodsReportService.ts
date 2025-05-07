import { FirebaseFirestoreTypes, getDocs, query, where, Timestamp, collection } from '@react-native-firebase/firestore';
import { db } from 'firebase/config/firebase';
import { AnalysisFilters, BaseProductAnalysisReport, ConcernType, CustomerSalesAnalysisReport, DestroyAnalysisReport, InventoryValueAnalysisReport, ProductAnalysisReport, ProfitAnalysisReport, SalesAnalysisReport, StaffSalesAnalysisReport as EmployeeSalesAnalysisReport, StockMovementAnalysisReport, StockMovementDetailAnalysisReport } from './type';
import { Product } from 'firebase/types';
import { Receipt, ReceiptStatus } from 'firebase/types/receipt';
import { InventoryTransaction, InventoryTransactionStatus, InventoryTransactionType } from 'firebase/types/inventory-transactions.ts';

// Utility function to validate and convert dates
const getValidDate = (value: FirebaseFirestoreTypes.Timestamp | Date | string | undefined, docId: string): Date => {
  let createdAt: Date;
  if (value instanceof Timestamp) createdAt = value.toDate();
  else if (value instanceof Date) createdAt = value;
  else if (typeof value === 'string') createdAt = new Date(value);
  else createdAt = new Date();
  return isNaN(createdAt.getTime()) ? new Date() : createdAt;
};

// Utility function to calculate discount
const calculateDiscount = (totalPrice: number, discount?: { type: string; value: number }): number => {
  if (!discount) return 0;
  return discount.type === 'percent' ? (totalPrice * discount.value) / 100 : discount.value;
};

class ProductAnalysisService {
  private validateFilters(filters: AnalysisFilters): void {
    if (!filters.concern) throw new Error('Concern type is required');
    if (filters.concern !== ConcernType.INVENTORY_VALUE && (!filters.startDate || !filters.endDate)) {
      throw new Error('startDate and endDate are required for transaction-based concerns');
    }
    if (filters.startDate && filters.endDate && filters.startDate > filters.endDate) {
      throw new Error('startDate cannot be greater than endDate');
    }
  }

  private getQueryParams(filters: AnalysisFilters): { queryParams: { field: string; operator: any; value: any }[]; startDate: Date; endDate: Date } {
    const start = getValidDate(filters.startDate, 'start');
    const end = getValidDate(filters.endDate, 'end');

    const queryParams: { field: string; operator: string; value: any }[] = [
      { field: 'createdAt', operator: '>=', value: start },
      { field: 'createdAt', operator: '<=', value: end },
    ];

    if (filters.chanelId) queryParams.push({ field: 'chanelId', operator: '==', value: filters.chanelId });
    return { queryParams, startDate: start, endDate: end };
  }

  private async getProductsByFilters(filters: AnalysisFilters, branchId: string): Promise<Map<string, Product>> {
    const queryParams: { field: string; operator: any; value: any }[] = [];
    if (filters.productIds) queryParams.push({ field: 'id', operator: 'in', value: filters.productIds });
    const productsSnapshot = await getDocs(query(collection(db, `products/${branchId}/products`), ...queryParams.map(q => where(q.field, q.operator, q.value))));
    const products = productsSnapshot.docs.map(doc => doc.data() as Product);
    return new Map(products.map(product => [product.id || '', product]));
  }

  private async getEmployeesByIds(employeeIds: string[], branchId: string): Promise<Map<string, { id: string; name: string }>> {
    if (employeeIds.length === 0) return new Map();
    const employeeSnap = await getDocs(
      query(collection(db, `employees/${branchId}/employees`), where('id', 'in', employeeIds))
    );
    const employees = employeeSnap.docs.map(doc => ({ id: doc.id, name: doc.data().name || doc.id } as { id: string; name: string }));
    return new Map(employees.map(employee => [employee.id, employee]));
  }

  private async getCustomersByIds(customerIds: string[], branchId: string): Promise<Map<string, { id: string; name: string }>> {
    if (customerIds.length === 0) return new Map();
    const customerSnap = await getDocs(
      query(collection(db, `customers/${branchId}/customers`), where('id', 'in', customerIds))
    );
    const customers = customerSnap.docs.map(doc => ({ id: doc.id, name: doc.data().name || doc.id } as { id: string; name: string }));
    return new Map(customers.map(customer => [customer.id, customer]));
  }

  private async getReceiptsAndInventoryTransactions(
    filters: AnalysisFilters,
    productIds: string[],
    branchId: string
  ): Promise<{
    receipts: Receipt[];
    inventoryTransactions: InventoryTransaction[];
    employeeIds: string[];
    customerIds: string[];
  }> {
    const { queryParams } = this.getQueryParams(filters);
    const receipts: Receipt[] = [];
    const inventoryTransactions: InventoryTransaction[] = [];
    const employeeIds: string[] = [];
    const customerIds: string[] = [];

    const buildQuery = (path: string, params: { field: string; operator: any; value: any }[]) =>
      query(collection(db, path), ...params.map(q => where(q.field, q.operator, q.value)));

    // Lấy các hóa đơn PAID
    const receiptQueryParams = [
      ...queryParams,
      { field: 'status', operator: '==', value: ReceiptStatus.PAID },
    ];
    const receiptSnap = await getDocs(buildQuery(`receipts/${branchId}/receipts`, receiptQueryParams));
    for (const doc of receiptSnap.docs) {
      const receipt = doc.data() as Receipt;
      receipt.items = receipt.items.filter(item => productIds.includes(item.productId));
      if (receipt.items.length > 0) {
        receipt.id = doc.id;
        receipts.push(receipt);
        if (receipt.staffId && !employeeIds.includes(receipt.staffId)) employeeIds.push(receipt.staffId);
        if (receipt.customerId && !customerIds.includes(receipt.customerId)) customerIds.push(receipt.customerId);
      }
    }

    // Lấy các hóa đơn RETURNED
    const returnQueryParams = [
      ...queryParams,
      { field: 'status', operator: '==', value: ReceiptStatus.RETURNED },
    ];
    const returnSnap = await getDocs(buildQuery(`receipts/${branchId}/receipts`, returnQueryParams));
    for (const doc of returnSnap.docs) {
      const returnDoc = doc.data() as Receipt;
      returnDoc.items = returnDoc.items.filter(item => productIds.includes(item.productId));
      if (returnDoc.items.length > 0) {
        returnDoc.id = doc.id;
        receipts.push(returnDoc);
        if (returnDoc.staffId && !employeeIds.includes(returnDoc.staffId)) employeeIds.push(returnDoc.staffId);
        if (returnDoc.customerId && !customerIds.includes(returnDoc.customerId)) customerIds.push(returnDoc.customerId);
      }
    }

    // Lấy Inventory Transactions
    const inventorySnap = await getDocs(buildQuery(`inventoryTransactions/${branchId}/inventoryTransactions`, queryParams));
    for (const doc of inventorySnap.docs) {
      const inv = doc.data() as InventoryTransaction;
      if (inv.status !== InventoryTransactionStatus.COMPLETED) continue;
      if (!productIds.includes(inv.productId)) continue;
      inv.id = doc.id;
      inventoryTransactions.push(inv);
    }

    // Log để kiểm tra dữ liệu
    console.log('Fetched receipts:', receipts);
    console.log('Fetched inventoryTransactions:', inventoryTransactions);
    console.log('Collected employeeIds:', employeeIds);
    console.log('Collected customerIds:', customerIds);

    return {
      receipts,
      inventoryTransactions,
      employeeIds,
      customerIds,
    };
  }

  async getProductAnalysisReport(
    filters: AnalysisFilters,
    branchId: string
  ): Promise<{ data: ProductAnalysisReport[]; lastDoc: any }> {
    this.validateFilters(filters);
    const { queryParams } = this.getQueryParams(filters);
    const page = filters.page || 1;
    const limitPerPage = filters.limit || 50;
    const lastDoc = filters.lastDoc;

    const productsMap = await this.getProductsByFilters(filters, branchId);
    if (productsMap.size === 0) return { data: [], lastDoc: null };
    const productIds = filters.productIds || Array.from(productsMap.keys());

    let receipts: Receipt[] = [];
    let inventoryTransactions: InventoryTransaction[] = [];
    let employeeIds: string[] = [];
    let customerIds: string[] = [];

    if (filters.concern !== ConcernType.INVENTORY_VALUE) {
      const result = await this.getReceiptsAndInventoryTransactions(filters, productIds, branchId);
      receipts = result.receipts;
      inventoryTransactions = result.inventoryTransactions;
      employeeIds = result.employeeIds;
      customerIds = result.customerIds;
    }

    // Lấy thông tin chi tiết từ Firestore
    const employeeMap = await this.getEmployeesByIds(employeeIds, branchId);
    const customerMap = await this.getCustomersByIds(customerIds, branchId);

    const productReportMap = new Map<string, ProductAnalysisReport>();
    const productEmployeeMap = new Map<string, Map<string, ProductAnalysisReport>>(); // Thay StaffSales bằng EmployeeSales
    const productCustomerMap = new Map<string, Map<string, ProductAnalysisReport>>();

    // Khởi tạo báo cáo cho từng sản phẩm
    for (const productId of productIds) {
      const product = productsMap.get(productId);
      const inventory = product?.inventory || { current: 0, minStock: 0, maxStock: Infinity };
      if (!product) continue;

      const baseReport: BaseProductAnalysisReport = {
        productId,
        productName: product.name || 'Unknown',
        sellingPrice: product.sellingPrice || 0,
        costPrice: product.costPrice || 0,
      };

      switch (filters.concern) {
        case ConcernType.SALES:
          productReportMap.set(productId, {
            ...baseReport,
            quantitySold: 0,
            revenue: 0,
            returnQuantity: 0,
            returnValue: 0,
            returnPrice: 0,
            customerCount: 0,
            netRevenue: 0,
          } as SalesAnalysisReport);
          break;

        case ConcernType.PROFIT:
          productReportMap.set(productId, {
            ...baseReport,
            quantitySold: 0,
            revenue: 0,
            returnQuantity: 0,
            returnValue: 0,
            netRevenue: 0,
            costOfGoodsSold: 0,
            profit: 0,
            profitMargin: 0,
          } as ProfitAnalysisReport);
          break;

        case ConcernType.INVENTORY_VALUE:
          productReportMap.set(productId, {
            ...baseReport,
            currentStock: inventory.current,
            minStock: inventory.minStock,
            maxStock: inventory.maxStock,
            inventoryValueBySellingPrice: 0,
            inventoryValueByCostPrice: 0,
          } as InventoryValueAnalysisReport);
          break;

        case ConcernType.STOCK_MOVEMENT:
          productReportMap.set(productId, {
            ...baseReport,
            currentStock: inventory.current,
            openingStock: 0,
            openingValue: 0,
            closingStock: 0,
            closingValue: 0,
            importedQuantity: 0,
            importedValue: 0,
            importedSupplierQuantity: 0,
            importedCheckQuantity: 0,
            importedTransferQuantity: 0,
            importedReturnQuantity: 0,
            exportedQuantity: 0,
            exportedValue: 0,
            exportedSaleQuantity: 0,
            exportedDestroyQuantity: 0,
            exportedSupplierQuantity: 0,
          } as StockMovementAnalysisReport);
          break;

        case ConcernType.STOCK_MOVEMENT_DETAIL:
          productReportMap.set(productId, {
            ...baseReport,
            currentStock: inventory.current,
            openingStock: 0,
            openingValue: 0,
            closingStock: 0,
            closingValue: 0,
            importedQuantity: 0,
            importedValue: 0,
            importedSupplierQuantity: 0,
            importedCheckQuantity: 0,
            importedTransferQuantity: 0,
            importedReturnQuantity: 0,
            exportedQuantity: 0,
            exportedValue: 0,
            exportedSaleQuantity: 0,
            exportedDestroyQuantity: 0,
            exportedSupplierQuantity: 0,
            transactionId: '',
            transactionTime: new Date(),
          } as StockMovementDetailAnalysisReport);
          break;

        case ConcernType.DESTROY:
          productReportMap.set(productId, {
            ...baseReport,
            destroyQuantity: 0,
            destroyValue: 0,
          } as DestroyAnalysisReport);
          break;

        case ConcernType.STAFF_SALES: // Nay là EMPLOYEE_SALES
          productEmployeeMap.set(productId, new Map());
          break;

        case ConcernType.CUSTOMER_SALES:
          productCustomerMap.set(productId, new Map());
          break;

        default:
          throw new Error(`Unsupported ConcernType: ${filters.concern}`);
      }
    }

    // Process Receipts
    for (const receipt of receipts) {
      const isSale = receipt.status === ReceiptStatus.PAID;
      const isReturn = receipt.status === ReceiptStatus.RETURNED;
      if (!isSale && !isReturn) continue;

      const customerCount = receipt.customerId ? 1 : 0;

      for (const item of receipt.items) {
        console.log('qqqqq');

        const productData = productReportMap.get(item.productId);
        console.log('ccccc', filters.concern, productData);

        const product = productsMap.get(item.productId)!;
        const itemTotalPrice = item.totalPrice || (item.quantity * (product.sellingPrice || 0));
        const discountAmount = calculateDiscount(itemTotalPrice, item.discount);
        const adjustedPrice = itemTotalPrice - discountAmount;

        switch (filters.concern) {
          case ConcernType.SALES:
          case ConcernType.PROFIT:
            if (isSale) {
              (productData as SalesAnalysisReport | ProfitAnalysisReport).quantitySold += item.quantity;
              (productData as SalesAnalysisReport | ProfitAnalysisReport).revenue += adjustedPrice;
              if (filters.concern === ConcernType.SALES) {
                (productData as SalesAnalysisReport).customerCount += customerCount;
              }
            } else if (isReturn) {
              (productData as SalesAnalysisReport | ProfitAnalysisReport).returnQuantity += item.quantity;
              (productData as SalesAnalysisReport | ProfitAnalysisReport).returnValue += adjustedPrice;
            }
            break;

          case ConcernType.STOCK_MOVEMENT:
          case ConcernType.STOCK_MOVEMENT_DETAIL:
            if (isSale) {
              (productData as StockMovementAnalysisReport).exportedQuantity += item.quantity;
              (productData as StockMovementAnalysisReport).exportedValue += adjustedPrice;
              (productData as StockMovementAnalysisReport).exportedSaleQuantity += item.quantity;
            } else if (isReturn) {
              (productData as StockMovementAnalysisReport).importedQuantity += item.quantity;
              (productData as StockMovementAnalysisReport).importedValue += adjustedPrice;
              (productData as StockMovementAnalysisReport).importedReturnQuantity += item.quantity;
            }
            if (filters.concern === ConcernType.STOCK_MOVEMENT_DETAIL) {
              (productData as StockMovementDetailAnalysisReport).transactionId = receipt.id;
              (productData as StockMovementDetailAnalysisReport).transactionTime = getValidDate(receipt.createdAt?.toString(), receipt.id);
            }
            break;

          case ConcernType.STAFF_SALES: // Nay là EMPLOYEE_SALES
            if (isSale || isReturn) {
              
              const employeeMap = productEmployeeMap.get(item.productId)!;
              const employeeId = receipt.staffId || 'unknown';
              const employeeInfo = employeeMap.get(employeeId)?.productName || employeeMap.get('unknown')?.productName || employeeId;
              if (!employeeMap.has(employeeId)) {
                employeeMap.set(employeeId, {
                  ...productReportMap.get(item.productId) as BaseProductAnalysisReport,
                  staffName: employeeInfo, // Sử dụng staffName để giữ tính tương thích với type
                  quantitySold: 0,
                  revenue: 0,
                  returnQuantity: 0,
                  returnValue: 0,
                  customerCount: 0,
                  netRevenue: 0,
                } as EmployeeSalesAnalysisReport);
              }
              const employeeData = employeeMap.get(employeeId) as EmployeeSalesAnalysisReport;
              employeeData.productName = product.name;
              employeeData.productId = item.productId;
              employeeData.costPrice = product.costPrice || 0;
              employeeData.sellingPrice = product.sellingPrice || 0;
              if (isSale) {
                employeeData.quantitySold += item.quantity;
                employeeData.revenue += adjustedPrice;
                employeeData.customerCount += customerCount;
              } else if (isReturn) {
                employeeData.returnQuantity += item.quantity;
                employeeData.returnValue += adjustedPrice;
              }
              console.log('employeeData', employeeData);
              
            }
            break;

          case ConcernType.CUSTOMER_SALES:
            if (isSale || isReturn) {
              const customerMap = productCustomerMap.get(item.productId)!;
              const customerId = receipt.customerId || 'unknown';
              const customerInfo = customerMap.get(customerId)?.productName || customerMap.get('unknown')?.productName || customerId;
              if (!customerMap.has(customerId)) {
                customerMap.set(customerId, {
                  ...productReportMap.get(item.productId) as BaseProductAnalysisReport,
                  customerName: customerInfo,
                  quantitySold: 0,
                  revenue: 0,
                  returnQuantity: 0,
                  returnValue: 0,
                  netRevenue: 0,
                } as CustomerSalesAnalysisReport);
              }
              const customerData = customerMap.get(customerId) as CustomerSalesAnalysisReport;
              customerData.productName = product.name;
              customerData.productId = item.productId;
              customerData.costPrice = product.costPrice || 0;
              customerData.sellingPrice = product.sellingPrice || 0;
              if (isSale) {
                customerData.quantitySold += item.quantity;
                customerData.revenue += adjustedPrice;
              } else if (isReturn) {
                customerData.returnQuantity += item.quantity;
                customerData.returnValue += adjustedPrice;
              }
            }
            break;
        }

        // Handle Products
        if (product.itemDetails) {
          const totalComboValue = adjustedPrice / item.quantity;
          for (const detail of product.itemDetails) {
            const componentProduct = productsMap.get(detail.id) as Product | undefined;
            if (!componentProduct) continue;
            const componentQuantity = item.quantity * detail.quantity;
            const componentValue = totalComboValue * detail.quantity;
            let componentData = productReportMap.get(detail.id) as ProductAnalysisReport | undefined;

            if (!componentData) {
              componentData = {
                productId: detail.id,
                productName: componentProduct.name || 'Unknown',
                sellingPrice: componentProduct.sellingPrice || 0,
                costPrice: componentProduct.costPrice || 0,
              } as ProductAnalysisReport;
              switch (filters.concern) {
                case ConcernType.SALES:
                  componentData = { ...componentData, quantitySold: 0, revenue: 0, returnQuantity: 0, returnValue: 0, returnPrice: 0, customerCount: 0, netRevenue: 0 } as SalesAnalysisReport;
                  break;
                case ConcernType.PROFIT:
                  componentData = { ...componentData, quantitySold: 0, revenue: 0, returnQuantity: 0, returnValue: 0, netRevenue: 0, costOfGoodsSold: 0, profit: 0, profitMargin: 0 } as ProfitAnalysisReport;
                  break;
                case ConcernType.STOCK_MOVEMENT:
                case ConcernType.STOCK_MOVEMENT_DETAIL:
                  componentData = {
                    ...componentData,
                    currentStock: componentProduct.inventory?.current || 0,
                    openingStock: 0,
                    openingValue: 0,
                    closingStock: 0,
                    closingValue: 0,
                    importedQuantity: 0,
                    importedValue: 0,
                    importedSupplierQuantity: 0,
                    importedCheckQuantity: 0,
                    importedTransferQuantity: 0,
                    importedReturnQuantity: 0,
                    exportedQuantity: 0,
                    exportedValue: 0,
                    exportedSaleQuantity: 0,
                    exportedDestroyQuantity: 0,
                    exportedSupplierQuantity: 0,
                    ...(filters.concern === ConcernType.STOCK_MOVEMENT_DETAIL && { transactionId: '', transactionTime: new Date() }),
                  } as StockMovementAnalysisReport | StockMovementDetailAnalysisReport;
                  break;
              }
            }

            switch (filters.concern) {
              case ConcernType.SALES:
              case ConcernType.PROFIT:
                if (isSale) {
                  (componentData as SalesAnalysisReport | ProfitAnalysisReport).quantitySold += componentQuantity;
                  (componentData as SalesAnalysisReport | ProfitAnalysisReport).revenue += componentValue;
                  if (filters.concern === ConcernType.SALES) {
                    (componentData as SalesAnalysisReport).customerCount += customerCount;
                  }
                } else if (isReturn) {
                  (componentData as SalesAnalysisReport | ProfitAnalysisReport).returnQuantity += componentQuantity;
                  (componentData as SalesAnalysisReport | ProfitAnalysisReport).returnValue += componentValue;
                }
                break;

              case ConcernType.STOCK_MOVEMENT:
              case ConcernType.STOCK_MOVEMENT_DETAIL:
                if (isSale) {
                  (componentData as StockMovementAnalysisReport).exportedQuantity += componentQuantity;
                  (componentData as StockMovementAnalysisReport).exportedValue += componentValue;
                  (componentData as StockMovementAnalysisReport).exportedSaleQuantity += componentQuantity;
                } else if (isReturn) {
                  (componentData as StockMovementAnalysisReport).importedQuantity += componentQuantity;
                  (componentData as StockMovementAnalysisReport).importedValue += componentValue;
                  (componentData as StockMovementAnalysisReport).importedReturnQuantity += componentQuantity;
                }
                if (filters.concern === ConcernType.STOCK_MOVEMENT_DETAIL) {
                  (componentData as StockMovementDetailAnalysisReport).transactionId = receipt.id;
                  (componentData as StockMovementDetailAnalysisReport).transactionTime = getValidDate(receipt.createdAt?.toString(), receipt.id);
                }
                break;
            }
            productReportMap.set(detail.id, componentData);
          }
        }
      }
    }

    // Process Inventory Transactions
    for (const inv of inventoryTransactions) {
      const productData = productReportMap.get(inv.productId);
      if (!productData) continue;

      switch (filters.concern) {
        case ConcernType.STOCK_MOVEMENT:
        case ConcernType.STOCK_MOVEMENT_DETAIL:
          if (inv.type === InventoryTransactionType.IMPORT) {
            (productData as StockMovementAnalysisReport).importedQuantity += inv.quantity;
            (productData as StockMovementAnalysisReport).importedValue += inv.quantity * inv.unitCost;
          } else if (inv.type === InventoryTransactionType.CHECK) {
            (productData as StockMovementAnalysisReport).importedQuantity += inv.quantity;
            (productData as StockMovementAnalysisReport).importedValue += inv.quantity * inv.unitCost;
            (productData as StockMovementAnalysisReport).importedCheckQuantity += inv.quantity;
          } else if (inv.type === InventoryTransactionType.TRANSFER) {
            (productData as StockMovementAnalysisReport).importedQuantity += inv.quantity;
            (productData as StockMovementAnalysisReport).importedValue += inv.quantity * inv.unitCost;
            (productData as StockMovementAnalysisReport).importedTransferQuantity += inv.quantity;
          } else if (inv.type === InventoryTransactionType.DESTROY) {
            (productData as StockMovementAnalysisReport).exportedQuantity += inv.quantity;
            (productData as StockMovementAnalysisReport).exportedValue += inv.quantity * inv.unitCost;
            (productData as StockMovementAnalysisReport).exportedDestroyQuantity += inv.quantity;
          } else if (inv.type === InventoryTransactionType.EXPORT) {
            (productData as StockMovementAnalysisReport).exportedQuantity += inv.quantity;
            (productData as StockMovementAnalysisReport).exportedValue += inv.quantity * inv.unitCost;
          }
          if (filters.concern === ConcernType.STOCK_MOVEMENT_DETAIL) {
            (productData as StockMovementDetailAnalysisReport).transactionId = inv.id;
            (productData as StockMovementDetailAnalysisReport).transactionTime = getValidDate(inv.createdAt, inv.id);
          }
          break;

        case ConcernType.DESTROY:
          if (inv.type === InventoryTransactionType.DESTROY) {
            (productData as DestroyAnalysisReport).destroyQuantity += inv.quantity;
            (productData as DestroyAnalysisReport).destroyValue += inv.quantity * inv.unitCost;
          }
          break;
      }
    }

    // Calculate additional metrics
    productReportMap.forEach((productData, productId) => {
      const product = productsMap.get(productId)!;
      const calculations: Record<ConcernType, () => void> = {
        [ConcernType.SALES]: () => {
          const salesData = productData as SalesAnalysisReport;
          salesData.netRevenue = salesData.revenue - salesData.returnValue;
          salesData.returnPrice = salesData.returnQuantity > 0 ? salesData.returnValue / salesData.returnQuantity : 0;
        },
        [ConcernType.PROFIT]: () => {
          const data = productData as ProfitAnalysisReport;
          const netQuantitySold = data.quantitySold - data.returnQuantity;
          data.revenue = netQuantitySold * data.sellingPrice;
          data.returnValue = data.returnQuantity * data.sellingPrice;
          data.netRevenue = data.revenue;
          data.costOfGoodsSold = netQuantitySold * data.costPrice;
          data.profit = data.netRevenue - data.costOfGoodsSold;
          data.profitMargin = data.netRevenue ? (data.profit / data.netRevenue) * 100 : 0;
        },
        [ConcernType.INVENTORY_VALUE]: () => {
          const invData = productData as InventoryValueAnalysisReport;
          invData.inventoryValueBySellingPrice = invData.currentStock * invData.sellingPrice;
          invData.inventoryValueByCostPrice = invData.currentStock * invData.costPrice;
        },
        [ConcernType.STOCK_MOVEMENT]: () => {
          const stockData = productData as StockMovementAnalysisReport;
          const initialStock = stockData.currentStock - (stockData.importedQuantity || 0) + (stockData.exportedQuantity || 0);
          stockData.openingStock = initialStock;
          stockData.openingValue = initialStock * stockData.costPrice;
          stockData.closingStock = stockData.currentStock;
          stockData.closingValue = stockData.currentStock * stockData.costPrice;
        },
        [ConcernType.STOCK_MOVEMENT_DETAIL]: () => {
          const stockData = productData as StockMovementAnalysisReport;
          const initialStock = stockData.currentStock - (stockData.importedQuantity || 0) + (stockData.exportedQuantity || 0);
          stockData.openingStock = initialStock;
          stockData.openingValue = initialStock * stockData.costPrice;
          stockData.closingStock = stockData.currentStock;
          stockData.closingValue = stockData.currentStock * stockData.costPrice;
        },
        DESTROY: () => {},
        STAFF_SALES: () => {},
        CUSTOMER_SALES: () => {},
        SUPPLIER_IMPORTS: () => {},
      };

      calculations[filters.concern]?.();
    });

    // Calculate net metrics for grouped reports
    productEmployeeMap.forEach((employeeMap) => {
      employeeMap.forEach((report) => {
        const employeeData = report as EmployeeSalesAnalysisReport;
        employeeData.netRevenue = employeeData.revenue - employeeData.returnValue;
      });
    });

    productCustomerMap.forEach((customerMap) => {
      customerMap.forEach((report) => {
        const customerData = report as CustomerSalesAnalysisReport;
        customerData.netRevenue = customerData.revenue - customerData.returnValue;
      });
    });

    // Prepare final data
    let data: ProductAnalysisReport[] = [];
    switch (filters.concern) {
      case ConcernType.STAFF_SALES: // Nay là EMPLOYEE_SALES
        productEmployeeMap.forEach((employeeMap) => employeeMap.forEach((report) => data.push(report)));
        break;
      case ConcernType.CUSTOMER_SALES:
        productCustomerMap.forEach((customerMap) => customerMap.forEach((report) => data.push(report)));
        break;
      default:
        data = Array.from(productReportMap.values());
    }
    

    const startIndex = (page - 1) * limitPerPage;
    const paginatedData = data.slice(startIndex, startIndex + limitPerPage);
    const newLastDoc = data.length > startIndex + limitPerPage ? data[startIndex + limitPerPage - 1] : null;

    return { data: paginatedData, lastDoc: newLastDoc };
  }
}

export default new ProductAnalysisService();