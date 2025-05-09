import {
  FirebaseFirestoreTypes,
  getDocs,
  query,
  where,
  Timestamp,
  collection,
} from '@react-native-firebase/firestore';
import { db } from 'firebase/config/firebase';
import {
  AnalysisFilters,
  BaseProductAnalysisReport,
  ConcernType,
  CustomerSalesAnalysisReport,
  DestroyAnalysisReport,
  InventoryValueAnalysisReport,
  ProductAnalysisReport,
  ProfitAnalysisReport,
  SalesAnalysisReport,
  StaffSalesAnalysisReport as EmployeeSalesAnalysisReport,
  StockMovementAnalysisReport,
  StockMovementDetailAnalysisReport,
  SupplierImportsAnalysisReport,
} from './type';
import { Product } from 'firebase/types';
import { Receipt, ReceiptStatus, ReturnReceipt } from 'firebase/types/receipt';
import {
  InventoryTransaction,
  InventoryTransactionStatus,
  InventoryTransactionType,
} from 'firebase/types/inventory-transactions.ts/index';
import { ImportOrder, ImportOrderStatus } from 'firebase/types/import-order';

// Utility function to validate and convert dates/*  */
const getValidDate = (
  value: FirebaseFirestoreTypes.Timestamp | Date | string | undefined,
  docId: string
): Date => {
  let createdAt: Date;
  if (value instanceof Timestamp) createdAt = value.toDate();
  else if (value instanceof Date) createdAt = value;
  else if (typeof value === 'string') createdAt = new Date(value);
  else createdAt = new Date();
  return isNaN(createdAt.getTime()) ? new Date() : createdAt;
};

// Utility function to calculate discount
const calculateDiscount = (
  totalPrice: number,
  discount?: { type: string; value: number }
): number => {
  if (!discount) return 0;
  return discount.type === 'percent' ? (totalPrice * discount.value) / 100 : discount.value;
};

class ProductAnalysisService {
  private validateFilters(filters: AnalysisFilters): void {
    if (!filters.concern) throw new Error('Concern type is required');
    if (
      filters.concern !== ConcernType.INVENTORY_VALUE &&
      (!filters.startDate || !filters.endDate)
    ) {
      throw new Error('startDate and endDate are required for transaction-based concerns');
    }
    if (filters.startDate && filters.endDate && filters.startDate > filters.endDate) {
      throw new Error('startDate cannot be greater than endDate');
    }
  }

  private getQueryParams(filters: AnalysisFilters): {
    queryParams: { field: string; operator: any; value: any }[];
    startDate: Date;
    endDate: Date;
  } {
    const start = getValidDate(filters.startDate, 'start');
    const end = getValidDate(filters.endDate, 'end');

    const queryParams: { field: string; operator: string; value: any }[] = [
      { field: 'createdAt', operator: '>=', value: start },
      { field: 'createdAt', operator: '<=', value: end },
    ];

    if (filters.chanelId)
      queryParams.push({ field: 'chanelId', operator: '==', value: filters.chanelId });
    return { queryParams, startDate: start, endDate: end };
  }

  private async getProductsByFilters(
    filters: AnalysisFilters,
    branchId: string
  ): Promise<Map<string, Product>> {
    const queryParams: { field: string; operator: any; value: any }[] = [];
    if (filters.productIds)
      queryParams.push({ field: 'id', operator: 'in', value: filters.productIds });
    const productsSnapshot = await getDocs(
      query(
        collection(db, `products/${branchId}/products`),
        ...queryParams.map((q) => where(q.field, q.operator, q.value))
      )
    );
    const products = productsSnapshot.docs.map((doc) => doc.data() as Product);
    return new Map(products.map((product) => [product.id || '', product]));
  }

  private async getEmployeesByIds(
    employeeIds: string[],
    branchId: string
  ): Promise<Map<string, { id: string; name: string }>> {
    if (employeeIds.length === 0) return new Map();
    const employeeSnap = await getDocs(
      query(collection(db, `employees/${branchId}/employees`), where('id', 'in', employeeIds))
    );
    const employees = employeeSnap.docs.map(
      (doc) => ({ id: doc.id, name: doc.data().name || doc.id }) as { id: string; name: string }
    );
    return new Map(employees.map((employee) => [employee.id, employee]));
  }

  private async getCustomersByIds(
    customerIds: string[],
    branchId: string
  ): Promise<Map<string, { id: string; name: string }>> {
    if (customerIds.length === 0) return new Map();
    const customerSnap = await getDocs(
      query(collection(db, `customers/${branchId}/customers`), where('id', 'in', customerIds))
    );
    const customers = customerSnap.docs.map(
      (doc) => ({ id: doc.id, name: doc.data().name || doc.id }) as { id: string; name: string }
    );
    return new Map(customers.map((customer) => [customer.id, customer]));
  }

