import firestore from '@react-native-firebase/firestore';
import { Product } from 'firebase/types';
import { ChannelSales } from 'firebase/types/channelSales';
import { Receipt, ReceiptStatus } from 'firebase/types/receipt';

import COLLECTIONS from '../collectionNames';

class ReceiptService {
  async createReceipt(receipt: Receipt): Promise<string> {
    try {
      if (!receipt) {
        throw new Error('Dữ liệu hoá đơn không được để trống');
      }

      if (!receipt.branchId || typeof receipt.branchId !== 'string') {
        throw new Error('Chi nhánh hoá đơn không hợp lệ');
      }

      if (!receipt.items || !Array.isArray(receipt.items) || receipt.items.length === 0) {
        throw new Error('Danh sách sản phẩm không hợp lệ');
      }

      // Kiểm tra tồn kho cho tất cả sản phẩm trước khi tạo hoá đơn
      const inventoryChecks = await Promise.all(
        receipt.items.map(async (item) => {
          const productRef = firestore()
            .collection(COLLECTIONS.PRODUCTS)
            .doc(receipt.branchId)
            .collection(COLLECTIONS.PRODUCTS)
            .doc(item.productId);

          const productDoc = await productRef.get();
          if (!productDoc.exists) {
            throw new Error(`Không tìm thấy sản phẩm có ID: ${item.productId}`);
          }

          const productData = productDoc.data() as Product;
          const currentInventory = productData?.inventory?.current || 0;

          if (currentInventory < item.quantity) {
            throw new Error(
              `Sản phẩm ${productData.name} không đủ số lượng trong kho. Tồn kho: ${currentInventory}`
            );
          }

          return {
            ref: productRef,
            quantity: item.quantity,
          };
        })
      );

      // Tạo ID cho hoá đơn mới
      const receiptId = firestore().collection(COLLECTIONS.RECEIPTS).doc().id;

      const mReceipt = {
        id: receiptId,
        ...receipt,
        status: ReceiptStatus.PENDING,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      };

      // Cập nhật số lượng tồn kho cho từng sản phẩm
      await Promise.all(
        inventoryChecks.map(async ({ ref, quantity }) => {
          await ref.update({
            'inventory.current': firestore.FieldValue.increment(-quantity),
          });
        })
      );

      // Tạo hoá đơn sau khi đã kiểm tra và cập nhật tồn kho thành công
      const receiptRef = firestore()
        .collection(COLLECTIONS.RECEIPTS)
        .doc(mReceipt.branchId)
        .collection(COLLECTIONS.RECEIPTS)
        .doc(receiptId);

      await receiptRef.set(mReceipt);

      return receiptId;
    } catch (error) {
      console.error('Receipt service - createReceipt: ', error);
      throw new Error('Lỗi khi tạo hoá đơn: ' + (error as Error).message);
    }
  }

  async getAllReceipts(branchId: string): Promise<Receipt[]> {
    try {
      if (!branchId) {
        throw new Error('branchId không được để trống');
      }

      const receiptRef = firestore().collection(COLLECTIONS.RECEIPTS).doc(branchId);

      // Lấy tất cả subcollections bằng cách sử dụng collection() thay vì getCollections()
      const products: Receipt[] = [];

      // Lấy danh sách tất cả các subcollections
      const snapshot = await receiptRef.collection(COLLECTIONS.RECEIPTS).get();

      // Duyệt qua từng document trong collection
      snapshot.forEach((doc) => {
        if (doc.exists) {
          products.push(doc.data() as Receipt);
        }
      });

      return products;
    } catch (error) {
      console.log('>>> Receipt service 64: ', error);
      throw new Error('Lỗi khi lấy hoá đơn: ', error as Error);
    }
  }

  async getReceiptById(branchId: string, receiptId: string): Promise<Receipt | null> {
    try {
      const doc = await firestore()
        .collection(COLLECTIONS.RECEIPTS)
        .doc(branchId)
        .collection(COLLECTIONS.RECEIPTS)
        .doc(receiptId)
        .get();
      if (doc.exists) {
        return doc.data() as Receipt;
      }
      return null;
    } catch (error) {
      console.error('Receipt Service 82:', error);
      throw new Error('Lỗi khi lấy hoá đơn ', error as Error);
    }
  }

