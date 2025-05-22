import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import RNFS from 'react-native-fs';
import Share from 'react-native-share';
import { Alert, Platform, PermissionsAndroid, TouchableOpacity } from 'react-native';
import { Block, Text } from '@components';
import ExportModal from './ModalFile';
import Fontisto from '@expo/vector-icons/Fontisto';

const ExportExcel = ({ products, onExport, renderAsDropdownItem = false }: any) => {
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [fileName, setFileName] = useState('');

  // 📝 **Xin quyền truy cập bộ nhớ**
  const requestStoragePermission = async () => {
    if (Platform.OS !== 'android') return true;
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        {
          title: 'Cho phép truy cập bộ nhớ',
          message: 'Ứng dụng cần quyền truy cập bộ nhớ để lưu file Excel.',
          buttonNeutral: 'Hỏi lại sau',
          buttonNegative: 'Hủy',
          buttonPositive: 'Đồng ý',
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.error('Lỗi khi yêu cầu quyền:', err);
      return false;
    }
  };

  // 📝 **Xử lý export Excel**
  const handleExportWithFileName = async (customFileName: string) => {
    console.log('handleExportWithFileName called, fileName:', customFileName);
    let tempFilePath = '';
    try {
      if (!products || products.length === 0) {
        Alert.alert('Lỗi', 'Không có dữ liệu hóa đơn để export.');
        return;
      }

      if (Platform.OS === 'android') {
        const hasPermission = await requestStoragePermission();
        if (!hasPermission) {
          Alert.alert('Lỗi', 'Quyền truy cập bộ nhớ bị từ chối.');
          return;
        }
      }

      // 📝 **Chuẩn bị dữ liệu xuất Excel**
      const exportData = products.map((order: any) => {
        const totalQuantity =
          order.items?.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0) || 0;
        const totalItems = order.items?.length || 0;

        // Tính "Khách cần trả" (tổng tiền sau khi trừ giảm giá, nếu có)
        const discountValue = order.paymentInfo?.discount?.value || 0;
        const discountType = order.paymentInfo?.discount?.type || 'VND';
        const total = order.paymentInfo?.total || 0;
        const discountAmount =
          discountType === 'percent' ? (total * discountValue) / 100 : discountValue;
        const finalTotal = total - discountAmount;

        return {
          'Mã Hóa Đơn': order.id || 'N/A',
          'Thời Gian': order.time || '--', // Sử dụng trực tiếp giá trị chuỗi
          'Thời Gian Tạo': order.createdAt || '--', // Sử dụng trực tiếp giá trị chuỗi
          'Ngày Cập Nhật': order.updatedAt ? formatDate(order.updatedAt) : '--',
          'Thời Gian Trả Hàng': order.returnedAt ? formatDate(order.returnedAt) : '--',
          'Khách Hàng (ID)': order.customer || '--',
          'Chi Nhánh': order.branchId || '--',
          'Người Tạo': order.createdBy || '--',
          'Người Bán (ID)': order.staffId || '--',
          'Người Cập Nhật': order.updatedBy || '--',
          'Kênh Bán (ID)': order.chanelId || '--',
          'Kênh Bán': order.chanelSaleName || order.chanelName || '--',
          'Ghi Chú': order.noted || '--',
          'Trạng Thái': order.status || '--',
          'Phương Thức Thanh Toán': formatPaymentMethod(
            order.paymentInfo?.paymentMethod || order.paymentInfo?.method
          ),
          'Tổng Số Lượng': totalQuantity,
          'Tổng Mặt Hàng': totalItems,
          'Tổng Tiền Hàng':
            total.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' }) || '0 VND',
          'Giảm Giá Hóa Đơn': order.paymentInfo?.discount
            ? `${order.paymentInfo.discount.value} ${order.paymentInfo.discount.type === 'percent' ? '%' : ' VND'}`
            : '--',
          'Khách Cần Trả':
            finalTotal.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' }) || '0 VND',
          'Danh Sách Sản Phẩm': order.items
            ? order.items
                .map(
                  (item: any) =>
                    `ID: ${item.productId}, Tên: ${item.productName}, Số lượng: ${item.quantity}, Thành tiền: ${formatCurrency(item.totalPrice || 0)}, Giảm giá: ${item.discount ? `${item.discount.value}${item.discount.type === 'percent' ? '%' : ' VND'}` : '--'}, Ghi chú: ${item.notes || '--'}`
                )
                .join(' | ')
            : '--',
        };
      });

      // 📝 **Chuẩn bị Worksheet và Workbook**
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Receipts');

      // 📝 **Ghi vào file**
      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'base64' });

      // 📝 **Đặt tên file xuất**
      const sanitizedFileName =
        customFileName.trim() === ''
          ? `Receipts_${Date.now()}`
          : customFileName.replace(/[^a-zA-Z0-9-_]/g, '_');
      const finalFileName = sanitizedFileName.endsWith('.xlsx')
        ? sanitizedFileName
        : `${sanitizedFileName}.xlsx`;

      tempFilePath = `${RNFS.DocumentDirectoryPath}/${finalFileName}`;

      await RNFS.writeFile(tempFilePath, excelBuffer, 'base64');

      // 📝 **Xử lý cho iOS**
      if (Platform.OS === 'ios') {
        const shareOptions = {
          url: `file://${tempFilePath}`,
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          filename: finalFileName,
        };

        await Share.open(shareOptions);
        console.log('Đã mở menu chia sẻ trên iOS');
        await RNFS.unlink(tempFilePath);
        Alert.alert('Thành công', `File "${finalFileName}" đã được lưu hoặc chia sẻ.`);
      } else {
        // 📝 **Xử lý cho Android**
        const downloadPath = `${RNFS.DownloadDirectoryPath}/${finalFileName}`;

        const fileExists = await RNFS.exists(downloadPath);
        if (fileExists) {
          await RNFS.unlink(tempFilePath);
          Alert.alert(
            'Trùng tên file',
            `File "${finalFileName}" đã tồn tại trong thư mục Download. Vui lòng đặt lại tên.`,
            [{ text: 'OK', onPress: () => setExportModalVisible(true) }]
          );
          return;
        }

        await RNFS.copyFile(tempFilePath, downloadPath);
        await RNFS.unlink(tempFilePath);
        Alert.alert('Thành công', `File "${finalFileName}" đã được lưu vào thư mục Download.`);
      }

      // 📝 **Gọi callback sau khi export thành công**
      onExport();
    } catch (error) {
      console.error('Lỗi chi tiết khi export file Excel:', error);
      Alert.alert('Lỗi', `Không thể export dữ liệu ra Excel: ${error.message || 'Không xác định'}`);
    }
  };

  // 📝 **Mở modal để đặt tên file**
  const exportDataToExcel = () => {
    setFileName('');
    setExportModalVisible(true);
  };

  // 📝 **Hàm định dạng ngày giờ**
  const formatDate = (date: any) => {
    if (!date) return '--';
    try {
      if (date.seconds) {
        return new Date(date.seconds * 1000).toLocaleString('vi-VN', {
          dateStyle: 'short',
          timeStyle: 'short',
        });
      }
      if (typeof date.toDate === 'function') {
        return date.toDate().toLocaleString('vi-VN', {
          dateStyle: 'short',
          timeStyle: 'short',
        });
      }
      return new Date(date).toLocaleString('vi-VN', {
        dateStyle: 'short',
        timeStyle: 'short',
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return '--';
    }
  };

  // 📝 **Hàm định dạng phương thức thanh toán**
  const formatPaymentMethod = (method: string) => {
    switch (method?.toLowerCase()) {
      case 'cash':
      case 'tiền mặt':
        return 'Tiền mặt';
      case 'card':
      case 'thẻ':
        return 'Thẻ';
      case 'transfer':
      case 'chuyển khoản':
        return 'Chuyển khoản';
      case 'e-wallet':
      case 'ví điện tử':
        return 'Ví điện tử';
      case 'points':
      case 'điểm':
        return 'Điểm';
      case 'voucher':
      case 'phiếu giảm giá':
        return 'Phiếu giảm giá';
      default:
        return method || '--';
    }
  };

  // 📝 **Hàm định dạng tiền tệ**
  const formatCurrency = (num: number) =>
    num.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });

  // 📝 **Render UI**
  return (
    <>
      <ExportModal
        exportModalVisible={exportModalVisible}
        setExportModalVisible={setExportModalVisible}
        fileName={fileName}
        setFileName={setFileName}
        handleExportWithFileName={handleExportWithFileName}
      />
      <Block className="mb-2 ">
        <TouchableOpacity
          onPress={exportDataToExcel}
          className="flex-row items-center gap-3 rounded  px-4 py-2">
          <Text type="medium14" className="text-black">
            Export Excel
          </Text>
          <Fontisto name="export" size={20} color="black" />
        </TouchableOpacity>
      </Block>
    </>
  );
};

export default ExportExcel;
