import * as XLSX from 'xlsx';
import { setDocument, queryCollection, updateDocument, addDocument } from './firestoreService';
import { Product } from 'firebase/types';
import {
  ExcelRow,
  InventoryTransaction,
  InventoryTransactionDraft,
  InventoryTransactionStatus,
  InventoryTransactionType,
} from 'firebase/types/inventory-transactions.ts';

class InventoryService {
  private async generateTransactionCode(
    type: InventoryTransactionType,
    itemIndex: number,
    branchId: string
  ): Promise<string> {
    const prefix =
      type === InventoryTransactionType.TRANSFER
        ? 'CH'
        : type === InventoryTransactionType.CHECK
          ? 'KK'
          : 'XH';
    const transactions = await queryCollection<InventoryTransaction>(
      `inventoryTransactions/${branchId}/inventoryTransactions`,
      [{ field: 'type', operator: '==', value: type }]
    );
    const count = transactions.length + 1;
    const baseCode = `${prefix}${count.toString().padStart(6, '0')}`;
    return `${baseCode}-${itemIndex}`;
  }

  private async getProduct(productId: string, branchId: string): Promise<Product> {
    const products = await queryCollection<Product>(`products/${branchId}/products`, [
      { field: 'id', operator: '==', value: productId },
    ]);

    if (!products.length) {
      throw new Error(`Product with ID ${productId} not found in branch ${branchId}`);
    }
    return products[0];
  }

  private async updateBranchInventory(
    branchId: string,
    productId: string,
    quantityChange: number,
    isIncrement: boolean
  ): Promise<void> {
    const inventories = await queryCollection<BranchInventory>(
      `branchInventories/${branchId}/branchInventories`,
      [{ field: 'productId', operator: '==', value: productId }]
    );

    if (inventories.length > 0) {
      const inventory = inventories[0];
      const currentStock = inventory.stock;
      const newStock = isIncrement ? currentStock + quantityChange : currentStock - quantityChange;

      if (newStock < 0) {
        throw new Error(`Not enough stock for product ${productId} in branch ${branchId}`);
      }

      await updateDocument(`branchInventories/${branchId}/branchInventories`, inventory.id, {
        stock: newStock,
        lastUpdated: new Date(),
      });
    } else if (isIncrement) {
      await addDocument(`branchInventories/${branchId}/branchInventories`, {
        branchId,
        productId,
        stock: quantityChange,
        lastUpdated: new Date(),
      });
    } else {
      throw new Error(`Inventory not found for product ${productId} in branch ${branchId}`);
    }
  }

  async createTransfer(
    sourceBranchId: string,
    destinationBranchId: string,
    staffId: string,
    items: InventoryTransactionDraft[],
    status: InventoryTransactionStatus
  ): Promise<string> {
    const createdAt = new Date();
    const baseCode = await this.generateTransactionCode(
      InventoryTransactionType.TRANSFER,
      0,
      sourceBranchId
    );
    const codePrefix = baseCode.split('-')[0];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const product = await this.getProduct(item.productId, sourceBranchId);

      const docId = await this.generateTransactionCode(
        InventoryTransactionType.TRANSFER,
        i + 1,
        sourceBranchId
      );

      const transaction = {
        id: docId,
        createdAt,
        updatedAt: createdAt,
        productId: item.productId,
        quantity: item.quantity,
        unitCost: product.costPrice,
        type: InventoryTransactionType.TRANSFER,
        sourceBranchId,
        destinationBranchId,
        branchId: sourceBranchId,
        staffId,
        relatedBranchIds: [sourceBranchId, destinationBranchId],
        status: status,
        isMismatched: false, // Mặc định không không khớp
      };

      await setDocument(
        `inventoryTransactions/${sourceBranchId}/inventoryTransactions`,
        docId,
        transaction
      );

      if (status === InventoryTransactionStatus.COMPLETED) {
        await this.updateBranchInventory(sourceBranchId, item.productId, item.quantity, false);
        await this.updateBranchInventory(destinationBranchId, item.productId, item.quantity, true);
        await updateDocument(
          `inventoryTransactions/${sourceBranchId}/inventoryTransactions`,
          docId,
          {
            status: InventoryTransactionStatus.RECEIVED,
            updatedAt: new Date(),
          }
        );
      }
    }