  private async getReceiptsAndInventoryTransactions(
    filters: AnalysisFilters,
    productIds: string[],
    branchId: string
  ): Promise<{
    receipts: Receipt[];
    returns: ReturnReceipt[];
    importOrders: ImportOrder[];
    inventoryTransactions: InventoryTransaction[];
    employeeIds: string[];
    customerIds: string[];
  }> {
    const { queryParams } = this.getQueryParams(filters);
    const receipts: Receipt[] = [];
    const returns: ReturnReceipt[] = [];
    const inventoryTransactions: InventoryTransaction[] = [];
    const employeeIds: string[] = [];
    const customerIds: string[] = [];
    const importOrders: ImportOrder[] = []; 

    const buildQuery = (path: string, params: { field: string; operator: any; value: any }[]) =>
      query(collection(db, path), ...params.map((q) => where(q.field, q.operator, q.value)));

    // Lấy các hóa đơn PAID
    const receiptQueryParams = [
      ...queryParams,
      { field: 'status', operator: '==', value: ReceiptStatus.PAID },
    ];
    const receiptSnap = await getDocs(
      buildQuery(`receipts/${branchId}/receipts`, receiptQueryParams)
    );
    for (const doc of receiptSnap.docs) {
      const receipt = doc.data() as Receipt;
      receipt.items = receipt.items.filter((item) => productIds.includes(item.productId));
      if (receipt.items.length > 0) {
        receipt.id = doc.id;
        receipts.push(receipt);
        if (receipt.staffId && !employeeIds.includes(receipt.staffId))
          employeeIds.push(receipt.staffId);
        if (receipt.customerId && !customerIds.includes(receipt.customerId))
          customerIds.push(receipt.customerId);
      }
    }

    // Lấy các hóa đơn RETURNED
    const returnQueryParams = [
      ...queryParams,
      { field: 'status', operator: '==', value: ReceiptStatus.RETURNED },
    ];
    const returnSnap = await getDocs(buildQuery(`receipts/${branchId}/returns`, returnQueryParams));
    for (const doc of returnSnap.docs) {
      const returnDoc = doc.data() as ReturnReceipt;
      returnDoc.items = returnDoc.items.filter((item) => productIds.includes(item.productId));
      if (returnDoc.items.length > 0) {
        returnDoc.id = doc.id;
        returns.push(returnDoc);
        if (returnDoc.staffId && !employeeIds.includes(returnDoc.staffId))
          employeeIds.push(returnDoc.staffId);
        if (returnDoc.customerId && !customerIds.includes(returnDoc.customerId))
          customerIds.push(returnDoc.customerId);
      }
    }

    // Lấy Inventory Transactions
    const inventorySnap = await getDocs(
      buildQuery(`inventoryTransactions/${branchId}/inventoryTransactions`, queryParams)
    );
    for (const doc of inventorySnap.docs) {
      const inv = doc.data() as InventoryTransaction;
      if (inv.status !== InventoryTransactionStatus.COMPLETED) continue;
      if (!productIds.includes(inv.productId)) continue;
      inv.id = doc.id;
      inventoryTransactions.push(inv);
    }

    // Lấy Import Orders từ supply/${branchId}/import
    const importSnap = await getDocs(
      buildQuery(`supply/${branchId}/imports`, queryParams)
    );
    for (const doc of importSnap.docs) { // Sử dụng importSnap.docs thay vì inventorySnap.docs
      const importOrder = doc.data() as ImportOrder;
      importOrder.id = doc.id;
      importOrder.createdAt = importOrder.createdAt
      importOrders.push(importOrder);
    }

    return {
      receipts,
      returns,
      importOrders,
      inventoryTransactions,
      employeeIds,
      customerIds,
    };
  }

  private processSalesReport(
    productsMap: Map<string, Product>,
    receipts: Receipt[],
    returns: ReturnReceipt[],
    customerCountForProduct: Map<string, Set<string>>
  ): Map<string, SalesAnalysisReport> {
    const productReportMap = new Map<string, SalesAnalysisReport>();
    for (const productId of productsMap.keys()) {
      const product = productsMap.get(productId)!;
      productReportMap.set(productId, {
        productId,
        productName: product.name || 'Unknown',
        sellingPrice: product.sellingPrice || 0,
        costPrice: product.costPrice || 0,
        quantitySold: 0,
        revenue: 0,
        returnQuantity: 0,
        returnValue: 0,
        returnPrice: 0,
        customerCount: 0,
        netRevenue: 0,
      });
      customerCountForProduct.set(productId, new Set<string>());
    }
  
    // Xử lý dữ liệu bán hàng từ receipts
    for (const receipt of receipts) {
      const customerId = receipt.customerId || 'unknown';
  
      for (const item of receipt.items) {
        const productData = productReportMap.get(item.productId);
        if (!productData) continue;
  
        const product = productsMap.get(item.productId)!;
        const itemTotalPrice = item.totalPrice || item.quantity * (product.sellingPrice || 0);
        const discountAmount = calculateDiscount(itemTotalPrice, item.discount);
        const adjustedPrice = itemTotalPrice - discountAmount;
  
        productData.quantitySold += item.quantity || 0;
        productData.revenue += adjustedPrice || 0;
        customerCountForProduct.get(item.productId)?.add(customerId);
  
        // Xử lý sản phẩm thành phần (combo) cho bán hàng
        if (product.itemDetails) {
          const totalComboValue = adjustedPrice / item.quantity;
          for (const detail of product.itemDetails) {
            const componentProduct = productsMap.get(detail.id);
            if (!componentProduct) continue;
            const componentQuantity = item.quantity * detail.quantity;
            const componentValue = totalComboValue * detail.quantity;
            let componentData = productReportMap.get(detail.id) as SalesAnalysisReport | undefined;
  
            if (!componentData) {
              componentData = {
                productId: detail.id,
                productName: componentProduct.name || 'Unknown',
                sellingPrice: productData.sellingPrice || 0,
                costPrice: componentProduct.costPrice || 0,
                quantitySold: 0,
                revenue: 0,
                returnQuantity: 0,
                returnValue: 0,
                returnPrice: 0,
                customerCount: 0,
                netRevenue: 0,
              };
              productReportMap.set(detail.id, componentData);
              customerCountForProduct.set(detail.id, new Set<string>());
            }
  
            componentData.quantitySold += componentQuantity;
            // componentData.revenue += componentValue;
            customerCountForProduct.get(detail.id)?.add(customerId);
          }
        }
      }
    }
  
    // Xử lý dữ liệu trả hàng từ returns
    for (const returnReceipt of returns) {      
      const customerId = returnReceipt.customerId || 'unknown';
  
      for (const item of returnReceipt.items) {
        const productData = productReportMap.get(item.productId);
        if (!productData) continue;
  
        const product = productsMap.get(item.productId)!;
        const itemTotalPrice = item.totalPrice || item.quantity * (product.sellingPrice || 0);
        const discountAmount = calculateDiscount(itemTotalPrice, item.discount);
        const adjustedPrice = itemTotalPrice - discountAmount;
  
        productData.returnQuantity += item.quantity || 0;
        productData.returnValue += adjustedPrice || 0;
  
        // Xử lý sản phẩm thành phần (combo) cho trả hàng
        if (product.itemDetails) {
          const totalComboValue = adjustedPrice / item.quantity;
          
          for (const detail of product.itemDetails) {
            const componentProduct = productsMap.get(detail.id);
            if (!componentProduct) continue;
            const componentQuantity = item.quantity * detail.quantity;
            let componentData = productReportMap.get(detail.id) as SalesAnalysisReport | undefined;
  
            if (!componentData) {
              componentData = {
                productId: detail.id,
                productName: componentProduct.name || 'Unknown',
                sellingPrice: productData.sellingPrice || 0,
                costPrice: componentProduct.costPrice || 0,
                quantitySold: 0,
                revenue: 0,
                returnQuantity: 0,
                returnValue: 0,
                returnPrice: 0,
                customerCount: 0,
                netRevenue: 0,
              };
              productReportMap.set(detail.id, componentData);
              customerCountForProduct.set(detail.id, new Set<string>());
            }
            componentData.returnQuantity += componentQuantity;
          }
        }
      }
    }
  
    // Tính toán các giá trị tổng hợp
    productReportMap.forEach((data) => {
      data.netRevenue = data.revenue - data.returnValue;
      data.returnPrice = data.returnQuantity > 0 ? data.returnValue / data.returnQuantity : 0;
      data.customerCount = customerCountForProduct.get(data.productId)?.size || 0;
    });
  
    return productReportMap;
  }

