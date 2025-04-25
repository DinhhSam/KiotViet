import * as XLSX from 'xlsx';
import { setDocument, queryCollection, updateDocument, addDocument } from './firestoreService';
import { Product } from 'firebase/types';
import { InventoryTransaction, InventoryTransactionDraft, InventoryTransactionStatus, InventoryTransactionType } from 'firebase/types/inventory-transactions.ts';
import COLLECTIONS from 'firebase/collectionNames';

class InventoryService {
  // Tạo mã phiếu tự động (e.g., CH001-1, CH001-2)
  private async generateTransactionCode(type: InventoryTransactionType, itemIndex: number): Promise<string> {
    const prefix = type === InventoryTransactionType.TRANSFER
      ? 'CH'
      : type === InventoryTransactionType.CHECK
      ? 'KK'
      : 'XH';
    const transactions = await queryCollection<InventoryTransaction>(
      COLLECTIONS.INVENTORY_TRANSACTIONS,
      [{ field: 'type', operator: '==', value: type }]
    );
    const count = transactions.length + 1;
    const baseCode = `${prefix}${count.toString().padStart(3, '0')}`; // e.g., CH001
    return `${baseCode}-${itemIndex}`; // e.g., CH001-1, CH001-2
  }

  // Lấy thông tin sản phẩm
  private async getProduct(productId: string): Promise<Product> {
    const products = await queryCollection<Product>(COLLECTIONS.PRODUCTS, [
      { field: 'id', operator: '==', value: productId },
    ]);
    if (!products.length) {
      throw new Error(`Product with ID ${productId} not found`);
    }
    return products[0];
  }

  // Kiểm tra và cập nhật BranchInventories
  private async updateBranchInventory(
    branchId: string,
    productId: string,
    quantityChange: number,
    isIncrement: boolean
  ): Promise<void> {
    const inventories = await queryCollection<BranchInventory>(
      COLLECTIONS.BRANCH_INVENTORIES,
      [
        { field: 'branchId', operator: '==', value: branchId },
        { field: 'productId', operator: '==', value: productId },
      ]
    );

    if (inventories.length > 0) {
      const inventory = inventories[0];
      const currentStock = inventory.stock;
      const newStock = isIncrement
        ? currentStock + quantityChange
        : currentStock - quantityChange;

      if (newStock < 0) {
        throw new Error(`Not enough stock for product ${productId} in branch ${branchId}`);
      }

      await updateDocument(COLLECTIONS.BRANCH_INVENTORIES, inventory.id, {
        stock: newStock,
        lastUpdated: new Date(),
      });
    } else if (isIncrement) {
      await addDocument(COLLECTIONS.BRANCH_INVENTORIES, {
        branchId,
        productId,
        stock: quantityChange,
        lastUpdated: new Date(),
      });
    } else {
      throw new Error(`Inventory not found for product ${productId} in branch ${branchId}`);
    }
  }

  // Tạo phiếu chuyển hàng (Lưu tạm hoặc Hoàn thành)
  async createTransfer(
    sourceBranchId: string,
    destinationBranchId: string,
    staffId: string,
    items: InventoryTransactionDraft[],
    status: InventoryTransactionStatus
  ): Promise<string> {
    const createdAt = new Date();
    const baseCode = await this.generateTransactionCode(InventoryTransactionType.TRANSFER, 0); // Lấy baseCode: "CH001-0"
    const codePrefix = baseCode.split('-')[0]; // "CH001"

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const product = await this.getProduct(item.productId);

      // Tạo id với hậu tố
      const docId = await this.generateTransactionCode(InventoryTransactionType.TRANSFER, i + 1); // e.g., CH001-1, CH001-2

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
        status,
      };

      // Dùng setDocument để đặt id
      await setDocument(COLLECTIONS.INVENTORY_TRANSACTIONS, docId, transaction);

