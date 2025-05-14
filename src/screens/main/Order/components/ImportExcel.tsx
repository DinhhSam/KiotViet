import React from 'react';
import { Alert, Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as XLSX from 'xlsx';
import * as FileSystem from 'expo-file-system';
import RNFS from 'react-native-fs';
import { Block, Text } from '@components';
import { TouchableOpacity } from 'react-native';
import Fontisto from '@expo/vector-icons/Fontisto';
import firestore from '@react-native-firebase/firestore';
import COLLECTIONS from 'firebase/collectionNames';

const ImportExcel = ({ branchId, onImportSuccess }: any) => {
  const handleImportExcel = async () => {
    try {
      if (!branchId) {
        Alert.alert('Lỗi', 'Vui lòng chọn chi nhánh trước khi import.');
        return;
      }

      // Chọn file Excel
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/vnd.ms-excel',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ],
        copyToCacheDirectory: true,
      });

      if (!result.assets || result.canceled) {
        Alert.alert('Hủy', 'Bạn đã hủy chọn file.');
        return;
      }

      const file = result.assets[0];
      const fileUri = file.uri;

      // Đọc file Excel
      const base64Data = await FileSystem.readAsStringAsync(fileUri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      const workbook = XLSX.read(base64Data, { type: 'base64' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const receipts = XLSX.utils.sheet_to_json(firstSheet);

      // Nhóm các dòng dữ liệu theo Mã hóa đơn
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

      // Ánh xạ dữ liệu
      const validatedReceipts = Object.keys(groupedReceipts).map((invoiceId) => {
        const receiptGroup = groupedReceipts[invoiceId];
        const firstReceipt = receiptGroup[0];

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
            paymentMethod: firstReceipt['Phương thức thanh toán'] || null,
          },
          noted: firstReceipt['Ghi chú'] || null,

          // ⭐ Thay đổi ở đây
          createdAt: firstReceipt['Thời gian']
            ? typeof firstReceipt['Thời gian'] === 'number'
              ? new Date((firstReceipt['Thời gian'] - 25569) * 86400 * 1000)
              : new Date(firstReceipt['Thời gian'].toString().split('/').reverse().join('-'))
            : new Date(),

          // ⭐ Cập nhật cách lưu vào Firebase
          updatedAt: firestore.FieldValue.serverTimestamp(),
          createdBy: firstReceipt['Người bán'] || null,
          updatedBy: firstReceipt['Người cập nhật'] || null,
          chanelId: firstReceipt['Mã kênh bán'] || null,
          chanelName: firstReceipt['Kênh bán'] || null,
          status: ReceiptStatus.PAID,
        };
      });

      // Ghi vào Firebase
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
      Alert.alert('Thành công', `Đã import thành công ${validatedReceipts.length} hóa đơn.`);
      onImportSuccess();
    } catch (error: any) {
      console.error('Lỗi khi import file Excel:', error);
      Alert.alert('Lỗi', `Không thể import file Excel: ${error.message}`);
    }
  };

  return (
    <Block className="mb-2">
      <TouchableOpacity onPress={handleImportExcel} className="rounded bg-blue-500 px-4 py-2">
        <Text type="bold12" className="text-white">
          Import Excel Hóa Đơn
        </Text>
      </TouchableOpacity>
    </Block>
  );
};

export default ImportExcel;
