import firestore, { FirebaseFirestoreTypes, Timestamp } from '@react-native-firebase/firestore';
import { ImportOrder, ImportOrderStatus } from 'firebase/types/import-order';
import { Supplier } from 'firebase/types/supplier';

import COLLECTIONS from '../collectionNames';

class SupplierService {
  // Create new supplier
  async createSupplier(supplier: Supplier): Promise<string> {
    try {
      if (!supplier.name) {
        throw new Error('Tên nhà cung cấp không được để trống');
      }

      if (!supplier.branch) {
        throw new Error('Chi nhánh không được để trống');
      }

      const supplierId = firestore()
        .collection(COLLECTIONS.SUPPLY)
        .doc(supplier.branch)
        .collection(COLLECTIONS.SUPPLIERS)
        .doc().id;

      const mSupplier = {
        id: supplierId,
        ...supplier,
        code: `SUPPLIER${await this.getAllSuppliers(supplier.branch).then((suppliers) => suppliers.length + 1)}`,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      };

      await firestore()
        .collection(COLLECTIONS.SUPPLY)
        .doc(mSupplier.branch)
        .collection(COLLECTIONS.SUPPLIERS)
        .doc(supplierId)
        .set(mSupplier);

      return supplierId;
    } catch (error) {
      console.log('Supplier service - createSupplier:', error);
      throw new Error('Lỗi khi tạo nhà cung cấp: ' + (error as Error).message);
    }
  }

  // Get all suppliers
  async getAllSuppliers(branchId: string): Promise<Supplier[]> {
    try {
      const suppliers: Supplier[] = [];
      const snapshot = await firestore()
        .collection(COLLECTIONS.SUPPLY)
        .doc(branchId)
        .collection(COLLECTIONS.SUPPLIERS)
        .get();

      snapshot.forEach((doc) => {
        if (doc.exists) {
          suppliers.push(doc.data() as Supplier);
        }
      });

      return suppliers;
    } catch (error) {
      console.error('Supplier service - getAllSuppliers:', error);
      throw new Error('Lỗi khi lấy danh sách nhà cung cấp: ' + (error as Error).message);
    }
  }

  // Get supplier by ID
  async getSupplierById(supplier: Supplier): Promise<Supplier | null> {
    try {
      const doc = await firestore()
        .collection(COLLECTIONS.SUPPLY)
        .doc(supplier.branch)
        .collection(COLLECTIONS.SUPPLIERS)
        .doc(supplier.id)
        .get();

      if (doc.exists) {
        return doc.data() as Supplier;
      }
      return null;
    } catch (error) {
      console.error('Supplier service - getSupplierById:', error);
      throw new Error('Lỗi khi lấy thông tin nhà cung cấp: ' + (error as Error).message);
    }
  }

  // Update supplier
  async updateSupplier(supplierData: Partial<Supplier>): Promise<string> {
    try {
      if (!supplierData.id) {
        throw new Error('ID nhà cung cấp không được để trống');
      }

      await firestore()
        .collection(COLLECTIONS.SUPPLY)
        .doc(supplierData.branch)
        .collection(COLLECTIONS.SUPPLIERS)
        .doc(supplierData.id)
        .update({
          ...supplierData,
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });

      return 'Cập nhật nhà cung cấp thành công';
    } catch (error) {
      console.error('Supplier service - updateSupplier:', error);
      throw new Error('Lỗi khi cập nhật nhà cung cấp: ' + (error as Error).message);
    }
  }

  // Delete supplier
  async deleteSupplier(branchId: string, supplierId: string): Promise<string> {
    try {
      await firestore()
        .collection(COLLECTIONS.SUPPLY)
        .doc(branchId)
        .collection(COLLECTIONS.SUPPLIERS)
        .doc(supplierId)
        .delete();

      return 'Xóa nhà cung cấp thành công';
    } catch (error) {
      console.error('Supplier service - deleteSupplier:', error);
      throw new Error('Lỗi khi xóa nhà cung cấp: ' + (error as Error).message);
    }
  }

  // Search suppliers by name or code
  async searchSuppliers(
    branchId: string,
    searchText: string,
    status?: string,
    totalPurchaseFrom?: number,
    totalPurchaseTo?: number,
    currentDebtFrom?: number,
    currentDebtTo?: number
  ): Promise<Supplier[]> {
    try {
      const suppliers: Supplier[] = [];
      let query = firestore()
        .collection(COLLECTIONS.SUPPLY)
        .doc(branchId)
        .collection(COLLECTIONS.SUPPLIERS)
        .where('name', '>=', searchText)
        .where('name', '<=', searchText + '\uf8ff');

      if (status) {
        query = query.where('status', '==', status);
      }

      if (totalPurchaseFrom !== undefined) {
        query = query.where('totalPurchase', '>=', totalPurchaseFrom);
      }

      if (totalPurchaseTo !== undefined) {
        query = query.where('totalPurchase', '<=', totalPurchaseTo);
      }

      if (currentDebtFrom !== undefined) {
        query = query.where('currentDebt', '>=', currentDebtFrom);
      }

      if (currentDebtTo !== undefined) {
        query = query.where('currentDebt', '<=', currentDebtTo);
      }

      const snapshot = await query.get();

      snapshot.forEach((doc) => {
        if (doc.exists) {
          suppliers.push(doc.data() as Supplier);
        }
      });

      return suppliers;
    } catch (error) {
      console.error('Supplier service - searchSuppliers:', error);
      throw new Error('Lỗi khi tìm kiếm nhà cung cấp: ' + (error as Error).message);
    }
  }

