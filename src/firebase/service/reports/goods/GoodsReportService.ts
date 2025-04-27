import { queryCollection, queryCollectionWithPagination } from 'firebase/service/firestoreService';
import COLLECTIONS from 'firebase/collectionNames';
import { CustomerSalesReport, DestroyReport, InventoryTransactionReport, InventoryValueReport, InvoiceProfitReport, ReportFilters, Return, SalesReport, StaffSalesReport } from './type';
import { Product } from 'firebase/types';
import { InventoryTransaction } from 'firebase/types/inventory-transactions.ts';
import { Receipt } from 'firebase/types/receipt';
import { TimeFilter } from 'firebase/utils/FillterTimer';
import { Timestamp } from 'firebase/firestore';
import { calculateDateRange } from 'firebase/utils/DateUtils';

class GoodsReportService {
    // Hàm kiểm tra dữ liệu đầu vào
    private validateFilters(filters: ReportFilters): void {
      if (!(filters.startDate instanceof Date) || !(filters.endDate instanceof Date)) {
        throw new Error('startDate and endDate must be valid Date objects');
      }
      if (filters.startDate > filters.endDate) {
        throw new Error('startDate must be before endDate');
      }
    }
  
    // Hàm lấy query params cho Receipts
    
private getQueryParams(filters: ReportFilters): {
    queryParams: { field: string; operator: string; value: any }[];
    startDate: Date;
    endDate: Date;
  } {
    const {
      timeFilter = TimeFilter.TODAY,
      startDate: customStartDate,
      endDate: customEndDate,
      branchSpecific,
      branchId,
      status,
      staffId,
      customerId,
    } = filters;
  
    let startDate: Date;
    let endDate: Date;
  
    if (timeFilter === TimeFilter.CUSTOM && customStartDate && customEndDate) {
      startDate = new Date(customStartDate);
      endDate = new Date(customEndDate);
      endDate.setHours(23, 59, 59, 999);
    } else {
      const range = calculateDateRange(timeFilter);
      startDate = range.startDate;
      endDate = range.endDate;
    }
  
    const queryParams: { field: string; operator: string; value: any }[] = [
      { field: 'createdAt', operator: '>=', value: Timestamp.fromDate(startDate) },
      { field: 'createdAt', operator: '<=', value: Timestamp.fromDate(endDate) },
    ];
  
    if (filters.branchId) {
      queryParams.push({ field: 'branchId', operator: '==', value: branchId });
    }
    if (status) {
      queryParams.push({ field: 'status', operator: '==', value: status });
    }
    if (staffId) {
      queryParams.push({ field: 'staffId', operator: '==', value: staffId });
    }
    if (customerId) {
      queryParams.push({ field: 'customerId', operator: '==', value: customerId });
    }
  
    return { queryParams, startDate, endDate };
  }
  
    // Hàm lấy danh sách sản phẩm theo bộ lọc
    private async getProductsByFilters(filters: ReportFilters): Promise<Map<string, Product>> {
      const queryParams: { field: string; operator: any; value: any }[] = [];
  
      if (filters.productId) {
        queryParams.push({ field: 'id', operator: '==', value: filters.productId });
      }
      if (filters.category) {
        queryParams.push({ field: 'category', operator: '==', value: filters.category });
      }
      if (filters.branchId) {
        queryParams.push({ field: 'branchId', operator: '==', value: filters.branchId });
      }
      if (filters.isActive !== undefined) {
        queryParams.push({ field: 'isActive', operator: '==', value: filters.isActive });
      }
      if (filters.branchSpecific) {
        queryParams.push({ field: 'branchSpecific', operator: 'array-contains', value: filters.branchSpecific });
      }
  
      const products = await queryCollection<Product>(COLLECTIONS.PRODUCTS, queryParams);
  
      // Lọc theo productName ở client-side
      const filteredProducts = filters.productName
        ? products.filter(product => product.name.toLowerCase()
            .includes((filters.productName ?? '').toLowerCase()))
        : products;
  
      return new Map(filteredProducts.map(product => [product.id, product]));
    }
  