  private processProfitReport(
    productsMap: Map<string, Product>,
    receipts: Receipt[],
    returns: ReturnReceipt[]
  ): Map<string, ProfitAnalysisReport> {
    const productReportMap = new Map<string, ProfitAnalysisReport>();
    for (const productId of productsMap.keys()) {      
      const product = productsMap.get(productId)!;
      productReportMap.set(productId, {
        productId,
        productName: product.name || 'Unknown',
        sellingPrice: product.sellingPrice || 0,
        costPrice: product.costPrice || 0,
        quantitySold: 0,
        revenue: 0,
        returnQuantity: 0,
        returnValue: 0,
        netRevenue: 0,
        costOfGoodsSold: 0,
        profit: 0,
        profitMargin: 0,
      });
    }
    // Xử lý dữ liệu bán hàng từ receipts
    for (const receipt of receipts) {
      for (const item of receipt.items) {
        
        const productData = productReportMap.get(item.productId);
        
        if (!productData) continue;
  
        const product = productsMap.get(item.productId)!;
        const itemTotalPrice = item.totalPrice || item.quantity * (product.sellingPrice || 0);
        const discountAmount = calculateDiscount(itemTotalPrice, item.discount);
        const adjustedPrice = itemTotalPrice - discountAmount;
  
        productData.quantitySold += item.quantity || 0;
        productData.revenue += adjustedPrice || 0;
  
        // Xử lý sản phẩm thành phần (combo) cho bán hàng - chỉ lấy số lượng
        if (product.itemDetails) {
          for (const detail of product.itemDetails) {
            const componentProduct = productsMap.get(detail.id);
            if (!componentProduct) continue;
            const componentQuantity = item.quantity * detail.quantity;
            let componentData = productReportMap.get(detail.id) as ProfitAnalysisReport | undefined;
  
            if (!componentData) {
              componentData = {
                productId: detail.id,
                productName: componentProduct.name || 'Unknown',
                sellingPrice: productData.sellingPrice || 0,
                costPrice: productData.costPrice || 0,
                quantitySold: 0,
                revenue: 0,
                returnQuantity: 0,
                returnValue: 0,
                netRevenue: 0,
                costOfGoodsSold: 0,
                profit: 0,
                profitMargin: 0,
              };
              productReportMap.set(detail.id, componentData);
            }
  
            componentData.quantitySold += componentQuantity;
          }
        }        
      }
    }
  
    // Xử lý dữ liệu trả hàng từ returns
    for (const returnReceipt of returns) {      
      const customerId = returnReceipt.customerId || 'unknown';
  
      for (const item of returnReceipt.items) {
        const productData = productReportMap.get(item.productId);
        if (!productData) continue;
  
        const product = productsMap.get(item.productId)!;
        const itemTotalPrice = item.totalPrice || item.quantity * (product.sellingPrice || 0);
        const discountAmount = calculateDiscount(itemTotalPrice, item.discount);
        const adjustedPrice = itemTotalPrice - discountAmount;
  
        productData.returnQuantity += item.quantity || 0;
        productData.returnValue += adjustedPrice || 0;
  
        // Xử lý sản phẩm thành phần (combo) cho trả hàng - chỉ lấy số lượng
        if (product.itemDetails) {
          for (const detail of product.itemDetails) {
            const componentProduct = productsMap.get(detail.id);
            if (!componentProduct) continue;
            const componentQuantity = item.quantity * detail.quantity;
            let componentData = productReportMap.get(detail.id) as ProfitAnalysisReport | undefined;
  
            if (!componentData) {
              componentData = {
                productId: detail.id,
                productName: componentProduct.name || 'Unknown',
                sellingPrice: productData.sellingPrice || 0,
                costPrice: productData.costPrice || 0,
                quantitySold: 0,
                revenue: 0,
                returnQuantity: 0,
                returnValue: 0,
                netRevenue: 0,
                costOfGoodsSold: 0,
                profit: 0,
                profitMargin: 0,
              };
              productReportMap.set(detail.id, componentData);
            }
  
            componentData.returnQuantity += componentQuantity;
          }
        }
      }
    }
  
    // Tính toán các giá trị tổng hợp
    productReportMap.forEach((data) => {
      data.netRevenue = data.revenue - data.returnValue;
      data.costOfGoodsSold = data.costPrice;
      data.profit = data.netRevenue - data.costOfGoodsSold;
      data.profitMargin = data.netRevenue ? (data.profit / data.netRevenue) * 100 : 0;
    });
  
    return productReportMap;
  }