  async updateReceipt(receiptData: Partial<Receipt>): Promise<string> {
    try {
      await firestore()
        .collection(COLLECTIONS.RECEIPTS)
        .doc(receiptData.branchId)
        .collection(COLLECTIONS.RECEIPTS)
        .doc(receiptData.id)
        .update({
          ...receiptData,
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
      return 'Cập nhật hoá đơn thành công';
    } catch (error) {
      console.error('>>>>>Receipt Service 100: ', error);
      throw new Error('Lỗi khi cập nhập hoá đơn ', error as Error);
    }
  }

  async returnReceipt(receiptData: Partial<Receipt>): Promise<string> {
    try {
      if (!receiptData.id || !receiptData.branchId) {
        throw new Error('ID hoá đơn và ID chi nhánh không được để trống');
      }

      // Lấy thông tin hóa đơn hiện tại
      const currentReceipt = await this.getReceiptById(receiptData.branchId, receiptData.id);
      if (!currentReceipt) {
        throw new Error('Không tìm thấy hoá đơn');
      }

      // Cập nhật số lượng tồn kho cho từng sản phẩm
      const productUpdates = currentReceipt.items.map(async (product) => {
        const productRef = firestore()
          .collection(COLLECTIONS.PRODUCTS)
          .doc(receiptData.branchId)
          .collection(COLLECTIONS.PRODUCTS)
          .doc(product.productId);

        // Lấy thông tin sản phẩm hiện tại
        const productDoc = await productRef.get();
        if (!productDoc.exists) {
          throw new Error(`Không tìm thấy sản phẩm có ID: ${product.productId}`);
        }

        // Cập nhật số lượng tồn kho
        await productRef.update({
          'inventory.current': firestore.FieldValue.increment(product.quantity),
        });
      });

      // Chờ tất cả các cập nhật sản phẩm hoàn tất
      await Promise.all(productUpdates);

      await this.updateReceipt({
        id: receiptData.id,
        branchId: receiptData.branchId,
        status: ReceiptStatus.RETURNED,
        returnedAt: firestore.FieldValue.serverTimestamp(),
      });

      return 'Trả đơn hàng thành công';
    } catch (error) {
      console.error('Receipt Service - returnReceipt:', error);
      throw new Error('Lỗi khi trả đơn hàng: ' + (error as Error).message);
    }
  }

  async getAllReturnReceipt(branchId: string): Promise<Receipt[]> {
    try {
      if (!branchId) {
        throw new Error('branchId không được để trống');
      }

      const receiptRef = firestore().collection(COLLECTIONS.RECEIPTS).doc(branchId);

      // Lấy tất cả hoá đơn đã trả
      const returnedReceipts: Receipt[] = [];

      // Lấy danh sách hoá đơn và lọc theo trạng thái RETURNED
      const snapshot = await receiptRef
        .collection(COLLECTIONS.RECEIPTS)
        .where('status', '==', ReceiptStatus.RETURNED)
        .get();

      // Duyệt qua từng document trong collection
      snapshot.forEach((doc) => {
        if (doc.exists) {
          returnedReceipts.push(doc.data() as Receipt);
        }
      });

      return returnedReceipts;
    } catch (error) {
      console.log('Receipt service - getAllReturnReceipt:', error);
      throw new Error('Lỗi khi lấy danh sách hoá đơn đã trả: ' + (error as Error).message);
    }
  }

  async createChannelSales(channelSales: ChannelSales): Promise<string> {
    try {
      const docRef = firestore()
        .collection(COLLECTIONS.CHANNEL_SALES)
        .doc(channelSales.branchId)
        .collection(COLLECTIONS.CHANNEL_SALES)
        .doc();
      const newId = docRef.id;
      await docRef.set({
        _id: newId,
        ...channelSales,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });
      return 'Tạo kênh bán thành công';
    } catch (error) {
      console.error('Receipt Service - createChannelSales:', error);
      throw new Error('Lỗi khi tạo kênh bán hàng: ' + (error as Error).message);
    }
  }
}

export default new ReceiptService();