    // Tính tồn đầu kỳ
    private async calculateOpeningStock(
      product: Product,
      startDate: Date
    ): Promise<{ openingStock: number; openingValue: number }> {
      const transactionsBeforeStart = await queryCollection<InventoryTransaction>(
        COLLECTIONS.INVENTORY_TRANSACTIONS,
        [
          { field: 'productId', operator: '==', value: product.id },
          { field: 'createdAt', operator: '<', value: startDate },
        ]
      );
  
      let openingStock = product.inventory?.current || 0;
      for (const transaction of transactionsBeforeStart) {
        if (transaction.type === 'IMPORT') {
          openingStock -= transaction.quantity;
        } else if (transaction.type === 'EXPORT' || transaction.type === 'DESTROY') {
          openingStock += transaction.quantity;
        }
      }
  
      const openingValue = openingStock * product.costPrice;
      return { openingStock, openingValue };
    }
  
    // Tính hoa hồng cho một sản phẩm
    private calculateCommission(product: Product, totalRevenue: number): number {
      if (!product.commission) return 0;
  
      if (product.commission.type === 'percentage') {
        return (totalRevenue * product.commission.value) / 100;
      } else {
        return product.commission.value;
      }
    }
  
    // Báo cáo bán hàng
    async getSalesReport(filters: ReportFilters): Promise<{ data: SalesReport[]; lastDoc: any }> {
      this.validateFilters(filters);
      const { queryParams, startDate, endDate } = this.getQueryParams(filters);
      const page = filters.page || 1;
      const limitPerPage = filters.limit || 50;
      const lastDoc = filters.lastDoc;
  
      const { data: receipts, lastDoc: newLastDoc } = await queryCollectionWithPagination<Receipt>(
        COLLECTIONS.RECEIPTS,
        queryParams,
        page,
        limitPerPage,
        lastDoc
      );
  
      const returnsParams = [
        { field: 'createdAt', operator: '>=', value: filters.startDate },
        { field: 'createdAt', operator: '<=', value: filters.endDate },
      ];
      const returns = await queryCollection<Return>(COLLECTIONS.RETURNS, returnsParams);
  
      const productsMap = await this.getProductsByFilters(filters);
      const productMap = new Map<string, SalesReport>();
  
      for (const receipt of receipts) {
        for (const item of receipt.items) {
          if (!productsMap.has(item.productId)) continue;
  
          const product = productsMap.get(item.productId)!;
          const report = productMap.get(item.productId) || {
            productId: item.productId,
            productName: product.name,
            totalQuantity: 0,
            totalRevenue: 0,
            returnQuantity: 0,
            returnValue: 0,
            netRevenue: 0,
          };
  
          report.totalQuantity += item.quantity;
          report.totalRevenue += item.quantity * item.totalPrice;
          productMap.set(item.productId, report);
        }
      }
  
      for (const returnItem of returns) {
        if (!productsMap.has(returnItem.productId)) continue;
  
        const product = productsMap.get(returnItem.productId)!;
        const report = productMap.get(returnItem.productId) || {
          productId: returnItem.productId,
          productName: product.name,
          totalQuantity: 0,
          totalRevenue: 0,
          returnQuantity: 0,
          returnValue: 0,
          netRevenue: 0,
        };
  
        report.returnQuantity += returnItem.quantity;
        report.returnValue += returnItem.quantity * returnItem.unitPrice;
        productMap.set(returnItem.productId, report);
      }
  
      let reports = Array.from(productMap.values()).map(report => ({
        ...report,
        netRevenue: report.totalRevenue - report.returnValue,
      }));
  
      reports = reports.sort((a, b) => b.totalQuantity - a.totalQuantity);
      return { data: reports, lastDoc: newLastDoc };
    }
  
