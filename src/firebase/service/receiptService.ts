import firestore from '@react-native-firebase/firestore';
import { Receipt } from 'firebase/types/receipt';

import COLLECTIONS from '../collectionNames';

class ReceiptService {
  async createReceipt(receipt: Receipt): Promise<Receipt | null | string> {
    try {
      if (!receipt) {
        throw new Error('Dữ liệu hoá đơn không được để trống');
      }

      if (!receipt.branchId || typeof receipt.branchId !== 'string') {
        throw new Error('Chi nhánh hoá đơn không hợp lệ');
      }

      const receiptId = firestore().collection(COLLECTIONS.PRODUCTS).doc().id;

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

  async deleteProduct(receiptData: Partial<Receipt>): Promise<string> {
    try {
      await firestore()
        .collection(COLLECTIONS.RECEIPTS)
        .doc(receiptData.branchId)
        .collection(COLLECTIONS.RECEIPTS)
        .doc(receiptData.id)
        .delete();
      return 'Xóa hoá đơn thành công';
    } catch (error) {
      console.error('>>>>>Receipt Service 115: ', error);
      throw new Error('Lỗi khi xoá hoá đơn ', error as Error);
    }
  }
}

export default new ReceiptService();