  private processInventoryValueReport(
    productsMap: Map<string, Product>
  ): Map<string, InventoryValueAnalysisReport> {
    const productReportMap = new Map<string, InventoryValueAnalysisReport>();
    for (const productId of productsMap.keys()) {
      const product = productsMap.get(productId)!;
      const inventory = product.inventory || { current: 0, minStock: 0, maxStock: Infinity };
      productReportMap.set(productId, {
        productId,
        productName: product.name || 'Unknown',
        sellingPrice: product.sellingPrice || 0,
        costPrice: product.costPrice || 0,
        currentStock: inventory.current,
        minStock: inventory.minStock,
        maxStock: inventory.maxStock,
        inventoryValueBySellingPrice: 0,
        inventoryValueByCostPrice: 0,
      });
    }

    productReportMap.forEach((data) => {
      data.inventoryValueBySellingPrice = data.currentStock * data.sellingPrice;
      data.inventoryValueByCostPrice = data.currentStock * data.costPrice;
    });

    return productReportMap;
  }

  private processStockMovementReport(
    productsMap: Map<string, Product>,
    inventoryTransactions: InventoryTransaction[]
  ): Map<string, StockMovementAnalysisReport> {
    const productReportMap = new Map<string, StockMovementAnalysisReport>();
    for (const productId of productsMap.keys()) {
      const product = productsMap.get(productId)!;
      const inventory = product.inventory || { current: 0, minStock: 0, maxStock: Infinity };
      productReportMap.set(productId, {
        productId,
        productName: product.name || 'Unknown',
        sellingPrice: product.sellingPrice || 0,
        costPrice: product.costPrice || 0,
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
      });
    }

    for (const inv of inventoryTransactions) {
      const productData = productReportMap.get(inv.productId);
      if (!productData) continue;

      switch (inv.type) {
        case InventoryTransactionType.IMPORT:
          productData.importedQuantity += inv.quantity;
          productData.importedValue += inv.quantity * inv.unitCost;
          break;
        case InventoryTransactionType.CHECK:
          productData.importedQuantity += inv.quantity;
          productData.importedValue += inv.quantity * inv.unitCost;
          productData.importedCheckQuantity += inv.quantity;
          break;
        case InventoryTransactionType.TRANSFER:
          productData.importedQuantity += inv.quantity;
          productData.importedValue += inv.quantity * inv.unitCost;
          productData.importedTransferQuantity += inv.quantity;
          break;
        case InventoryTransactionType.DESTROY:
          productData.exportedQuantity += inv.quantity;
          productData.exportedValue += inv.quantity * inv.unitCost;
          productData.exportedDestroyQuantity += inv.quantity;
          break;
        case InventoryTransactionType.EXPORT:
          productData.exportedQuantity += inv.quantity;
          productData.exportedValue += inv.quantity * inv.unitCost;
          break;
      }
    }

    productReportMap.forEach((data) => {
      const initialStock =
        data.currentStock - (data.importedQuantity || 0) + (data.exportedQuantity || 0);
      data.openingStock = initialStock;
      data.openingValue = initialStock * data.costPrice;
      data.closingStock = data.currentStock;
      data.closingValue = data.currentStock * data.costPrice;
    });

    return productReportMap;
  }