    // Báo cáo lợi nhuận
    async getProfitReport(filters: ReportFilters): Promise<{ data: InvoiceProfitReport[]; lastDoc: any }> {
      this.validateFilters(filters);
      const { data: salesReports, lastDoc } = await this.getSalesReport(filters);
      const productsMap = await this.getProductsByFilters(filters);
  
      const reports = salesReports.map(report => {
        const product = productsMap.get(report.productId);
        const totalCost = report.totalQuantity * (product?.costPrice || 0);
        const commissionValue = product ? this.calculateCommission(product, report.totalRevenue) : 0;
        const profit = report.netRevenue - totalCost - commissionValue;
        const profitMargin = report.netRevenue ? (profit / report.netRevenue) * 100 : 0;
  
        return {
            ...report,
            totalCost,
            commissionValue,
            profit,
            profitMargin,
          };
          
      });
   
      return { data: reports, lastDoc };
    }
  
    // Báo cáo giá trị kho
    async getInventoryValueReport(filters: ReportFilters): Promise<{ data: InventoryValueReport[]; lastDoc: any }> {
      this.validateFilters(filters);
      const page = filters.page || 1;
      const limitPerPage = filters.limit || 50;
      const lastDoc = filters.lastDoc;
  
      const queryParams: { field: string; operator: any; value: any }[] = [];
      if (filters.productId) {
        queryParams.push({ field: 'id', operator: '==', value: filters.productId });
      }
      if (filters.category) {
        queryParams.push({ field: 'category', operator: '==', value: filters.category });
      }
      if (filters.branchId) {
        queryParams.push({ field: 'branchId', operator: '==', value: filters.branchId });
      }
      if (filters.isActive !== undefined) {
        queryParams.push({ field: 'isActive', operator: '==', value: filters.isActive });
      }
      if (filters.branchSpecific) {
        queryParams.push({ field: 'branchSpecific', operator: 'array-contains', value: filters.branchSpecific });
      }
  
      const { data: products, lastDoc: newLastDoc } = await queryCollectionWithPagination<Product>(
        COLLECTIONS.PRODUCTS,
        queryParams,
        page,
        limitPerPage,
        lastDoc
      );
  
      let reports = products.map(product => {
        const stock = product.inventory?.current ?? 0;
        const minStock = product.inventory?.minStock ?? 0;
        const maxStock = product.inventory?.maxStock ?? 0;
      
        const stockStatus =
          stock < minStock ? 'LOW' :
          stock > maxStock ? 'HIGH' : 'NORMAL';
      
        return {
          productId: product.id,
          productName: product.name,
          stock: stock,
          unitPrice: product.sellingPrice,
          salesValue: stock * product.sellingPrice,
          costPrice: product.costPrice,
          inventoryValue: stock * product.costPrice,
          minStock: minStock,
          maxStock: maxStock,
          stockStatus,
        };
      });
      
  
      if (filters.productName) {
        const searchTerm = filters.productName.toLowerCase();
        reports = reports.filter(report => report.productName.toLowerCase().includes(searchTerm));
      }
  
      return { data: reports as InventoryValueReport[], lastDoc: newLastDoc };
    }
  
    // Báo cáo xuất nhập tồn
    async getInventoryTransactionReport(filters: ReportFilters): Promise<{ data: InventoryTransactionReport[]; lastDoc: any }> {
      this.validateFilters(filters);
      const page = filters.page || 1;
      const limitPerPage = filters.limit || 50;
      const lastDoc = filters.lastDoc;
  
      const productsMap = await this.getProductsByFilters(filters);
      const productsArray = Array.from(productsMap.values());
  
      const transactionParams = [
        { field: 'createdAt', operator: '>=', value: filters.startDate },
        { field: 'createdAt', operator: '<=', value: filters.endDate },
      ];
      const transactions = await queryCollection<InventoryTransaction>(
        COLLECTIONS.INVENTORY_TRANSACTIONS,
        transactionParams
      );
  
      const reports: InventoryTransactionReport[] = [];
  
      for (const product of productsArray) {
        const { openingStock, openingValue } = await this.calculateOpeningStock(product, filters.startDate);
  
        const report = {
          productId: product.id,
          productName: product.name,
          openingStock,
          openingValue,
          importQuantity: 0,
          importValue: 0,
          exportQuantity: 0,
          exportValue: 0,
          closingStock: 0,
          closingValue: 0,
        } as InventoryTransactionReport;
  
        for (const transaction of transactions) {
          if (transaction.productId !== product.id) continue;
  
          if (transaction.type === 'IMPORT') {
            report.importQuantity += transaction.quantity;
            report.importValue += transaction.quantity * transaction.unitCost;
          } else if (transaction.type === 'EXPORT') {
            report.exportQuantity += transaction.quantity;
            report.exportValue += transaction.quantity * transaction.unitCost;
          }
        }
  
        report.closingStock = report.openingStock + report.importQuantity - report.exportQuantity;
        report.closingValue = report.closingStock * product.costPrice;
  
        reports.push(report);
      }
  
      const startIndex = (page - 1) * limitPerPage;
      const endIndex = startIndex + limitPerPage;
      return { data: reports.slice(startIndex, endIndex), lastDoc };
    }
  