  // Import order from supplier and update inventory
  async importOrder(orderData: ImportOrder): Promise<string> {
    try {
      if (!orderData.supplierName || !orderData.branchId) {
        throw new Error('Nhà cung cấp hoặc chi nhánh không được để trống');
      }

      if (!orderData.items || orderData.items.length === 0) {
        throw new Error('Danh sách sản phẩm không được để trống');
      }

      // Kiểm tra tồn tại của sản phẩm và cập nhật tồn kho
      const productUpdates = orderData.items.map(async (item) => {
        const productRef = firestore()
          .collection(COLLECTIONS.PRODUCTS)
          .doc(orderData.branchId)
          .collection(COLLECTIONS.PRODUCTS)
          .doc(item.productId);

        const productDoc = await productRef.get();
        if (!productDoc.exists) {
          throw new Error(
            `LỖI: ĐƠN NHẬP HÀNG Không tìm thấy sản phẩm có ID: ${item.productId}, vui lòng tạo Product mới`
          );
        }

        // Cập nhật số lượng tồn kho
        await productRef.update({
          'inventory.current': firestore.FieldValue.increment(item.quantity),
        });
      });

      // Chờ tất cả cập nhật hoàn tất
      await Promise.all(productUpdates);

      // Tạo đơn nhập hàng
      const importId = firestore()
        .collection(COLLECTIONS.SUPPLY)
        .doc(orderData.branchId)
        .collection(COLLECTIONS.IMPORTS)
        .doc().id;

      const importCode = `ORDER_${(await this.getAllImport(orderData.branchId)).length}`;

      const importOrder = {
        id: importId,
        orderCode: importCode,
        total: orderData.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
        ...orderData,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      };

      await firestore()
        .collection(COLLECTIONS.SUPPLY)
        .doc(orderData.branchId)
        .collection(COLLECTIONS.IMPORTS)
        .doc(importId)
        .set(importOrder);

      return importId;
    } catch (error) {
      console.log('Supplier service - importOrder:', error);
      throw new Error('Lỗi khi nhập hàng: ' + (error as Error).message);
    }
  }

  async updateImportOrder(orderData: ImportOrder): Promise<string> {
    try {
      if (!orderData.supplierName || !orderData.branchId) {
        throw new Error('Nhà cung cấp hoặc chi nhánh không được để trống');
      }

      if (!orderData.items || orderData.items.length === 0) {
        throw new Error('Danh sách sản phẩm không được để trống');
      }

      const importDoc = await firestore()
        .collection(COLLECTIONS.SUPPLY)
        .doc(orderData.branchId)
        .collection(COLLECTIONS.IMPORTS)
        .doc(orderData.id)
        .get();

      if (!importDoc.exists) {
        throw new Error(`Không tìm thấy đơn nhập hàng có ID: ${orderData.id}`);
      }

      const importOrder = {
        ...orderData,
        status: ImportOrderStatus.IMPORTED,
        updatedAt: firestore.FieldValue.serverTimestamp(),
      };

      await firestore()
        .collection(COLLECTIONS.SUPPLY)
        .doc(orderData.branchId)
        .collection(COLLECTIONS.IMPORTS)
        .doc(orderData.id)
        .update(importOrder);

      return orderData.id || 'Cập nhập thành công';
    } catch (error) {
      console.log('Supplier service - updateImportOrder:', error);
      throw new Error('Lỗi khi cập nhật đơn nhập hàng: ' + (error as Error).message);
    }
  }

  // Return order to supplier and update inventory
  async importReturn(returnData: ImportOrder): Promise<string> {
    try {
      if (!returnData.supplierName || !returnData.branchId) {
        throw new Error('Nhà cung cấp và chi nhánh không được để trống');
      }

      if (!returnData.returnBy) {
        throw new Error('Người trả không được để trống');
      }

      // Kiểm tra và cập nhật tồn kho
      const productUpdates = returnData.items.map(async (item) => {
        const productRef = firestore()
          .collection(COLLECTIONS.PRODUCTS)
          .doc(returnData.branchId)
          .collection(COLLECTIONS.PRODUCTS)
          .doc(item.productId);

        const productDoc = await productRef.get();
        if (!productDoc.exists) {
          throw new Error(`Không tìm thấy sản phẩm có ID: ${item.productId}`);
        }

        // Kiểm tra số lượng tồn kho
        const currentInventory = productDoc.data()?.inventory?.current || 0;
        if (currentInventory < item.quantity) {
          throw new Error(`Sản phẩm ${item.productId} không đủ số lượng để trả`);
        }

        // Cập nhật số lượng tồn kho
        await productRef.update({
          'inventory.current': firestore.FieldValue.increment(-item.quantity),
        });
      });

      // Chờ tất cả cập nhật hoàn tất
      await Promise.all(productUpdates);

      // Lưu đơn trả hàng mới vào Firestore
      await firestore()
        .collection(COLLECTIONS.SUPPLY)
        .doc(returnData.branchId)
        .collection(COLLECTIONS.IMPORTS)
        .doc(returnData.id)
        .set({
          ...returnData,
          status: ImportOrderStatus.RETURN,
          createdAt: returnData.createdAt || firestore.FieldValue.serverTimestamp(),
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });

      return returnData.id as string;
    } catch (error) {
      console.error('Supplier service - importReturn:', error);
      throw new Error('Lỗi khi trả hàng: ' + (error as Error).message);
    }
  }