  private processStockMovementDetailReport(
    productsMap: Map<string, Product>,
    receipts: Receipt[],
    returns: ReturnReceipt[],
    inventoryTransactions: InventoryTransaction[]
  ): Map<string, StockMovementDetailAnalysisReport> {
    const productReportMap = new Map<string, StockMovementDetailAnalysisReport>();
    for (const productId of productsMap.keys()) {
      const product = productsMap.get(productId)!;
      const inventory = product.inventory || { current: 0, minStock: 0, maxStock: Infinity };
      productReportMap.set(productId, {
        productId,
        productName: product.name || 'Unknown',
        sellingPrice: product.sellingPrice || 0,
        costPrice: product.costPrice || 0,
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
      });
    }
  
    // Xử lý dữ liệu bán hàng từ receipts
    for (const receipt of receipts) {
      for (const item of receipt.items) {
        const productData = productReportMap.get(item.productId);
        if (!productData) continue;
  
        const product = productsMap.get(item.productId)!;
        const itemTotalPrice = item.totalPrice || item.quantity * (product.sellingPrice || 0);
        const discountAmount = calculateDiscount(itemTotalPrice, item.discount);
        const adjustedPrice = itemTotalPrice - discountAmount;
  
        if (receipt.id) {
          productData.exportedQuantity += item.quantity || 0;
          productData.exportedValue += adjustedPrice || 0;
          productData.exportedSaleQuantity += item.quantity || 0;
          productData.transactionId = receipt.id;
          productData.transactionTime = getValidDate(receipt.createdAt?.toString(), receipt.id);
        }
  
        // Xử lý sản phẩm thành phần (combo)
        if (product.itemDetails) {
          const totalComboValue = adjustedPrice / item.quantity;
          for (const detail of product.itemDetails) {
            const componentProduct = productsMap.get(detail.id);
            if (!componentProduct) continue;
            const componentQuantity = item.quantity * detail.quantity;
            const componentValue = totalComboValue * detail.quantity;
            let componentData = productReportMap.get(detail.id) as StockMovementDetailAnalysisReport | undefined;
  
            if (!componentData) {
              componentData = {
                productId: detail.id,
                productName: componentProduct.name || 'Unknown',
                sellingPrice: productData.sellingPrice || 0,
                costPrice: componentProduct.costPrice || 0,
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
                transactionId: '',
                transactionTime: new Date(),
              };
              productReportMap.set(detail.id, componentData);
            }
  
            if (receipt.id) {
              componentData.exportedQuantity += componentQuantity;
              componentData.exportedValue += componentValue;
              componentData.exportedSaleQuantity += componentQuantity;
              componentData.transactionId = receipt.id;
              componentData.transactionTime = getValidDate(receipt.createdAt?.toString(), receipt.id);
            }
          }
        }
      }
    }
  
    // Xử lý dữ liệu trả hàng từ returns
    for (const returnReceipt of returns) {
      for (const item of returnReceipt.items) {
        const productData = productReportMap.get(item.productId);
        if (!productData) continue;
  
        const product = productsMap.get(item.productId)!;
        const itemTotalPrice = item.totalPrice || item.quantity * (product.sellingPrice || 0);
        const discountAmount = calculateDiscount(itemTotalPrice, item.discount);
        const adjustedPrice = itemTotalPrice - discountAmount;
  
        if (returnReceipt.id) {
          productData.importedQuantity += item.quantity || 0;
          productData.importedValue += adjustedPrice || 0;
          productData.importedReturnQuantity += item.quantity || 0;
          productData.transactionId = returnReceipt.id;
          productData.transactionTime = getValidDate(returnReceipt.createdAt?.toString(), returnReceipt.id);
        }
  
        // Xử lý sản phẩm thành phần (combo) trong trả hàng
        if (product.itemDetails) {
          const totalComboValue = adjustedPrice / item.quantity;
          for (const detail of product.itemDetails) {
            const componentProduct = productsMap.get(detail.id);
            if (!componentProduct) continue;
            const componentQuantity = item.quantity * detail.quantity;
            const componentValue = totalComboValue * detail.quantity;
            let componentData = productReportMap.get(detail.id) as StockMovementDetailAnalysisReport | undefined;
  
            if (!componentData) {
              componentData = {
                productId: detail.id,
                productName: componentProduct.name || 'Unknown',
                sellingPrice: productData.sellingPrice || 0,
                costPrice: componentProduct.costPrice || 0,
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
                transactionId: '',
                transactionTime: new Date(),
              };
              productReportMap.set(detail.id, componentData);
            }
  
            if (returnReceipt.id) {
              componentData.importedQuantity += componentQuantity;
              componentData.importedValue += componentValue;
              componentData.importedReturnQuantity += componentQuantity;
              componentData.transactionId = returnReceipt.id;
              componentData.transactionTime = getValidDate(returnReceipt.createdAt?.toString(), returnReceipt.id);
            }
          }
        }
      }
    }
  
    // Xử lý dữ liệu giao dịch tồn kho
    for (const inv of inventoryTransactions) {
      const productData = productReportMap.get(inv.productId);
      if (!productData) continue;
  
      switch (inv.type) {
        case InventoryTransactionType.IMPORT:
          productData.importedQuantity += inv.quantity;
          productData.importedValue += inv.quantity * inv.unitCost;
          productData.transactionId = inv.id;
          productData.transactionTime = getValidDate(inv.createdAt, inv.id);
          break;
        case InventoryTransactionType.CHECK:
          productData.importedQuantity += inv.quantity;
          productData.importedValue += inv.quantity * inv.unitCost;
          productData.importedCheckQuantity += inv.quantity;
          productData.transactionId = inv.id;
          productData.transactionTime = getValidDate(inv.createdAt, inv.id);
          break;
        case InventoryTransactionType.TRANSFER:
          productData.importedQuantity += inv.quantity;
          productData.importedValue += inv.quantity * inv.unitCost;
          productData.importedTransferQuantity += inv.quantity;
          productData.transactionId = inv.id;
          productData.transactionTime = getValidDate(inv.createdAt, inv.id);
          break;
        case InventoryTransactionType.DESTROY:
          productData.exportedQuantity += inv.quantity;
          productData.exportedValue += inv.quantity * inv.unitCost;
          productData.exportedDestroyQuantity += inv.quantity;
          productData.transactionId = inv.id;
          productData.transactionTime = getValidDate(inv.createdAt, inv.id);
          break;
        case InventoryTransactionType.EXPORT:
          productData.exportedQuantity += inv.quantity;
          productData.exportedValue += inv.quantity * inv.unitCost;
          productData.transactionId = inv.id;
          productData.transactionTime = getValidDate(inv.createdAt, inv.id);
          break;
      }
    }
  
    // Tính toán các giá trị tổng hợp
    productReportMap.forEach((data) => {
      const initialStock = data.currentStock - (data.importedQuantity || 0) + (data.exportedQuantity || 0);
      data.openingStock = initialStock;
      data.openingValue = initialStock * data.costPrice;
      data.closingStock = data.currentStock;
      data.closingValue = data.currentStock * data.costPrice;
    });
  
    return productReportMap;
  }