      if (status === InventoryTransactionStatus.COMPLETED) {
        await this.updateBranchInventory(sourceBranchId, item.productId, item.quantity, false);
        await this.updateBranchInventory(destinationBranchId, item.productId, item.quantity, true);
      }
    }

    return codePrefix; // Trả về "CH001" để hiển thị trên giao diện
  }

  // Tạo phiếu kiểm kho (Lưu tạm hoặc Hoàn thành)
  async createStockCheck(
    branchId: string,
    staffId: string,
    items: InventoryTransactionDraft[],
    status: InventoryTransactionStatus
  ): Promise<string> {
    const createdAt = new Date();
    const baseCode = await this.generateTransactionCode(InventoryTransactionType.CHECK, 0);
    const codePrefix = baseCode.split('-')[0]; // "KK001"

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const product = await this.getProduct(item.productId);

      const docId = await this.generateTransactionCode(InventoryTransactionType.CHECK, i + 1);

      const transaction = {
        id: docId,
        createdAt,
        updatedAt: createdAt,
        productId: item.productId,
        quantity: item.quantity,
        unitCost: product.costPrice,
        type: InventoryTransactionType.CHECK,
        stockBefore: item.stockBefore || 0,
        stockAfter: item.stockAfter || 0,
        discrepancy: (item.stockAfter || 0) - (item.stockBefore || 0),
        branchId,
        staffId,
        relatedBranchIds: [branchId],
        status,
        reason: item.reason,
      };

      await setDocument(COLLECTIONS.INVENTORY_TRANSACTIONS, docId, transaction);

      if (status === InventoryTransactionStatus.COMPLETED && item.stockAfter !== undefined) {
        const inventories = await queryCollection<BranchInventory>(
          COLLECTIONS.BRANCH_INVENTORIES,
          [
            { field: 'branchId', operator: '==', value: branchId },
            { field: 'productId', operator: '==', value: item.productId },
          ]
        );

        if (inventories.length > 0) {
          const inventory = inventories[0];
          await updateDocument(COLLECTIONS.BRANCH_INVENTORIES, inventory.id, {
            stock: item.stockAfter,
            lastUpdated: new Date(),
          });
        } else {
          await addDocument(COLLECTIONS.BRANCH_INVENTORIES, {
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

  // Tạo phiếu xuất hủy (Lưu tạm hoặc Hoàn thành)
  async createDestroy(
    branchId: string,
    staffId: string,
    items: InventoryTransactionDraft[],
    status: InventoryTransactionStatus
  ): Promise<string> {
    const createdAt = new Date();
    const baseCode = await this.generateTransactionCode(InventoryTransactionType.DESTROY, 0);
    const codePrefix = baseCode.split('-')[0]; // "XH001"

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const product = await this.getProduct(item.productId);

      const docId = await this.generateTransactionCode(InventoryTransactionType.DESTROY, i + 1);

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
        relatedBranchIds: [branchId],
        status,
        reason: item.reason,
      };

      await setDocument(COLLECTIONS.INVENTORY_TRANSACTIONS, docId, transaction);

      if (status === InventoryTransactionStatus.COMPLETED) {
        await this.updateBranchInventory(branchId, item.productId, item.quantity, false);
      }
    }

    return codePrefix;
  }

  // Hoàn thành phiếu (từ DRAFT thành COMPLETED)
  async completeTransaction(codePrefix: string): Promise<void> {
    // Truy vấn các document có id bắt đầu bằng codePrefix (e.g., CH001-1, CH001-2)
    const transactions = await queryCollection<InventoryTransaction>(
      COLLECTIONS.INVENTORY_TRANSACTIONS,
      [
        { field: 'id', operator: '>=', value: `${codePrefix}-` },
        { field: 'id', operator: '<=', value: `${codePrefix}-\uf8ff` },
        { field: 'status', operator: '==', value: InventoryTransactionStatus.DRAFT },
      ]
    );

    if (!transactions.length) {
      throw new Error(`No draft transactions found for code ${codePrefix}`);
    }

    for (const transaction of transactions) {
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
      } else if (transaction.type === InventoryTransactionType.CHECK) {
        const inventories = await queryCollection<BranchInventory>(
          COLLECTIONS.BRANCH_INVENTORIES,
          [
            { field: 'branchId', operator: '==', value: transaction.branchId },
            { field: 'productId', operator: '==', value: transaction.productId },
          ]
        );

        if (inventories.length > 0) {
          const inventory = inventories[0];
          await updateDocument(COLLECTIONS.BRANCH_INVENTORIES, inventory.id, {
            stock: transaction.stockAfter,
            lastUpdated: new Date(),
          });
        } else {
          await addDocument(COLLECTIONS.BRANCH_INVENTORIES, {
            branchId: transaction.branchId,
            productId: transaction.productId,
            stock: transaction.stockAfter,
            lastUpdated: new Date(),
          });
        }
      } else if (transaction.type === InventoryTransactionType.DESTROY) {
        await this.updateBranchInventory(
          transaction.branchId!,
          transaction.productId,
          transaction.quantity,
          false
        );
      }

      await updateDocument(COLLECTIONS.INVENTORY_TRANSACTIONS, transaction.id, {
        status: InventoryTransactionStatus.COMPLETED,
        updatedAt: new Date(),
      });
    }
  }

  // Thêm sản phẩm từ file Excel
  async parseExcelFile(file: File, type: InventoryTransactionType): Promise<InventoryTransactionDraft[]> {
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(sheet);

    const items: InventoryTransactionDraft[] = [];

    for (const row of jsonData as any[]) {
      const productId = row['Mã hàng'] || row['MaHang'];
      const quantity = Number(row['Số lượng'] || row['SoLuong']) || 0;
      const stockBefore = type === InventoryTransactionType.CHECK ? Number(row['Tồn kho'] || row['TonKho']) || 0 : undefined;
      const stockAfter = type === InventoryTransactionType.CHECK ? Number(row['Thực tế'] || row['ThucTe']) || 0 : undefined;
      const reason = row['Lý do'] || row['LyDo'] || undefined;

      if (!productId || quantity <= 0) {
        continue; // Bỏ qua dòng không hợp lệ
      }

      const product = await this.getProduct(productId);
      const item: InventoryTransactionDraft = {
        productId,
        quantity,
        unitCost: product.costPrice,
        stockBefore,
        stockAfter,
        reason,
      };

      items.push(item);
    }

    return items;
  }
}

export default InventoryService;