    // Báo cáo xuất hủy
    async getDestroyReport(filters: ReportFilters): Promise<{ data: DestroyReport[]; lastDoc: any }> {
      this.validateFilters(filters);
      const page = filters.page || 1;
      const limitPerPage = filters.limit || 50;
      const lastDoc = filters.lastDoc;
  
      const productsMap = await this.getProductsByFilters(filters);
      const productsArray = Array.from(productsMap.values());
  
      const destroyParams = [
        { field: 'createdAt', operator: '>=', value: filters.startDate },
        { field: 'createdAt', operator: '<=', value: filters.endDate },
        { field: 'type', operator: '==', value: 'DESTROY' },
      ];
      const transactions = await queryCollection<InventoryTransaction>(
        COLLECTIONS.INVENTORY_TRANSACTIONS,
        destroyParams
      );
  
      const reports: DestroyReport[] = [];
  
      for (const product of productsArray) {
        const report = {
          productId: product.id,
          productName: product.name,
          destroyQuantity: 0,
          destroyValue: 0,
        } as DestroyReport;
  
        for (const transaction of transactions) {
          if (transaction.productId === product.id) {
            report.destroyQuantity += transaction.quantity;
            report.destroyValue += transaction.quantity * transaction.unitCost;
          }
        }
  
        if (report.destroyQuantity > 0) {
          reports.push(report);
        }
      }
  
      const startIndex = (page - 1) * limitPerPage;
      const endIndex = startIndex + limitPerPage;
      return { data: reports.slice(startIndex, endIndex), lastDoc };
    }
  
    // Báo cáo nhân viên theo hàng bán
    async getStaffSalesReport(filters: ReportFilters): Promise<{ data: StaffSalesReport[]; lastDoc: any }> {
      this.validateFilters(filters);
      const { queryParams, startDate, endDate } = this.getQueryParams(filters);
      const page = filters.page || 1;
      const limitPerPage = filters.limit || 50;
      const lastDoc = filters.lastDoc;
  
      const { data: receipts, lastDoc: newLastDoc } = await queryCollectionWithPagination<Receipt>(
        COLLECTIONS.RECEIPTS,
        queryParams,
        page,
        limitPerPage,
        lastDoc
      );
  
      const returnsParams = [
        { field: 'createdAt', operator: '>=', value: filters.startDate },
        { field: 'createdAt', operator: '<=', value: filters.endDate },
      ];
      const returns = await queryCollection<Return>(COLLECTIONS.RETURNS, returnsParams);
  
      const productsMap = await this.getProductsByFilters(filters);
      const productMap = new Map<string, StaffSalesReport>();
      const staffPerProduct = new Map<string, Set<string>>();
  
      for (const receipt of receipts) {
        for (const item of receipt.items) {
          if (!productsMap.has(item.productId)) continue;
  
          const product = productsMap.get(item.productId)!;
          const report = productMap.get(item.productId) || {
            productId: item.productId,
            productName: product.name,
            staffCount: 0,
            totalQuantity: 0,
            totalRevenue: 0,
            returnQuantity: 0,
            returnValue: 0,
            netRevenue: 0,
          };
  
          report.totalQuantity += item.quantity;
          report.totalRevenue += item.quantity * item.totalPrice;
  
          const staffSet = staffPerProduct.get(item.productId) || new Set<string>();
          staffSet.add(receipt.staffId);
          staffPerProduct.set(item.productId, staffSet);
  
          productMap.set(item.productId, report);
        }
      }
  
      for (const returnItem of returns) {
        if (!productsMap.has(returnItem.productId)) continue;
  
        const product = productsMap.get(returnItem.productId)!;
        const report = productMap.get(returnItem.productId) || {
          productId: returnItem.productId,
          productName: product.name,
          staffCount: 0,
          totalQuantity: 0,
          totalRevenue: 0,
          returnQuantity: 0,
          returnValue: 0,
          netRevenue: 0,
        };
  
        report.returnQuantity += returnItem.quantity;
        report.returnValue += returnItem.quantity * returnItem.unitPrice;
        productMap.set(returnItem.productId, report);
      }
  
      let reports = Array.from(productMap.values()).map(report => ({
        ...report,
        staffCount: staffPerProduct.get(report.productId)?.size || 0,
        netRevenue: report.totalRevenue - report.returnValue,
      }));
  
      reports = reports.sort((a, b) => b.totalQuantity - a.totalQuantity);
      return { data: reports, lastDoc: newLastDoc };
    }
  