  private processDestroyReport(
    productsMap: Map<string, Product>,
    inventoryTransactions: InventoryTransaction[]
  ): Map<string, DestroyAnalysisReport> {
    const productReportMap = new Map<string, DestroyAnalysisReport>();
    for (const productId of productsMap.keys()) {
      const product = productsMap.get(productId)!;
      productReportMap.set(productId, {
        productId,
        productName: product.name || 'Unknown',
        sellingPrice: product.sellingPrice || 0,
        costPrice: product.costPrice || 0,
        destroyQuantity: 0,
        destroyValue: 0,
      });
    }

    for (const inv of inventoryTransactions) {
      const productData = productReportMap.get(inv.productId);
      if (!productData) continue;

      if (inv.type === InventoryTransactionType.DESTROY) {
        productData.destroyQuantity += inv.quantity;
        productData.destroyValue += inv.quantity * inv.unitCost;
      }
    }

    return productReportMap;
  }

  private processStaffSalesReport(
    productsMap: Map<string, Product>,
    receipts: Receipt[],
    returns: ReturnReceipt[],
    employeeMap: Map<string, { id: string; name: string }>
  ): Map<string, Map<string, EmployeeSalesAnalysisReport>> {
    const productEmployeeMap = new Map<string, Map<string, EmployeeSalesAnalysisReport>>();
    for (const productId of productsMap.keys()) {
      productEmployeeMap.set(productId, new Map());
    }
  
    // Xử lý dữ liệu bán hàng từ receipts
    for (const receipt of receipts) {
      const employeeId = receipt.staffId || 'unknown';
      const employeeInfo = employeeMap.get(employeeId)?.name || employeeId;
  
      for (const item of receipt.items) {
        const product = productsMap.get(item.productId)!;
        const employeeMap = productEmployeeMap.get(item.productId)!;
        if (!employeeMap.has(employeeId)) {
          employeeMap.set(employeeId, {
            productId: item.productId,
            productName: product.name || 'Unknown',
            sellingPrice: product.sellingPrice || 0,
            costPrice: product.costPrice || 0,
            staffName: employeeInfo,
            quantitySold: 0,
            revenue: 0,
            returnQuantity: 0,
            returnValue: 0,
            customerCount: 0,
            netRevenue: 0,
          });
        }
        const employeeData = employeeMap.get(employeeId)!;
  
        const itemTotalPrice = item.totalPrice || item.quantity * (product.sellingPrice || 0);
        const discountAmount = calculateDiscount(itemTotalPrice, item.discount);
        const adjustedPrice = itemTotalPrice - discountAmount;
  
        employeeData.quantitySold += item.quantity || 0;
        employeeData.revenue += adjustedPrice || 0;
        employeeData.customerCount += receipt.customerId && receipt.customerId !== 'unknown' ? 1 : 0;
  
        // Xử lý sản phẩm thành phần (combo) cho bán hàng - chỉ lấy số lượng
        if (product.itemDetails) {
          for (const detail of product.itemDetails) {
            const componentProduct = productsMap.get(detail.id);
            if (!componentProduct) continue;
            const componentQuantity = item.quantity * detail.quantity;
            if (!employeeMap.has(employeeId)) {
              employeeMap.set(employeeId, {
                productId: detail.id,
                productName: componentProduct.name || 'Unknown',
                sellingPrice: componentProduct.sellingPrice || 0,
                costPrice: componentProduct.costPrice || 0,
                staffName: employeeInfo,
                quantitySold: 0,
                revenue: 0,
                returnQuantity: 0,
                returnValue: 0,
                customerCount: 0,
                netRevenue: 0,
              });
            }
            const componentData = employeeMap.get(employeeId)!;
  
            componentData.quantitySold += componentQuantity;
            componentData.customerCount += receipt.customerId && receipt.customerId !== 'unknown' ? 1 : 0;
          }
        }
      }
    }
  
    // Xử lý dữ liệu trả hàng từ returns
    for (const returnReceipt of returns) {
      const employeeId = returnReceipt.staffId || 'unknown';
      const employeeInfo = employeeMap.get(employeeId)?.name || employeeId;
  
      for (const item of returnReceipt.items) {
        const product = productsMap.get(item.productId)!;
        const employeeMap = productEmployeeMap.get(item.productId)!;
        if (!employeeMap.has(employeeId)) {
          employeeMap.set(employeeId, {
            productId: item.productId,
            productName: product.name || 'Unknown',
            sellingPrice: product.sellingPrice || 0,
            costPrice: product.costPrice || 0,
            staffName: employeeInfo,
            quantitySold: 0,
            revenue: 0,
            returnQuantity: 0,
            returnValue: 0,
            customerCount: 0,
            netRevenue: 0,
          });
        }
        const employeeData = employeeMap.get(employeeId)!;
  
        const itemTotalPrice = item.totalPrice || item.quantity * (product.sellingPrice || 0);
        const discountAmount = calculateDiscount(itemTotalPrice, item.discount);
        const adjustedPrice = itemTotalPrice - discountAmount;
  
        employeeData.returnQuantity += item.quantity || 0;
        employeeData.returnValue += adjustedPrice || 0;
  
        // Xử lý sản phẩm thành phần (combo) cho trả hàng - chỉ lấy số lượng
        if (product.itemDetails) {
          for (const detail of product.itemDetails) {
            const componentProduct = productsMap.get(detail.id);
            if (!componentProduct) continue;
            const componentQuantity = item.quantity * detail.quantity;
            if (!employeeMap.has(employeeId)) {
              employeeMap.set(employeeId, {
                productId: detail.id,
                productName: componentProduct.name || 'Unknown',
                sellingPrice: componentProduct.sellingPrice || 0,
                costPrice: componentProduct.costPrice || 0,
                staffName: employeeInfo,
                quantitySold: 0,
                revenue: 0,
                returnQuantity: 0,
                returnValue: 0,
                customerCount: 0,
                netRevenue: 0,
              });
            }
            const componentData = employeeMap.get(employeeId)!;
  
            componentData.returnQuantity += componentQuantity;
          }
        }
      }
    }
  
    // Tính toán netRevenue
    productEmployeeMap.forEach((employeeMap) => {
      employeeMap.forEach((data) => {
        data.netRevenue = data.revenue - data.returnValue;
      });
    });
  
    return productEmployeeMap;
  }

