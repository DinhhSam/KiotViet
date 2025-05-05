import { queryCollection } from 'firebase/service/firestoreService';
import { ConcernType, InventoryFilter, ProductAnalysisFilters, ProductAnalysisReport, TransactionType } from './type';
import { Product } from 'firebase/types';
import { InventoryTransaction, InventoryTransactionStatus, InventoryTransactionType } from 'firebase/types/inventory-transactions.ts/index';
import { collection, getDocs, query, where, FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import { FieldValue } from 'firebase/firestore';
import { db } from 'firebase/config/firebase';
import { Receipt, ReceiptStatus } from 'firebase/types/receipt';

interface Transaction {
  id: string;
  type: TransactionType;
  productId: string;
  quantity: number;
  totalPrice: number;
  createdAt: Date;
  staffId?: string;
  customerId?: string;
  supplierId?: string;
  customerCount?: number;
}

class ProductAnalysisService {
  private validateFilters(filters: ProductAnalysisFilters): void {
    if (!filters.startDate || !filters.endDate) {
      throw new Error('startDate and endDate are required');
    }
    if (filters.startDate > filters.endDate) {
      throw new Error('startDate cannot be greater than endDate');
    }
    if (!filters.concern) {
      throw new Error('Concern type is required');
    }
  }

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

  private getQueryParams(filters: ProductAnalysisFilters): {
    queryParams: { field: string; operator: string; value: any }[];
    startDate: Date;
    endDate: Date;
  } {
    const { startDate, endDate, channel } = filters;

    const queryParams: { field: string; operator: string; value: any }[] = [
      { field: 'createdAt', operator: '>=', value: startDate },
      { field: 'createdAt', operator: '<=', value: endDate },
    ];

    if (channel) {
      queryParams.push({ field: 'channel', operator: '==', value: channel });
    }

    return { queryParams, startDate, endDate };
  }

  private async getProductsByFilters(filters: ProductAnalysisFilters, branchId: string): Promise<Map<string, Product>> {
    const queryParams: { field: string; operator: string; value: any }[] = [];
    if (filters.productId) {
      queryParams.push({ field: 'id', operator: '==', value: filters.productId });
    }
    if (filters.productType) {
      queryParams.push({ field: 'type', operator: '==', value: filters.productType });
    }
    if (filters.groupId) {
      queryParams.push({ field: 'groupId', operator: '==', value: filters.groupId });
    }
    if (filters.businessStatus) {
      queryParams.push({ field: 'isActive', operator: '==', value: filters.businessStatus === 'ACTIVE' });
    }
    if (filters.attributes) {
      Object.entries(filters.attributes).forEach(([key, value]) => {
        queryParams.push({ field: `attributes.${key}`, operator: '==', value });
      });
    }

    const products = await queryCollection<Product>(
      `products/${branchId}/products`,
      queryParams
    );

    const filteredProducts = products.filter(product => {
      const inventory = product.inventory || { current: 0, minStock: 0, maxStock: Infinity };
      const currentStock = inventory.current || 0;
      const minStock = inventory.minStock || 0;
      const maxStock = inventory.maxStock || Infinity;

      if (filters.inventoryFilter) {
        switch (filters.inventoryFilter) {
          case InventoryFilter.BELOW_MIN_STOCK:
            return currentStock < minStock;
          case InventoryFilter.ABOVE_MAX_STOCK:
            return currentStock > maxStock;
          case InventoryFilter.IN_STOCK:
            return currentStock > 0;
          default:
            return true;
        }
      }
      return true;
    });

    return new Map(filteredProducts.map(product => [product.id, product]));
  }

  private async getTransactionsByFilters(
    filters: ProductAnalysisFilters,
    productIds: string[],
    branchId: string
  ): Promise<Transaction[]> {
    const { queryParams } = this.getQueryParams(filters);
    const transactions: Transaction[] = [];
  
    try {
      // Tạo các điều kiện truy vấn
      const buildQuery = (path: string, queryParams: { field: string, operator: any, value: any }[]) => {
        const base = collection(db, path);
        const constraints = queryParams.map(({ field, operator, value }) => {
          return where(field, operator, value);
        });
        const q = query(base, ...constraints);
        return q;
      };
  
      // 📌 1. Get Receipts
      const receiptSnap = await getDocs(buildQuery(`receipts/${branchId}/receipts`, queryParams));
      for (const doc of receiptSnap.docs) {
        const receipt = doc.data() as Receipt;
        if (receipt.status !== ReceiptStatus.PAID) continue; // Chỉ lấy receipts có status là PAID
        const customerSet = new Set<string>();
        for (const item of receipt.items) {
          if (!productIds.includes(item.productId)) continue;
          transactions.push({
            id: doc.id,
            type: TransactionType.SALE,
            productId: item.productId,
            quantity: item.quantity,
            totalPrice: item.totalPrice || 0,
            createdAt: this.getValidDate(receipt.createdAt, doc.id),
            staffId: receipt.staffId,
            customerId: receipt.customerId,
          });
          if (receipt.customerId) customerSet.add(receipt.customerId);
        }
        transactions.forEach(t => {
          if (t.id === doc.id && t.type === TransactionType.SALE) {
            t.customerCount = customerSet.size;
          }
        });
      }
  
      // 📌 2. Get Returns
      const returnSnap = await getDocs(buildQuery(`receipts/${branchId}/return`, queryParams));
      for (const doc of returnSnap.docs) {
        const returnDoc = doc.data() as Receipt;
        if (returnDoc.status !== ReceiptStatus.RETURNED) continue; // Chỉ lấy returns có status là RETURNED
        for (const item of returnDoc.items) {
          if (!productIds.includes(item.productId)) continue;
          transactions.push({
            id: doc.id,
            type: TransactionType.RETURN,
            productId: item.productId,
            quantity: item.quantity,
            totalPrice: item.totalPrice || 0,
            createdAt: this.getValidDate(returnDoc.createdAt, doc.id),
            customerId: returnDoc.customerId,
          });
        }
      }
  
      // 📌 3. Get Inventory Transactions
      const inventorySnap = await getDocs(buildQuery(`inventoryTransactions/${branchId}/inventoryTransactions`, queryParams));
      for (const doc of inventorySnap.docs) {
        const inv = doc.data() as InventoryTransaction;
        if (inv.status !== InventoryTransactionStatus.COMPLETED) continue; // Chỉ lấy transactions có status là COMPLETED
        if (!productIds.includes(inv.productId)) continue;
  
        let transactionType: TransactionType;
        switch (inv.type) {
          case InventoryTransactionType.CHECK:
            transactionType = TransactionType.INVENTORY_CHECK; break;
          case InventoryTransactionType.TRANSFER:
            transactionType = TransactionType.TRANSFER; break;
          case InventoryTransactionType.DESTROY:
            transactionType = TransactionType.DESTROY; break;
          case InventoryTransactionType.IMPORT:
            transactionType = TransactionType.IMPORT; break;
          case InventoryTransactionType.EXPORT:
            transactionType = TransactionType.EXPORT; break;
          default: continue;
        }
  
        transactions.push({
          id: doc.id,
          type: transactionType,
          productId: inv.productId,
          quantity: inv.quantity,
          totalPrice: inv.quantity * inv.unitCost,
          createdAt: this.getValidDate(inv.createdAt, doc.id),
          staffId: inv.staffId,
          supplierId: inv.type === InventoryTransactionType.IMPORT ? inv.sourceBranchId : undefined,
        });
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
      throw new Error('Failed to fetch transactions');
    }
  
    // 📌 Filter kết quả cuối cùng
    return transactions.filter(t => {
      if (filters.transactionType && t.type !== filters.transactionType) return false;
      if (filters.staffId && t.staffId !== filters.staffId) return false;
      if (filters.customerId && t.customerId !== filters.customerId) return false;
      if (filters.supplierId && t.supplierId !== filters.supplierId) return false;
      return true;
    });
  }

  async getProductAnalysisReport(
    filters: ProductAnalysisFilters,
    branchId: string
  ): Promise<{ data: ProductAnalysisReport[]; lastDoc: any }> {
    this.validateFilters(filters);
    const { queryParams, startDate, endDate } = this.getQueryParams(filters);
    const page = filters.page || 1;
    const limitPerPage = filters.limit || 50;
    const lastDoc = filters.lastDoc;

    // Lấy danh sách sản phẩm
    const productsMap = await this.getProductsByFilters(filters, branchId);
    if (productsMap.size === 0) {
      return { data: [], lastDoc: null };
    }
    const productIds = Array.from(productsMap.keys());

    // Lấy giao dịch liên quan (trừ trường hợp INVENTORY_VALUE)
    let transactions: Transaction[] = [];
    if (filters.concern !== ConcernType.INVENTORY_VALUE) {
      transactions = await this.getTransactionsByFilters(filters, productIds, branchId);
    }

    // Tạo map báo cáo
    const productReportMap = new Map<string, ProductAnalysisReport>();
    const productStaffMap = new Map<string, Map<string, ProductAnalysisReport>>();
    const productCustomerMap = new Map<string, Map<string, ProductAnalysisReport>>();
    const productSupplierMap = new Map<string, Map<string, ProductAnalysisReport>>();

    // Khởi tạo báo cáo
    productsMap.forEach((product, productId) => {
      const inventory = product.inventory || { current: 0, minStock: 0, maxStock: Infinity };
      productReportMap.set(productId, {
        productId,
        productName: product.name || 'Unknown',
        currentStock: inventory.current || 0,
        minStock: inventory.minStock || 0,
        maxStock: inventory.maxStock || Infinity,
        sellingPrice: product.sellingPrice || 0,
        costPrice: product.costPrice || 0,
      });

      if (filters.concern === ConcernType.STAFF_SALES) {
        productStaffMap.set(productId, new Map());
      } else if (filters.concern === ConcernType.CUSTOMER_SALES) {
        productCustomerMap.set(productId, new Map());
      } else if (filters.concern === ConcernType.SUPPLIER_IMPORTS) {
        productSupplierMap.set(productId, new Map());
      }
    });

    // Xử lý giao dịch theo mối quan tâm
    for (const transaction of transactions) {
      const productData = productReportMap.get(transaction.productId);
      if (!productData) continue;

      switch (filters.concern) {
        case ConcernType.SALES:
        case ConcernType.PROFIT:
          if (transaction.type === TransactionType.SALE) {
            productData.customerCount = (productData.customerCount || 0) + (transaction.customerCount || 0);
            productData.quantitySold = (productData.quantitySold || 0) + transaction.quantity;
            productData.revenue = (productData.revenue || 0) + transaction.totalPrice;
          } else if (transaction.type === TransactionType.RETURN) {
            productData.returnQuantity = (productData.returnQuantity || 0) + transaction.quantity;
            productData.returnValue = (productData.returnValue || 0) + transaction.totalPrice;
          }
          break;

        case ConcernType.STOCK_MOVEMENT:
        case ConcernType.STOCK_MOVEMENT_DETAIL:
          if (transaction.type === TransactionType.IMPORT) {
            productData.importedQuantity = (productData.importedQuantity || 0) + transaction.quantity;
            productData.importedValue = (productData.importedValue || 0) + transaction.totalPrice;
            productData.importedSupplierQuantity = (productData.importedSupplierQuantity || 0) + transaction.quantity;
          } else if (transaction.type === TransactionType.RETURN) {
            productData.importedQuantity = (productData.importedQuantity || 0) + transaction.quantity;
            productData.importedValue = (productData.importedValue || 0) + transaction.totalPrice;
            productData.importedReturnQuantity = (productData.importedReturnQuantity || 0) + transaction.quantity;
          } else if (transaction.type === TransactionType.INVENTORY_CHECK) {
            productData.importedQuantity = (productData.importedQuantity || 0) + transaction.quantity;
            productData.importedValue = (productData.importedValue || 0) + transaction.totalPrice;
            productData.importedCheckQuantity = (productData.importedCheckQuantity || 0) + transaction.quantity;
          } else if (transaction.type === TransactionType.TRANSFER) {
            productData.importedQuantity = (productData.importedQuantity || 0) + transaction.quantity;
            productData.importedValue = (productData.importedValue || 0) + transaction.totalPrice;
            productData.importedTransferQuantity = (productData.importedTransferQuantity || 0) + transaction.quantity;
          } else if (transaction.type === TransactionType.MANUFACTURE) {
            productData.importedQuantity = (productData.importedQuantity || 0) + transaction.quantity;
            productData.importedValue = (productData.importedValue || 0) + transaction.totalPrice;
            productData.importedManufactureQuantity = (productData.importedManufactureQuantity || 0) + transaction.quantity;
          } else if (transaction.type === TransactionType.SALE) {
            productData.exportedQuantity = (productData.exportedQuantity || 0) + transaction.quantity;
            productData.exportedValue = (productData.exportedValue || 0) + transaction.totalPrice;
            productData.exportedSaleQuantity = (productData.exportedSaleQuantity || 0) + transaction.quantity;
          } else if (transaction.type === TransactionType.DESTROY) {
            productData.exportedQuantity = (productData.exportedQuantity || 0) + transaction.quantity;
            productData.exportedValue = (productData.exportedValue || 0) + transaction.totalPrice;
            productData.exportedDestroyQuantity = (productData.exportedDestroyQuantity || 0) + transaction.quantity;
          } else if (transaction.type === TransactionType.EXPORT) {
            productData.exportedQuantity = (productData.exportedQuantity || 0) + transaction.quantity;
            productData.exportedValue = (productData.exportedValue || 0) + transaction.totalPrice;
            productData.exportedSupplierQuantity = (productData.exportedSupplierQuantity || 0) + transaction.quantity;
          }
          break;

        case ConcernType.DESTROY:
          if (transaction.type === TransactionType.DESTROY) {
            productData.destroyQuantity = (productData.destroyQuantity || 0) + transaction.quantity;
            productData.destroyValue = (productData.destroyValue || 0) + transaction.totalPrice;
          }
          break;

        case ConcernType.STAFF_SALES:
          if (transaction.type === TransactionType.SALE || transaction.type === TransactionType.RETURN) {
            const staffMap = productStaffMap.get(transaction.productId)!;
            const staffId = transaction.staffId || 'unknown';
            if (!staffMap.has(staffId)) {
              staffMap.set(staffId, {
                productId: transaction.productId,
                productName: productData.productName,
                staffName: staffId,
                currentStock: productData.currentStock,
                minStock: productData.minStock,
                maxStock: productData.maxStock,
              });
            }
            const staffData = staffMap.get(staffId)!;
            if (transaction.type === TransactionType.SALE) {
              staffData.customerCount = (staffData.customerCount || 0) + (transaction.customerCount || 0);
              staffData.quantitySold = (staffData.quantitySold || 0) + transaction.quantity;
              staffData.revenue = (staffData.revenue || 0) + transaction.totalPrice;
            } else {
              staffData.returnQuantity = (staffData.returnQuantity || 0) + transaction.quantity;
              staffData.returnValue = (staffData.returnValue || 0) + transaction.totalPrice;
            }
          }
          break;

        case ConcernType.CUSTOMER_SALES:
          if (transaction.type === TransactionType.SALE || transaction.type === TransactionType.RETURN) {
            const customerMap = productCustomerMap.get(transaction.productId)!;
            const customerId = transaction.customerId || 'unknown';
            if (!customerMap.has(customerId)) {
              customerMap.set(customerId, {
                productId: transaction.productId,
                productName: productData.productName,
                customerName: customerId,
                currentStock: productData.currentStock,
                minStock: productData.minStock,
                maxStock: productData.maxStock,
              });
            }
            const customerData = customerMap.get(customerId)!;
            if (transaction.type === TransactionType.SALE) {
              customerData.quantitySold = (customerData.quantitySold || 0) + transaction.quantity;
              customerData.revenue = (customerData.revenue || 0) + transaction.totalPrice;
            } else {
              customerData.returnQuantity = (customerData.returnQuantity || 0) + transaction.quantity;
              customerData.returnValue = (customerData.returnValue || 0) + transaction.totalPrice;
            }
          }
          break;

        case ConcernType.SUPPLIER_IMPORTS:
          if (transaction.type === TransactionType.IMPORT || transaction.type === TransactionType.RETURN) {
            const supplierMap = productSupplierMap.get(transaction.productId)!;
            const supplierId = transaction.supplierId || 'unknown';
            if (!supplierMap.has(supplierId)) {
              supplierMap.set(supplierId, {
                productId: transaction.productId,
                productName: productData.productName,
                supplierName: supplierId,
                currentStock: productData.currentStock,
                minStock: productData.minStock,
                maxStock: productData.maxStock,
              });
            }
            const supplierData = supplierMap.get(supplierId)!;
            if (transaction.type === TransactionType.IMPORT) {
              supplierData.importedQuantity = (supplierData.importedQuantity || 0) + transaction.quantity;
              supplierData.importedValue = (supplierData.importedValue || 0) + transaction.totalPrice;
            } else if (transaction.type === TransactionType.RETURN) {
              supplierData.returnQuantity = (supplierData.returnQuantity || 0) + transaction.quantity;
              supplierData.returnValue = (supplierData.returnValue || 0) + transaction.totalPrice;
            }
          }
          break;
      }

      // Lưu giao dịch chi tiết nếu là STOCK_MOVEMENT_DETAIL
      if (
        filters.concern === ConcernType.STOCK_MOVEMENT_DETAIL &&
        [
          TransactionType.IMPORT,
          TransactionType.SALE,
          TransactionType.RETURN,
          TransactionType.INVENTORY_CHECK,
          TransactionType.TRANSFER,
          TransactionType.MANUFACTURE,
          TransactionType.DESTROY,
          TransactionType.EXPORT
        ].includes(transaction.type)
      ) {
        productData.transactionId = transaction.id;
        productData.transactionTime = transaction.createdAt;
      }
    }

    // Tính toán các giá trị bổ sung
    productReportMap.forEach((productData, productId) => {
      const product = productsMap.get(productId)!;

      // Tính doanh thu thuần, lợi nhuận, và tỷ suất lợi nhuận
      if (filters.concern === ConcernType.SALES || filters.concern === ConcernType.PROFIT) {
        productData.netRevenue = (productData.revenue || 0) - (productData.returnValue || 0);
        if (filters.concern === ConcernType.PROFIT) {
          productData.costPrice = productData.quantitySold
            ? (productData.quantitySold * (product.costPrice || 0))
            : 0;
          productData.grossProfit = (productData.netRevenue || 0) - (productData.costPrice || 0);
          productData.profitMargin = productData.netRevenue
            ? (productData.grossProfit / productData.netRevenue * 100)
            : 0;
        }
      }

      // Tính tồn đầu, tồn cuối
      if (filters.concern === ConcernType.STOCK_MOVEMENT || filters.concern === ConcernType.STOCK_MOVEMENT_DETAIL) {
        const initialStock = productData.currentStock - (productData.importedQuantity || 0) + (productData.exportedQuantity || 0);
        productData.openingStock = initialStock;
        productData.openingValue = initialStock * (product.costPrice || 0);
        productData.closingStock = productData.currentStock;
        productData.closingValue = productData.currentStock * (product.costPrice || 0);
      }

      // Tính giá trị kho
      if (filters.concern === ConcernType.INVENTORY_VALUE) {
        productData.inventoryValueBySellingPrice = productData.currentStock * (product.sellingPrice || 0);
        productData.inventoryValueByCostPrice = productData.currentStock * (product.costPrice || 0);
      }
    });

    // Tính giá trị thuần cho SUPPLIER_IMPORTS
    if (filters.concern === ConcernType.SUPPLIER_IMPORTS) {
      productSupplierMap.forEach((supplierMap) => {
        supplierMap.forEach((report) => {
          report.netRevenue = (report.importedValue || 0) - (report.returnValue || 0);
        });
      });
    }

    // Chuẩn bị dữ liệu trả về
    let data: ProductAnalysisReport[] = [];
    switch (filters.concern) {
      case ConcernType.STAFF_SALES:
        productStaffMap.forEach((staffMap) => {
          staffMap.forEach((report) => {
            report.netRevenue = (report.revenue || 0) - (report.returnValue || 0);
            data.push(report);
          });
        });
        break;
      case ConcernType.CUSTOMER_SALES:
        productCustomerMap.forEach((customerMap) => {
          customerMap.forEach((report) => {
            report.netRevenue = (report.revenue || 0) - (report.returnValue || 0);
            data.push(report);
          });
        });
        break;
      case ConcernType.SUPPLIER_IMPORTS:
        productSupplierMap.forEach((supplierMap) => {
          supplierMap.forEach((report) => {
            data.push(report);
          });
        });
        break;
      default:
        data = Array.from(productReportMap.values());
    }

    // Phân trang thủ công
    const startIndex = (page - 1) * limitPerPage;
    const paginatedData = data.slice(startIndex, startIndex + limitPerPage);
    const newLastDoc = data.length > startIndex + limitPerPage ? data[startIndex + limitPerPage - 1] : null;

    return { data: paginatedData, lastDoc: newLastDoc };
  }
}

export default new ProductAnalysisService();