    // Báo cáo khách hàng theo bán hàng
    async getCustomerSalesReport(filters: ReportFilters): Promise<{ data: CustomerSalesReport[]; lastDoc: any }> {
      this.validateFilters(filters);
      const { queryParams, startDate, endDate } = this.getQueryParams(filters);
      const page = filters.page || 1;
      const limitPerPage = filters.limit || 50;
      const lastDoc = filters.lastDoc;
  
      const { data: receipts, lastDoc: newLastDoc } = await queryCollectionWithPagination<Receipt>(
        COLLECTIONS.RECEIPTS,
        queryParams,
        page,
        limitPerPage,
        lastDoc
      );
  
      const returnsParams = [
        { field: 'createdAt', operator: '>=', value: filters.startDate },
        { field: 'createdAt', operator: '<=', value: filters.endDate },
      ];
      const returns = await queryCollection<Return>(COLLECTIONS.RETURNS, returnsParams);
  
      const productsMap = await this.getProductsByFilters(filters);
      const productMap = new Map<string, CustomerSalesReport>();
      const customersPerProduct = new Map<string, Set<string>>();
  
      for (const receipt of receipts) {
        for (const item of receipt.items) {
          if (!productsMap.has(item.productId)) continue;
  
          const product = productsMap.get(item.productId)!;
          const report = productMap.get(item.productId) || {
            productId: item.productId,
            productName: product.name,
            customerCount: 0,
            totalQuantity: 0,
            totalRevenue: 0,
            returnQuantity: 0,
            returnValue: 0,
            netRevenue: 0,
          };
  
          report.totalQuantity += item.quantity;
          report.totalRevenue += item.quantity * item.totalPrice;
  
          const customerSet = customersPerProduct.get(item.productId) || new Set<string>();
          customerSet.add(receipt.customerId || '');
          customersPerProduct.set(item.productId, customerSet);
  
          productMap.set(item.productId, report);
        }
      }
  
      for (const returnItem of returns) {
        if (!productsMap.has(returnItem.productId)) continue;
  
        const product = productsMap.get(returnItem.productId)!;
        const report = productMap.get(returnItem.productId) || {
          productId: returnItem.productId,
          productName: product.name,
          customerCount: 0,
          totalQuantity: 0,
          totalRevenue: 0,
          returnQuantity: 0,
          returnValue: 0,
          netRevenue: 0,
        };
  
        report.returnQuantity += returnItem.quantity;
        report.returnValue += returnItem.quantity * returnItem.unitPrice;
        productMap.set(returnItem.productId, report);
      }
  
      let reports = Array.from(productMap.values()).map(report => ({
        ...report,
        customerCount: customersPerProduct.get(report.productId)?.size || 0,
        netRevenue: report.totalRevenue - report.returnValue,
      }));
  
      reports = reports.sort((a, b) => b.totalQuantity - a.totalQuantity);
      return { data: reports, lastDoc: newLastDoc };
    }
  }
  
  export default new GoodsReportService();