  private processCustomerSalesReport(
    productsMap: Map<string, Product>,
    receipts: Receipt[],
    returns: ReturnReceipt[],
    customerMap: Map<string, { id: string; name: string }>
  ): Map<string, Map<string, CustomerSalesAnalysisReport>> {
    const productCustomerMap = new Map<string, Map<string, CustomerSalesAnalysisReport>>();
    for (const productId of productsMap.keys()) {
      productCustomerMap.set(productId, new Map());
    }
  
    // Xử lý dữ liệu bán hàng từ receipts
    for (const receipt of receipts) {
      const customerId = receipt.customerId || 'unknown';
      const customerInfo = customerMap.get(customerId)?.name || customerId;
  
      for (const item of receipt.items) {
        const product = productsMap.get(item.productId)!;
        const customerMap = productCustomerMap.get(item.productId)!;
        if (!customerMap.has(customerId)) {
          customerMap.set(customerId, {
            productId: item.productId,
            productName: product.name || 'Unknown',
            sellingPrice: product.sellingPrice || 0,
            costPrice: product.costPrice || 0,
            customerName: customerInfo,
            quantitySold: 0,
            revenue: 0,
            returnQuantity: 0,
            returnValue: 0,
            netRevenue: 0,
          });
        }
        const customerData = customerMap.get(customerId)!;
  
        const itemTotalPrice = item.totalPrice || item.quantity * (product.sellingPrice || 0);
        const discountAmount = calculateDiscount(itemTotalPrice, item.discount);
        const adjustedPrice = itemTotalPrice - discountAmount;
  
        customerData.quantitySold += item.quantity || 0;
        customerData.revenue += adjustedPrice || 0;
  
        // Xử lý sản phẩm thành phần (combo) cho bán hàng - chỉ lấy số lượng
        if (product.itemDetails) {
          for (const detail of product.itemDetails) {
            const componentProduct = productsMap.get(detail.id);
            if (!componentProduct) continue;
            const componentQuantity = item.quantity * detail.quantity;
            if (!customerMap.has(customerId)) {
              customerMap.set(customerId, {
                productId: detail.id,
                productName: componentProduct.name || 'Unknown',
                sellingPrice: componentProduct.sellingPrice || 0,
                costPrice: componentProduct.costPrice || 0,
                customerName: customerInfo,
                quantitySold: 0,
                revenue: 0,
                returnQuantity: 0,
                returnValue: 0,
                netRevenue: 0,
              });
            }
            const componentData = customerMap.get(customerId)!;
  
            componentData.quantitySold += componentQuantity;
          }
        }
      }
    }
  
    // Xử lý dữ liệu trả hàng từ returns
    for (const returnReceipt of returns) {
      const customerId = returnReceipt.customerId || 'unknown';
      const customerInfo = customerMap.get(customerId)?.name || customerId;
  
      for (const item of returnReceipt.items) {
        const product = productsMap.get(item.productId)!;
        const customerMap = productCustomerMap.get(item.productId)!;
        if (!customerMap.has(customerId)) {
          customerMap.set(customerId, {
            productId: item.productId,
            productName: product.name || 'Unknown',
            sellingPrice: product.sellingPrice || 0,
            costPrice: product.costPrice || 0,
            customerName: customerInfo,
            quantitySold: 0,
            revenue: 0,
            returnQuantity: 0,
            returnValue: 0,
            netRevenue: 0,
          });
        }
        const customerData = customerMap.get(customerId)!;
  
        const itemTotalPrice = item.totalPrice || item.quantity * (product.sellingPrice || 0);
        const discountAmount = calculateDiscount(itemTotalPrice, item.discount);
        const adjustedPrice = itemTotalPrice - discountAmount;
  
        customerData.returnQuantity += item.quantity || 0;
        customerData.returnValue += adjustedPrice || 0;
  
        // Xử lý sản phẩm thành phần (combo) cho trả hàng - chỉ lấy số lượng
        if (product.itemDetails) {
          for (const detail of product.itemDetails) {
            const componentProduct = productsMap.get(detail.id);
            if (!componentProduct) continue;
            const componentQuantity = item.quantity * detail.quantity;
            if (!customerMap.has(customerId)) {
              customerMap.set(customerId, {
                productId: detail.id,
                productName: componentProduct.name || 'Unknown',
                sellingPrice: componentProduct.sellingPrice || 0,
                costPrice: componentProduct.costPrice || 0,
                customerName: customerInfo,
                quantitySold: 0,
                revenue: 0,
                returnQuantity: 0,
                returnValue: 0,
                netRevenue: 0,
              });
            }
            const componentData = customerMap.get(customerId)!;
  
            componentData.returnQuantity += componentQuantity;
          }
        }
      }
    }
  
    // Tính toán netRevenue
    productCustomerMap.forEach((customerMap) => {
      customerMap.forEach((data) => {
        data.netRevenue = data.revenue - data.returnValue;
      });
    });
  
    return productCustomerMap;
  }

