import firestore, { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import * as FileSystem from 'expo-file-system';
import { Product } from 'firebase/types';
import { ChannelSales } from 'firebase/types/channelSales';
import { Receipt, ReturnReceipt, ReceiptStatus, ReceiptItem } from 'firebase/types/receipt';
import * as XLSX from 'xlsx';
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

      const products: Receipt[] = [];

      const snapshot = await receiptRef.collection(COLLECTIONS.RECEIPTS).get();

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

  async updateReceipt(receiptData: Partial<Receipt> & { updatedBy?: string }): Promise<string> {
    try {
      if (!receiptData.id || !receiptData.branchId) {
        throw new Error('ID hóa đơn và ID chi nhánh là bắt buộc');
      }

      const receiptRef = firestore()
        .collection(COLLECTIONS.RECEIPTS)
        .doc(receiptData.branchId)
        .collection(COLLECTIONS.RECEIPTS)
        .doc(receiptData.id);

      const receiptDoc = await receiptRef.get();
      if (!receiptDoc.exists) {
        throw new Error(`Không tìm thấy hóa đơn với ID: ${receiptData.id}`);
      }

      const currentReceipt = receiptDoc.data() as Receipt;
      if (currentReceipt.status === ReceiptStatus.CANCELLED) {
        throw new Error('Hóa đơn đã hủy, không thể cập nhật');
      }
      if (currentReceipt.status === ReceiptStatus.RETURNED) {
        throw new Error('Hóa đơn đã trả, không thể cập nhật');
      }
      if (currentReceipt.status === ReceiptStatus.PAID && receiptData.items) {
        throw new Error('Hóa đơn đã thanh toán, không thể cập nhật sản phẩm');
      }

      if (receiptData.status) {
        const validStatuses = Object.values(ReceiptStatus);
        if (!validStatuses.includes(receiptData.status as ReceiptStatus)) {
          throw new Error(`Trạng thái không hợp lệ: ${receiptData.status}`);
        }
      }

      const updateData = {
        ...receiptData,
        updatedAt: firestore.FieldValue.serverTimestamp(),
        updatedBy: receiptData.updatedBy || currentReceipt.updatedBy || 'unknown',
      };

      delete updateData.id;
      delete updateData.branchId;

      await receiptRef.update(updateData);

      return 'Cập nhật hóa đơn thành công';
    } catch (error) {
      console.error('Receipt Service - updateReceipt:', error);
      throw new Error('Lỗi khi cập nhật hóa đơn: ' + (error as Error).message);
    }
  }

  async returnReceipt(receiptData: Partial<ReturnReceipt>): Promise<string> {
    try {
      if (!receiptData.receiptId || !receiptData.branchId || !receiptData.items) {
        throw new Error('ID hoá đơn, ID chi nhánh và danh sách sản phẩm trả không được để trống');
      }

      const currentReceipt = await this.getReceiptById(receiptData.branchId, receiptData.receiptId);
      if (!currentReceipt) {
        throw new Error('Không tìm thấy hoá đơn');
      }

      if (currentReceipt.status === ReceiptStatus.CANCELLED) {
        throw new Error('Hóa đơn đã hủy, không thể trả hàng');
      }
      if (currentReceipt.status === ReceiptStatus.RETURNED) {
        throw new Error('Hóa đơn đã trả');
      }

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

      await firestore().runTransaction(async (transaction) => {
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

          transaction.update(productRef, {
            'inventory.current': firestore.FieldValue.increment(returnItem.quantity),
          });
        }

        const receiptRef = firestore()
          .collection(COLLECTIONS.RECEIPTS)
          .doc(receiptData.branchId)
          .collection(COLLECTIONS.RECEIPTS)
          .doc(receiptData.receiptId);

        transaction.update(receiptRef, {
          status: ReceiptStatus.RETURNED,
          updatedAt: firestore.FieldValue.serverTimestamp(),
          returnedAt: firestore.FieldValue.serverTimestamp(),
        });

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
          paymentInfo: {
            ...receiptData.paymentInfo,
          },
          customerId: receiptData.customerId || null,
          updatedBy: receiptData.updatedBy || null,
          createdAt: firestore.FieldValue.serverTimestamp(),
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
      });

      await CustomerService.updateCustomerPurchases(
        receiptData.customerId!,
        receiptData.paymentInfo?.amountDue || receiptData.paymentInfo?.total!,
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

      const returnedReceipts: Receipt[] = [];

      const snapshot = await receiptRef
        .collection(COLLECTIONS.RETURNS)
        .where('status', '==', ReceiptStatus.RETURNED)
        .get();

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
      let receipts: Receipt[] = [];

      if (filters.status?.includes(ReceiptStatus.RETURNED)) {
        const returnsRef = firestore()
          .collection(COLLECTIONS.RECEIPTS)
          .doc(branchId)
          .collection(COLLECTIONS.RETURNS);

        let returnsQuery: FirebaseFirestoreTypes.Query = returnsRef;

        if (filters.timeRange) {
          returnsQuery = returnsQuery.where('createdAt', '>=', filters.timeRange.from);
          returnsQuery = returnsQuery.where('createdAt', '<=', filters.timeRange.to);
        }

        const returnsSnapshot = await returnsQuery.get();
        returnsSnapshot.forEach((doc) => {
          if (doc.exists) {
            receipts.push(doc.data() as Receipt);
          }
        });
      }

      const receiptStatuses =
        filters.status?.filter((status) => status !== ReceiptStatus.RETURNED) || [];
      if (!filters.status || receiptStatuses.length > 0) {
        const receiptsRef = firestore()
          .collection(COLLECTIONS.RECEIPTS)
          .doc(branchId)
          .collection(COLLECTIONS.RECEIPTS);

        let receiptsQuery: FirebaseFirestoreTypes.Query = receiptsRef;

        if (filters.timeRange) {
          receiptsQuery = receiptsQuery.where('createdAt', '>=', filters.timeRange.from);
          receiptsQuery = receiptsQuery.where('createdAt', '<=', filters.timeRange.to);
        }

        if (receiptStatuses.length > 0) {
          receiptsQuery = receiptsQuery.where('status', 'in', receiptStatuses);
        }

        const receiptsSnapshot = await receiptsQuery.get();
        receiptsSnapshot.forEach((doc) => {
          if (doc.exists) {
            receipts.push(doc.data() as Receipt);
          }
        });
      }

      if (filters.paymentMethod && filters.paymentMethod.length > 0) {
        receipts = receipts.filter((receipt) =>
          filters.paymentMethod.includes(
            receipt.paymentInfo?.paymentMethod || receipt.paymentInfo?.method || ''
          )
        );
      }

      if (filters.creator && filters.creator.length > 0) {
        receipts = receipts.filter((receipt) => filters.creator.includes(receipt.createdBy || ''));
      }

      if (filters.seller && filters.seller.length > 0) {
        receipts = receipts.filter((receipt) => filters.seller.includes(receipt.staffId || ''));
      }

      if (filters.salesChannel && filters.salesChannel.length > 0) {
        receipts = receipts.filter((receipt) =>
          filters.salesChannel.includes(receipt.chanelId || '')
        );
      }

      return receipts;
    } catch (error) {
      console.error('Lỗi khi lọc hoá đơn:', error);
      throw new Error('Lỗi khi lọc hoá đơn: ' + (error as Error).message);
    }
  }

  async importExcel(branchId: string, fileUri: string): Promise<string> {
    try {
      if (!branchId) throw new Error('branchId không được để trống');
      if (!fileUri) throw new Error('File Excel không được để trống');

      const base64Data = await FileSystem.readAsStringAsync(fileUri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      const workbook = XLSX.read(base64Data, { type: 'base64' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const receipts = XLSX.utils.sheet_to_json(firstSheet);

      const groupedReceipts = receipts.reduce(
        (acc: any, receipt: any) => {
          const invoiceId = receipt['Mã hóa đơn'];
          if (!invoiceId) {
            console.warn('Bỏ qua dòng dữ liệu không có Mã hóa đơn:', receipt);
            return acc;
          }
          if (!acc[invoiceId]) {
            acc[invoiceId] = [];
          }
          acc[invoiceId].push(receipt);
          return acc;
        },
        {} as Record<string, any[]>
      );

      const validatedReceipts = Object.keys(groupedReceipts).map((invoiceId) => {
        const receiptGroup = groupedReceipts[invoiceId];
        const firstReceipt = receiptGroup[0];

        const receiptLevelFields = ['Mã hóa đơn'];
        receiptLevelFields.forEach((field) => {
          if (!firstReceipt[field]) {
            throw new Error(`Dữ liệu hoá đơn không hợp lệ: Trường ${field} là bắt buộc`);
          }
        });

        receiptGroup.forEach((item: any) => {
          const itemFields = ['Mã hàng', 'Số lượng', 'Đơn giá'];
          itemFields.forEach((field) => {
            if (item[field] === undefined || item[field] === null) {
              throw new Error(
                `Dữ liệu hoá đơn không hợp lệ: Trường ${field} là bắt buộc cho mỗi sản phẩm`
              );
            }
          });
        });

        return {
          id: firstReceipt['Mã hóa đơn'],
          branchId,
          customerId: firstReceipt['Mã khách hàng'] || null,
          items: receiptGroup.map((receipt: any) => ({
            productId: receipt['Mã hàng'],
            productName: receipt['Tên hàng'] || null,
            quantity: Number(receipt['Số lượng']),
            totalPrice:
              receipt['Đơn giá'] && receipt['Số lượng']
                ? Number(receipt['Đơn giá']) * Number(receipt['Số lượng'])
                : null,
            notes: receipt['Ghi chú'] || null,
            discount: {
              type:
                typeof receipt['Giảm giá'] === 'string' && receipt['Giảm giá']?.includes('%')
                  ? 'percent'
                  : 'VND',
              value: receipt['Giảm giá'] ? Number(receipt['Giảm giá']) : 0,
            },
          })),
          paymentInfo: {
            discount: {
              type:
                typeof firstReceipt['Giảm giá hoá đơn'] === 'string' &&
                firstReceipt['Giảm giá hoá đơn']?.includes('%')
                  ? 'percent'
                  : 'VND',
              value: Number(firstReceipt['Giảm giá hóa đơn']) || 0,
            },
            total: Number(firstReceipt['Tổng tiền']) || 0,
            amountDue: (() => {
              const total = Number(firstReceipt['Tổng tiền']) || 0;
              const discountValue = Number(firstReceipt['Giảm giá hóa đơn']) || 0;
              const discountType = typeof firstReceipt['Giảm giá hoá đơn'] === 'string' &&
                firstReceipt['Giảm giá hoá đơn']?.includes('%') ? 'percent' : 'VND';
              
              return discountType === 'percent' 
                ? total - (total * discountValue / 100)
                : total - discountValue;
            })(),
            paymentMethod: firstReceipt['Phương thức thanh toán'] || null,
          },
          noted: firstReceipt['Ghi chú'] || null,
          createdAt: firstReceipt['Thời gian']
            ? typeof firstReceipt['Thời gian'] === 'number'
              ? new Date((firstReceipt['Thời gian'] - 25569) * 86400 * 1000)
              : new Date(firstReceipt['Thời gian'].toString().split('/').reverse().join('-'))
            : new Date(),
          updatedAt: firestore.FieldValue.serverTimestamp(),
          createdBy: firstReceipt['Người bán'] || null,
          updatedBy: firstReceipt['Người cập nhật'] || null,
          chanelId: firstReceipt['Mã kênh bán'] || null,
          chanelName: firstReceipt['Kênh bán'] || null,
          status: ReceiptStatus.PAID,
        };
      });

      const batch = firestore().batch();
      validatedReceipts.forEach((receipt) => {
        const receiptRef = firestore()
          .collection(COLLECTIONS.RECEIPTS)
          .doc(branchId)
          .collection(COLLECTIONS.RECEIPTS)
          .doc(receipt.id);
        batch.set(receiptRef, receipt);
      });

      await batch.commit();

      return `Đã import thành công ${validatedReceipts.length} hoá đơn`;
    } catch (error: any) {
      throw new Error('Lỗi khi import file Excel: ' + error.message);
    }
  }

  async payReceipt(receipt: Receipt): Promise<string> {
    try {
      if (!receipt || !receipt.id || !receipt.branchId) {
        throw new Error('Thông tin hoá đơn không hợp lệ');
      }

      const receiptRef = firestore()
        .collection(COLLECTIONS.RECEIPTS)
        .doc(receipt.branchId)
        .collection(COLLECTIONS.RECEIPTS)
        .doc().id;
      const receiptDate = {
        id: receiptRef,
        ...receipt,
        status: ReceiptStatus.PAID,
        updatedAt: firestore.FieldValue.serverTimestamp(),
        createby: receipt.createdBy,
      };
      await firestore()
        .collection(COLLECTIONS.RECEIPTS)
        .doc(receipt.branchId)
        .collection(COLLECTIONS.RECEIPTS)
        .doc(receiptRef)
        .set(receiptDate);

      if (receipt.customerId && receipt.paymentInfo?.amountDue) {
        await CustomerService.updateCustomerPurchases(
          receipt.customerId,
          receipt.paymentInfo.amountDue, // Sử dụng amountDue thay vì total
          false,
          receipt.updatedBy || '',
          receipt.branchId
        );
      }

      return 'Thanh toán hoá đơn thành công';
    } catch (error) {
      console.error('Receipt Service - payReceipt:', error);
      throw new Error('Lỗi khi thanh toán hoá đơn: ' + (error as Error).message);
    }
  }
}

export default new ReceiptService();
