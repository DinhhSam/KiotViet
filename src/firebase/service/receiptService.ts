import firestore from '@react-native-firebase/firestore';
import { ChannelSales } from 'firebase/types/channelSales';
import { Receipt } from 'firebase/types/receipt';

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

      const receiptId = firestore().collection(COLLECTIONS.RECEIPTS).doc().id;

      const mReceipt = {
        id: receiptId,
        ...receipt,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      };

      const receiptRef = firestore()
        .collection(COLLECTIONS.RECEIPTS)
        .doc(mReceipt.branchId)
        .collection(COLLECTIONS.RECEIPTS)
        .doc(receiptId);

      // Cập nhật số lượng tồn kho cho từng sản phẩm
      const productUpdates = receipt.items.map(async (product) => {
        const productRef = firestore()
          .collection(COLLECTIONS.PRODUCTS)
          .doc(receipt.branchId)
          .collection(COLLECTIONS.PRODUCTS)
          .doc(product.productId);

        // Lấy thông tin sản phẩm hiện tại
        const productDoc = await productRef.get();
        if (!productDoc.exists) {
          throw new Error(`Không tìm thấy sản phẩm có ID: ${product.productId}`);
        }

        // Cập nhật số lượng tồn kho (trừ đi số lượng đã bán)
        await productRef.update({
          'inventory.current': firestore.FieldValue.increment(-product.quantity),
        });
      });

      // Chờ tất cả các cập nhật sản phẩm hoàn tất
      await Promise.all(productUpdates);

      // Tạo hóa đơn sau khi đã cập nhật số lượng tồn kho thành công
      await receiptRef.set(mReceipt);

      return receiptId;
    } catch (error) {
      console.log('>>> Receipt service 36: ', error);
      throw new Error('Lỗi khi tạo hoá đơn: ', error as Error);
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

      // Tạo document mới trong subcollection 'return'
      const returnRef = firestore()
        .collection(COLLECTIONS.RECEIPTS)
        .doc(receiptData.branchId)
        .collection('return')
        .doc(receiptData.id);

      // Lưu thông tin hóa đơn gốc vào document return
      await returnRef.set({
        ...currentReceipt,
        returnedAt: firestore.FieldValue.serverTimestamp(),
        status: 'RETURNED',
      });

      // Xóa hóa đơn gốc
      await firestore()
        .collection(COLLECTIONS.RECEIPTS)
        .doc(receiptData.branchId)
        .collection(COLLECTIONS.RECEIPTS)
        .doc(receiptData.id)
        .delete();

      return 'Trả đơn hàng thành công';
    } catch (error) {
      console.error('Receipt Service - returnReceipt:', error);
      throw new Error('Lỗi khi trả đơn hàng: ' + (error as Error).message);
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