  private async processSupplierImportsReport(
    productsMap: Map<string, Product>,
    importOrders: ImportOrder[]
  ): Promise<Map<string, SupplierImportsAnalysisReport>> {
    const productReportMap = new Map<string, SupplierImportsAnalysisReport>();
    const supplierMap = new Map<string, Set<string>>();
  
    // Khởi tạo dữ liệu cho từng sản phẩm
    for (const productId of productsMap.keys()) {
      const product = productsMap.get(productId)!;
      productReportMap.set(productId, {
        productId,
        productName: product.name || 'Unknown',
        sellingPrice: product.sellingPrice || 0,
        costPrice: product.costPrice || 0,
        supplierName: '',
        supplierCount: 0,
        importedQuantity: 0,
        importedValue: 0,
        returnQuantity: 0,
        returnValue: 0,
        netRevenue: 0,
      });
      supplierMap.set(productId, new Set<string>());
    }
  
    // Xử lý dữ liệu nhập hàng từ importOrders
    for (const order of importOrders) {
      for (const item of order.items) {
        
        const productData = productReportMap.get(item.productId);
        if (!productData) continue;
  
        if (order.status === ImportOrderStatus.IMPORTED && order.supplierName) {
          productData.importedQuantity += item.quantity;
          productData.importedValue += item.quantity * item.unitPrice;
          supplierMap.get(item.productId)?.add(order.supplierName);
        } else if (order.status === ImportOrderStatus.RETURN && order.supplierName) {
          productData.returnQuantity! += item.quantity;
          productData.returnValue! += item.quantity * item.unitPrice;
          supplierMap.get(item.productId)?.add(order.supplierName);
        }
      }
    }
  
    // Cập nhật thông tin nhà cung cấp và tính toán giá trị nhập ròng
    productReportMap.forEach((data) => {
      const suppliers = supplierMap.get(data.productId);
      data.supplierCount = suppliers?.size || 0;
      data.supplierName = suppliers?.size === 1 ? Array.from(suppliers)[0] : 'Multiple Suppliers';
      data.netRevenue = data.importedValue - (data.returnValue || 0);
    });
  console.log('productReportMap', productReportMap);
  
    return productReportMap;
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
    let returns: ReturnReceipt[] = [];
    let inventoryTransactions: InventoryTransaction[] = [];
    let employeeIds: string[] = [];
    let customerIds: string[] = [];
    let customerCountForProduct: Map<string, Set<string>> = new Map();
    let importOrders: ImportOrder[] = [];
  
    if (filters.concern !== ConcernType.INVENTORY_VALUE) {
      const result = await this.getReceiptsAndInventoryTransactions(filters, productIds, branchId);
      receipts = result.receipts;
      returns = result.returns;
      inventoryTransactions = result.inventoryTransactions;
      employeeIds = result.employeeIds;
      customerIds = result.customerIds;
      importOrders = result.importOrders;
    }
  
    const employeeMap = await this.getEmployeesByIds(employeeIds, branchId);
    const customerMap = await this.getCustomersByIds(customerIds, branchId);
  
    let productReportMap: Map<string, ProductAnalysisReport> | undefined;
    let productEmployeeMap: Map<string, Map<string, EmployeeSalesAnalysisReport>> | undefined;
    let productCustomerMap: Map<string, Map<string, CustomerSalesAnalysisReport>> | undefined;
  
    switch (filters.concern) {
      case ConcernType.SALES:
        productReportMap = this.processSalesReport(productsMap, receipts, returns, customerCountForProduct);
        break;
      case ConcernType.PROFIT:
        productReportMap = this.processProfitReport(productsMap, receipts, returns);
        break;
      case ConcernType.INVENTORY_VALUE:
        productReportMap = this.processInventoryValueReport(productsMap);
        break;
      case ConcernType.STOCK_MOVEMENT:
        productReportMap = this.processStockMovementReport(productsMap, inventoryTransactions);
        break;
      case ConcernType.STOCK_MOVEMENT_DETAIL:
        productReportMap = this.processStockMovementDetailReport(
          productsMap,
          receipts,
          returns,
          inventoryTransactions
        );
        break;
      case ConcernType.DESTROY:
        productReportMap = this.processDestroyReport(productsMap, inventoryTransactions);
        break;
      case ConcernType.STAFF_SALES:
        productEmployeeMap = this.processStaffSalesReport(productsMap, receipts, returns, employeeMap);
        break;
      case ConcernType.CUSTOMER_SALES:
        productCustomerMap = this.processCustomerSalesReport(productsMap, receipts, returns, customerMap);
        break;
      case ConcernType.SUPPLIER_IMPORTS:
        productReportMap = await this.processSupplierImportsReport(productsMap, importOrders);
        break;
      default:
        throw new Error(`Unsupported ConcernType: ${filters.concern}`);
    }
  
    let data: ProductAnalysisReport[] = [];
    switch (filters.concern) {
      case ConcernType.STAFF_SALES:
        productEmployeeMap!.forEach((employeeMap) =>
          employeeMap.forEach((report) => data.push(report))
        );
        break;
      case ConcernType.CUSTOMER_SALES:
        productCustomerMap!.forEach((customerMap) =>
          customerMap.forEach((report) => data.push(report))
        );
        break;
      default:
        data = Array.from(productReportMap!.values());
    }
  
    const startIndex = (page - 1) * limitPerPage;
    const paginatedData = data.slice(startIndex, startIndex + limitPerPage);
    const newLastDoc =
      data.length > startIndex + limitPerPage ? data[startIndex + limitPerPage - 1] : null;
  
    return { data: paginatedData, lastDoc: newLastDoc };
  }
}

export default new ProductAnalysisService();
