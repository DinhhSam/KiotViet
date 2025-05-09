import firestore, { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import { Product } from 'firebase/types';
import { ChannelSales } from 'firebase/types/channelSales';
import { Receipt, ReturnReceipt, ReceiptStatus, ReceiptItem } from 'firebase/types/receipt';

import CustomerService from './customerService';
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
      const filteredProducts = products.filter(
        (product) => product.status !== ReceiptStatus.RETURNED
      );

      return filteredProducts;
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

  async returnReceipt(receiptData: Partial<ReturnReceipt>): Promise<string> {
    try {
      if (!receiptData.receiptId || !receiptData.branchId || !receiptData.items) {
        throw new Error('ID hoá đơn, ID chi nhánh và danh sách sản phẩm trả không được để trống');
      }

      // Lấy thông tin hóa đơn hiện tại
      const currentReceipt = await this.getReceiptById(receiptData.branchId, receiptData.receiptId);
      if (!currentReceipt) {
        throw new Error('Không tìm thấy hoá đơn');
      }

      // Kiểm tra số lượng trả không được vượt quá số lượng mua
      receiptData.items.forEach((returnItem) => {
        const originalItem = currentReceipt.items.find(
          (item) => item.productId === returnItem.productId
        );
        if (!originalItem) {
          throw new Error(`Sản phẩm ${returnItem.productId} không tồn tại trong hoá đơn gốc`);
        }
        if (returnItem.quantity > originalItem.quantity) {
          throw new Error(
            `Số lượng trả của sản phẩm ${returnItem.productId} không được vượt quá số lượng mua (${originalItem.quantity})`
          );
        }
      });

      // Bắt đầu transaction để đảm bảo tính nhất quán
      await firestore().runTransaction(async (transaction) => {
        // Cập nhật số lượng tồn kho cho từng sản phẩm
        for (const returnItem of receiptData.items as ReceiptItem[]) {
          const productRef = firestore()
            .collection(COLLECTIONS.PRODUCTS)
            .doc(receiptData.branchId)
            .collection(COLLECTIONS.PRODUCTS)
            .doc(returnItem.productId);

          const productDoc = await transaction.get(productRef);
          if (!productDoc.exists) {
            throw new Error(`Không tìm thấy sản phẩm có ID: ${returnItem.productId}`);
          }

          // Cập nhật số lượng tồn kho
          transaction.update(productRef, {
            'inventory.current': firestore.FieldValue.increment(returnItem.quantity),
          });
        }

        // Tạo hoá đơn trả hàng mới
        const returnRef = firestore()
          .collection(COLLECTIONS.RECEIPTS)
          .doc(receiptData.branchId)
          .collection(COLLECTIONS.RETURNS)
          .doc();

        transaction.set(returnRef, {
          id: returnRef.id,
          receiptId: receiptData.receiptId,
          branchId: receiptData.branchId,
          items: receiptData.items,
          status: ReceiptStatus.RETURNED,
          createdAt: firestore.FieldValue.serverTimestamp(),
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
      });
      await CustomerService.updateCustomerPurchases(
        receiptData.customerId!,
        receiptData.paymentInfo?.total!,
        true,
        receiptData.updatedBy!,
        receiptData.branchId!
      );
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
        .collection(COLLECTIONS.RETURNS)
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

  async filterByUI(
    branchId: string,
    filters: {
      timeRange?: { from: Date; to: Date };
      status?: string[];
      paymentMethod?: string[];
      creator?: string[];
      seller?: string[];
      salesChannel?: string[];
    }
  ): Promise<Receipt[]> {
    try {
      const collectionRef = firestore()
        .collection(COLLECTIONS.RECEIPTS)
        .doc(branchId)
        .collection(COLLECTIONS.RECEIPTS);

      let query: FirebaseFirestoreTypes.Query = collectionRef;

      if (filters.timeRange) {
        query = query.where('createdAt', '>=', filters.timeRange.from);
        query = query.where('createdAt', '<=', filters.timeRange.to);
      }

      if (filters.status && filters.status.length > 0) {
        query = query.where('status', 'in', filters.status);
      }

      if (filters.paymentMethod) {
        query = query.where('paymentMethod', '==', filters.paymentMethod);
      }

      if (filters.creator) {
        query = query.where('creator', '==', filters.creator);
      }

      if (filters.seller) {
        query = query.where('seller', '==', filters.seller);
      }

      if (filters.salesChannel) {
        query = query.where('salesChannel', '==', filters.salesChannel);
      }

      const snapshot = await query.get();
      const receipts: Receipt[] = [];
      snapshot.forEach((doc) => {
        if (doc.exists) {
          receipts.push(doc.data() as Receipt);
        }
      });

      return receipts;
    } catch (error) {
      console.error('Lỗi khi lọc hoá đơn:', error);
      throw new Error('Lỗi khi lọc hoá đơn: ' + (error as Error).message);
    }
  }
}

export default new ReceiptService();