  // Get all import orders
  async getAllImport(branchId: string): Promise<ImportOrder[]> {
    try {
      const importOrders: ImportOrder[] = [];
      const snapshot = await firestore()
        .collection(COLLECTIONS.SUPPLY)
        .doc(branchId)
        .collection(COLLECTIONS.IMPORTS)
        .where('status', '==', ImportOrderStatus.IMPORTED)
        .get();

      snapshot.forEach((doc) => {
        if (doc.exists) {
          importOrders.push(doc.data() as ImportOrder);
        }
      });

      return importOrders;
    } catch (error) {
      console.error('Supplier service - getAllImport:', error);
      throw new Error('Lỗi khi lấy danh sách đơn nhập hàng: ' + (error as Error).message);
    }
  }

  // Get all return orders
  async getAllReturn(branchId: string): Promise<ImportOrder[]> {
    try {
      const returnOrders: ImportOrder[] = [];
      const snapshot = await firestore()
        .collection(COLLECTIONS.SUPPLY)
        .doc(branchId)
        .collection(COLLECTIONS.IMPORTS)
        .where('status', '==', ImportOrderStatus.RETURN)
        .get();

      snapshot.forEach((doc) => {
        if (doc.exists) {
          returnOrders.push(doc.data() as ImportOrder);
        }
      });

      return returnOrders;
    } catch (error) {
      console.error('Supplier service - getAllReturn:', error);
      throw new Error('Lỗi khi lấy danh sách đơn trả hàng: ' + (error as Error).message);
    }
  }

  async filterOrder(
    branchId: string,
    filters: {
      status?: ImportOrderStatus[];
      dateRange?: { from: Date; to: Date };
      createdBy?: string[];
      returnBy?: string[];
      supplierIds?: string[];
    }
  ): Promise<ImportOrder[]> {
    try {
      const orders: ImportOrder[] = [];
      let query = firestore()
        .collection(COLLECTIONS.SUPPLY)
        .doc(branchId)
        .collection(
          COLLECTIONS.IMPORTS
        ) as FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData>;

      // Lọc theo trạng thái (dùng toán tử `in` đầu tiên và duy nhất)
      if (filters.status && filters.status.length > 0) {
        query = query.where('status', 'in', filters.status);
      }

      // Lọc theo thời gian tạo (toán tử phạm vi)
      if (filters.dateRange) {
        query = query.where('createdAt', '>=', filters.dateRange.from);
        query = query.where('createdAt', '<=', filters.dateRange.to);
      }

      // Lọc theo nhà cung cấp (sử dụng client-side filtering nếu cần nhiều `in`)
      if (filters.supplierIds && filters.supplierIds.length > 0) {
        query = query.where('supplierId', 'in', filters.supplierIds);
      }

      // Thực hiện truy vấn Firestore
      const snapshot = await query.get();

      // Lấy tất cả dữ liệu từ Firestore
      snapshot.forEach((doc) => {
        if (doc.exists) {
          const data = doc.data();
          if (data.createdAt && data.createdAt instanceof Timestamp) {
            data.createdAt = data.createdAt.toDate();
          }
          if (data.updatedAt && data.updatedAt instanceof Timestamp) {
            data.updatedAt = data.updatedAt.toDate();
          }
          orders.push(data as ImportOrder);
        }
      });

      // Lọc phía client cho các trường `createdBy` và `returnBy`
      let filteredOrders = orders;

      // Lọc theo người tạo
      if (filters.createdBy && filters.createdBy.length > 0) {
        filteredOrders = filteredOrders.filter((order) =>
          filters.createdBy.includes(order.createdBy)
        );
      }

      // Lọc theo người trả hàng
      if (filters.returnBy && filters.returnBy.length > 0) {
        filteredOrders = filteredOrders.filter((order) =>
          filters.returnBy.includes(order.returnBy)
        );
      }

      return filteredOrders;
    } catch (error) {
      console.error('Supplier service - filterOrder:', error);
      throw new Error('Lỗi khi lọc đơn hàng: ' + (error as Error).message);
    }
  }
}

export default new SupplierService();