    return codePrefix;
  }

  async createStockCheck(
    branchId: string,
    staffId: string,
    items: InventoryTransactionDraft[],
    status: InventoryTransactionStatus
  ): Promise<string> {
    if (!items || items.length === 0) {
      throw new Error('Không có dữ liệu giao dịch để lưu.');
    }

    const createdAt = new Date();
    const baseCode = await this.generateTransactionCode(
      InventoryTransactionType.CHECK,
      0,
      branchId
    );
    const codePrefix = baseCode.split('-')[0];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item.productId) {
        throw new Error(`Giao dịch thứ ${i + 1} thiếu productId.`);
      }

      let product: Product;
      try {
        product = await this.getProduct(item.productId, branchId);
      } catch (error) {
        throw new Error(`Không tìm thấy sản phẩm với productId: ${item.productId}`);
      }

      const discrepancy = (item.stockAfter || 0) - (item.stockBefore || 0);
      const docId = await this.generateTransactionCode(
        InventoryTransactionType.CHECK,
        i + 1,
        branchId
      );

      const transaction = {
        id: docId,
        createdAt,
        updatedAt: createdAt,
        productId: item.productId,
        quantity: item.quantity || discrepancy,
        unitCost: item.unitCost || product.costPrice,
        type: InventoryTransactionType.CHECK,
        stockBefore: item.stockBefore || 0,
        stockAfter: item.stockAfter || 0,
        discrepancy,
        branchId,
        staffId,
        relatedBranchIds: [branchId],
        status,
        reason: item.reason || '',
      };

      await setDocument(
        `inventoryTransactions/${branchId}/inventoryTransactions`,
        docId,
        transaction
      );

      if (status === InventoryTransactionStatus.COMPLETED && item.stockAfter !== undefined) {
        const inventories = await queryCollection<BranchInventory>(
          `branchInventories/${branchId}/branchInventories`,
          [{ field: 'productId', operator: '==', value: item.productId }]
        );

        if (inventories.length > 0) {
          const inventory = inventories[0];
          await updateDocument(`branchInventories/${branchId}/branchInventories`, inventory.id, {
            stock: item.stockAfter,
            lastUpdated: new Date(),
          });
        } else {
          await addDocument(`branchInventories/${branchId}/branchInventories`, {
            branchId,
            productId: item.productId,
            stock: item.stockAfter,
            lastUpdated: new Date(),
          });
        }
      }
    }

    return codePrefix;
  }

  async createDestroy(
    branchId: string,
    staffId: string,
    items: InventoryTransactionDraft[],
    status: InventoryTransactionStatus
  ): Promise<string> {
    const createdAt = new Date();
    const baseCode = await this.generateTransactionCode(
      InventoryTransactionType.DESTROY,
      0,
      branchId
    );
    const codePrefix = baseCode.split('-')[0];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const product = await this.getProduct(item.productId, branchId);

      const docId = await this.generateTransactionCode(
        InventoryTransactionType.DESTROY,
        i + 1,
        branchId
      );

      const transaction = {
        id: docId,
        createdAt,
        updatedAt: createdAt,
        productId: item.productId,
        quantity: item.quantity,
        unitCost: product.costPrice,
        type: InventoryTransactionType.DESTROY,
        branchId,
        staffId,
        destroyerId: staffId,
        relatedBranchIds: [branchId],
        status,
        reason: item.reason,
      };

      await setDocument(
        `inventoryTransactions/${branchId}/inventoryTransactions`,
        docId,
        transaction
      );

      if (status === InventoryTransactionStatus.COMPLETED) {
        await this.updateBranchInventory(branchId, item.productId, item.quantity, false);
      }
    }

    return codePrefix;
  }

  async completeTransaction(codePrefix: string, branchId: string): Promise<void> {
    const transactions = await queryCollection<InventoryTransaction>(
      `inventoryTransactions/${branchId}/inventoryTransactions`,
      [
        { field: 'id', operator: '>=', value: `${codePrefix}-` },
        { field: 'id', operator: '<=', value: `${codePrefix}-\uf8ff` },
      ]
    );

    const draftTransactions = transactions.filter(
      (transaction) => transaction.status === InventoryTransactionStatus.DRAFT
    );

    if (!draftTransactions.length) {
      throw new Error(`No draft transactions found for code ${codePrefix}`);
    }

    for (const transaction of draftTransactions) {
      if (transaction.type === InventoryTransactionType.TRANSFER) {
        await this.updateBranchInventory(
          transaction.sourceBranchId!,
          transaction.productId,
          transaction.quantity,
          false
        );
        await this.updateBranchInventory(
          transaction.destinationBranchId!,
          transaction.productId,
          transaction.quantity,
          true
        );
        await updateDocument(
          `inventoryTransactions/${branchId}/inventoryTransactions`,
          transaction.id,
          {
            status: InventoryTransactionStatus.RECEIVED,
            updatedAt: new Date(),
          }
        );

        // Kiểm tra cân bằng kho sau khi chuyển
        const sourceInventories = await queryCollection<BranchInventory>(
          `branchInventories/${transaction.sourceBranchId}/branchInventories`,
          [{ field: 'productId', operator: '==', value: transaction.productId }]
        );
        const destInventories = await queryCollection<BranchInventory>(
          `branchInventories/${transaction.destinationBranchId}/branchInventories`,
          [{ field: 'productId', operator: '==', value: transaction.productId }]
        );

        if (sourceInventories.length > 0 && destInventories.length > 0) {
          await updateDocument(
            `inventoryTransactions/${branchId}/inventoryTransactions`,
            transaction.id,
            {
              status: InventoryTransactionStatus.BALANCED,
              updatedAt: new Date(),
            }
          );
        }
      } else if (transaction.type === InventoryTransactionType.CHECK) {
        const inventories = await queryCollection<BranchInventory>(
          `branchInventories/${branchId}/branchInventories`,
          [{ field: 'productId', operator: '==', value: transaction.productId }]
        );

        if (inventories.length > 0) {
          const inventory = inventories[0];
          await updateDocument(`branchInventories/${branchId}/branchInventories`, inventory.id, {
            stock: transaction.stockAfter,
            lastUpdated: new Date(),
          });
        } else {
          await addDocument(`branchInventories/${branchId}/branchInventories`, {
            branchId: transaction.branchId,
            productId: transaction.productId,
            stock: transaction.stockAfter,
            lastUpdated: new Date(),
          });
        }
        await updateDocument(
          `inventoryTransactions/${branchId}/inventoryTransactions`,
          transaction.id,
          {
            status:
              transaction.discrepancy === 0
                ? InventoryTransactionStatus.BALANCED
                : InventoryTransactionStatus.COMPLETED,
            updatedAt: new Date(),
          }
        );
      } else if (transaction.type === InventoryTransactionType.DESTROY) {
        await this.updateBranchInventory(
          transaction.branchId!,
          transaction.productId,
          transaction.quantity,
          false
        );
        await updateDocument(
          `inventoryTransactions/${branchId}/inventoryTransactions`,
          transaction.id,
          {
            status: InventoryTransactionStatus.COMPLETED,
            updatedAt: new Date(),
          }
        );
      }
    }
  }

  async parseExcelFile(
    file: File,
    type: InventoryTransactionType,
    branchId: string
  ): Promise<InventoryTransactionDraft[]> {
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(sheet);

    const items: InventoryTransactionDraft[] = [];

    for (const row of jsonData as any[]) {
      const productId = row['Mã hàng'] || row['MaHang'];
      const quantity = Number(row['Số lượng'] || row['SoLuong']) || 0;
      const stockBefore =
        type === InventoryTransactionType.CHECK
          ? Number(row['Tồn kho'] || row['TonKho']) || 0
          : undefined;
      const stockAfter =
        type === InventoryTransactionType.CHECK
          ? Number(row['Thực tế'] || row['ThucTe']) || 0
          : undefined;
      const reason = row['Lý do'] || row['LyDo'] || undefined;

      if (!productId || quantity <= 0) {
        continue;
      }

      const product = await this.getProduct(productId, branchId);
      const item: InventoryTransactionDraft = {
        productId,
        quantity,
        unitCost: product.costPrice,
        stockBefore,
        stockAfter,
        reason,
        createdBy: '',
      };

      items.push(item);
    }

    return items;
  }

  async getTransferTransactions(branchId: string): Promise<{
    data: {
      id: string;
      createdAt: Date;
      updatedAt: Date;
      transferDate: Date;
      receiveDate?: Date;
      transferValue: number;
      receiveValue?: number;
      sourceBranchId: string;
      destinationBranchId: string;
      branchId: string;
      unitCost: number;
      status: InventoryTransactionStatus;
    }[];
    lastDoc: any;
  }> {
    const transactions = await queryCollection<InventoryTransaction>(
      `inventoryTransactions/${branchId}/inventoryTransactions`,
      [{ field: 'type', operator: '==', value: InventoryTransactionType.TRANSFER }]
    );

    const transferData = transactions.map((transaction) => {
      const transferValue = transaction.quantity * transaction.unitCost;
      const receiveValue =
        transaction.status === InventoryTransactionStatus.RECEIVED ? transferValue : undefined;
      const transferDate = transaction.createdAt;
      const receiveDate =
        transaction.status === InventoryTransactionStatus.RECEIVED
          ? transaction.updatedAt
          : undefined;

      return {
        id: transaction.id,
        createdAt: transaction.createdAt,
        updatedAt: transaction.updatedAt,
        transferDate: transferDate,
        receiveDate: receiveDate,
        transferValue: transferValue,
        branchId: transaction.branchId,
        sourceBranchId: transaction.sourceBranchId!,
        destinationBranchId: transaction.destinationBranchId!,
        receiveValue: receiveValue,
        unitCost: transaction.unitCost,
        status: transaction.status,
      };
    });

    return { data: transferData, lastDoc: null };
  }

  async getStockCheckTransactions(branchId: string): Promise<{
    data: {
      id: string;
      createdAt: Date;
      updatedAt: Date;
      stockBefore: number;
      stockAfter: number;
      discrepancy: number;
      reason: string;
      totalActual: number;
      branchId: string;
      increaseDiscrepancy: number;
      decreaseDiscrepancy: number;
      status: InventoryTransactionStatus;
      staffId: string;
    }[];
    lastDoc: any;
  }> {
    const transactions = await queryCollection<InventoryTransaction>(
      `inventoryTransactions/${branchId}/inventoryTransactions`,
      [{ field: 'type', operator: '==', value: InventoryTransactionType.CHECK }]
    );

    const stockCheckData = transactions.map((transaction) => {
      const totalActual = (transaction.stockAfter || 0) * transaction.unitCost;
      const increaseDiscrepancy =
        (transaction.discrepancy || 0) > 0 ? transaction.discrepancy || 0 : 0;
      const decreaseDiscrepancy =
        (transaction.discrepancy || 0) < 0 ? Math.abs(transaction.discrepancy || 0) : 0;

      return {
        id: transaction.id,
        createdAt: transaction.createdAt,
        updatedAt: transaction.updatedAt,
        stockBefore: transaction.stockBefore || 0,
        stockAfter: transaction.stockAfter || 0,
        discrepancy: transaction.discrepancy || 0,
        reason: transaction.reason || '',
        branchId: transaction.branchId,
        status: transaction.status,
        staffId: transaction.staffId || '',
        totalActual: totalActual,
        increaseDiscrepancy: increaseDiscrepancy,
        decreaseDiscrepancy: decreaseDiscrepancy,
      };
    });

    return { data: stockCheckData, lastDoc: null };
  }

  async getDestroyTransactions(branchId: string): Promise<{
    data: {
      id: string;
      createdAt: Date;
      updatedAt: Date;
      totalValue: number;
      staffId: string;
      destroyerId: string;
      reason: string;
      branchId: string;
      status: InventoryTransactionStatus;
    }[];
    lastDoc: any;
  }> {
    const transactions = await queryCollection<InventoryTransaction>(
      `inventoryTransactions/${branchId}/inventoryTransactions`,
      [{ field: 'type', operator: '==', value: InventoryTransactionType.DESTROY }]
    );

    const destroyData = transactions.map((transaction) => ({
      id: transaction.id,
      createdAt: transaction.createdAt,
      updatedAt: transaction.updatedAt,
      totalValue: transaction.quantity * transaction.unitCost,
      staffId: transaction.staffId || '',
      destroyerId: transaction.destroyerId || '',
      reason: transaction.reason || '',
      branchId: transaction.branchId,
      status: transaction.status,
    }));

    return { data: destroyData, lastDoc: null };
  }

  async filterTransactions(
    branchId: string,
    type: InventoryTransactionType,
    filters: {
      sourceBranchId?: string;
      destinationBranchId?: string;
      statuses?: InventoryTransactionStatus[]; // Thêm mảng statuses
      startDate?: Date;
      endDate?: Date;
      staffId?: string;
      destroyerId?: string;
      matchStatus?: 'ALL' | 'MISMATCH' | 'MATCH';
      limit?: number;
      lastDoc?: InventoryTransaction;
    }
  ): Promise<{ data: InventoryTransaction[]; lastDoc: InventoryTransaction | null }> {
    const limit = filters.limit || 50;
    const queryParams = [{ field: 'type', operator: '==', value: type }];

    // Xây dựng query ban đầu
    const transactions = await queryCollection<InventoryTransaction>(
      `inventoryTransactions/${branchId}/inventoryTransactions`,
      queryParams
    );

    // Lọc dữ liệu
    const filteredData = transactions.filter((transaction) => {
      // Kiểm tra ngày
      const transactionDate = transaction.createdAt || transaction.updatedAt;
      if (!transactionDate) return false; // Bỏ qua nếu không có ngày hợp lệ
      const start = filters.startDate || new Date(0);
      const end = filters.endDate || new Date();
      if (transactionDate < start || transactionDate > end) return false;

      // Kiểm tra trạng thái
      if (
        filters.statuses &&
        filters.statuses.length > 0 &&
        !filters.statuses.includes(transaction.status)
      )
        return false;

      // Kiểm tra staffId (creatorId được xử lý như staffId)
      if (filters.staffId && transaction.staffId !== filters.staffId) return false;

      // Kiểm tra destroyerId
      if (filters.destroyerId && transaction.destroyerId !== filters.destroyerId) return false;

      // Xử lý riêng cho TRANSFER
      if (type === InventoryTransactionType.TRANSFER) {
        if (filters.sourceBranchId && transaction.sourceBranchId !== filters.sourceBranchId)
          return false;
        if (
          filters.destinationBranchId &&
          transaction.destinationBranchId !== filters.destinationBranchId
        )
          return false;

        // Xử lý matchStatus
        if (filters.matchStatus) {
          if (
            filters.matchStatus === 'MISMATCH' &&
            (!transaction.matchStatus || transaction.matchStatus !== 'MISMATCH')
          )
            return false;
          if (
            filters.matchStatus === 'MATCH' &&
            (!transaction.matchStatus || transaction.matchStatus !== 'MATCH')
          )
            return false;
          if (filters.matchStatus === 'ALL') return true;
        }
      }

      return true; // Đáp ứng tất cả điều kiện
    });

    // Trả về dữ liệu phân trang
    const paginatedData = filteredData.slice(0, limit);
    const newLastDoc = filteredData.length > limit ? filteredData[limit - 1] : null;

    return { data: paginatedData, lastDoc: newLastDoc };
  }

  async importFromExcel(
    file: any,
    sourceBranchId: string,
    destinationBranchId: string,
    staffId: string,
    type: InventoryTransactionType,
    status: InventoryTransactionStatus = InventoryTransactionStatus.DRAFT
  ): Promise<string> {
    try {
      let arrayBuffer: Uint8Array;

      if (file instanceof File) {
        arrayBuffer = new Uint8Array(await file.arrayBuffer());
      } else if (file && file.arrayBuffer instanceof Uint8Array) {
        arrayBuffer = file.arrayBuffer;
      } else {
        throw new Error('Định dạng file không được hỗ trợ.');
      }

      const workbook = XLSX.read(arrayBuffer, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const jsonData: ExcelRow[] = XLSX.utils.sheet_to_json(sheet);

      if (!jsonData || jsonData.length === 0) {
        throw new Error('File Excel trống hoặc không hợp lệ.');
      }

      const items: InventoryTransactionDraft[] = [];

      for (const row of jsonData) {
        const productId = row['Mã hàng'] || row['MaHang'] || row['ProductId'];
        const quantity = Number(row['Số lượng'] || row['SoLuong'] || row['Quantity']) || 0;

        if (!productId || quantity <= 0) {
          continue;
        }

        let product: Product;
        try {
          product = await this.getProduct(productId, sourceBranchId);
        } catch (error) {
          continue;
        }

        const item: InventoryTransactionDraft = {
          productId,
          quantity,
          unitCost: product.costPrice,
          createdBy: staffId,
        };

        if (type === InventoryTransactionType.CHECK) {
          item.stockBefore =
            Number(row['Tồn kho'] || row['TonKho'] || row['StockBefore']) || undefined;
          item.stockAfter =
            Number(row['Thực tế'] || row['ThucTe'] || row['StockAfter']) || undefined;
          item.reason = row['Lý do'] || row['LyDo'] || row['Reason'] || undefined;
        } else if (type === InventoryTransactionType.DESTROY) {
          item.reason = row['Lý do'] || row['LyDo'] || row['Reason'] || undefined;
        }

        items.push(item);
      }

      if (items.length === 0) {
        throw new Error('Không có dữ liệu hợp lệ để import sau khi kiểm tra sản phẩm.');
      }

      if (type === InventoryTransactionType.TRANSFER && sourceBranchId === destinationBranchId) {
        throw new Error('Chi nhánh nguồn và chi nhánh đích phải khác nhau.');
      }

      let result: string;
      switch (type) {
        case InventoryTransactionType.TRANSFER:
          result = await this.createTransfer(
            sourceBranchId,
            destinationBranchId,
            staffId,
            items,
            status
          );
          break;
        case InventoryTransactionType.CHECK:
          result = await this.createStockCheck(sourceBranchId, staffId, items, status);
          break;
        case InventoryTransactionType.DESTROY:
          result = await this.createDestroy(sourceBranchId, staffId, items, status);
          break;
        default:
          throw new Error(`Loại giao dịch ${type} không được hỗ trợ.`);
      }

      return `Đã import thành công ${items.length} giao dịch với mã: ${result}`;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Lỗi không xác định';
      throw new Error(`Lỗi khi import từ Excel: ${errorMessage}`);
    }
  }
}

export default new InventoryService();
