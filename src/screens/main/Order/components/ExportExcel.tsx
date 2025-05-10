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
      console.log('Storage permission granted:', granted);
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.error('Lỗi khi yêu cầu quyền:', err);
      return false;
    }
  };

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

      // Ánh xạ dữ liệu hóa đơn thành định dạng phù hợp cho Excel
      const exportData = products.map((order: any) => ({
        ID: order.id || 'N/A',
        Time: order.time || 'N/A',
        Status: order.status || 'Không xác định',
        Branch: order.branch || 'Không xác định',
        TotalQuantity: order.totalQuantity || 0,
        TotalAmount: order.totalAmount || 0,
        Products: order.products
          ? order.products
              .map((item: any) => `ID: ${item.id}, Name: ${item.name}, Quantity: ${item.quantity}`)
              .join('; ')
          : 'Không có sản phẩm',
      }));

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Orders');

      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'base64' });

      const sanitizedFileName =
        customFileName.trim() === ''
          ? `Orders_${Date.now()}`
          : customFileName.replace(/[^a-zA-Z0-9-_]/g, '_');
      const finalFileName = sanitizedFileName.endsWith('.xlsx')
        ? sanitizedFileName
        : `${sanitizedFileName}.xlsx`;

      tempFilePath = `${RNFS.DocumentDirectoryPath}/${finalFileName}`;

      await RNFS.writeFile(tempFilePath, excelBuffer, 'base64');

      if (Platform.OS === 'ios') {
        const isSimulator = (await RNFS.exists('/Applications')) === false;
        console.log('isSimulator:', isSimulator);

        if (isSimulator) {
          console.log('Đang chạy trên iOS simulator, lưu file vào DocumentDirectoryPath...');
          const destinationPath = `${RNFS.DocumentDirectoryPath}/${finalFileName}`;

          const fileExistsOnIOS = await RNFS.exists(destinationPath);
          if (fileExistsOnIOS) {
            await RNFS.unlink(tempFilePath);
            Alert.alert(
              'Trùng tên file',
              `File "${finalFileName}" đã tồn tại trong DocumentDirectory. Vui lòng đặt lại tên.`,
              [{ text: 'OK', onPress: () => setExportModalVisible(true) }]
            );
            return;
          }

          await RNFS.copyFile(tempFilePath, destinationPath);
          console.log('Đã sao chép file trên iOS simulator');
          await RNFS.unlink(tempFilePath);
          console.log('Đã xóa file tạm trên iOS');
          Alert.alert(
            'Thành công',
            `File "${finalFileName}" đã được lưu vào DocumentDirectory trên simulator.`
          );
        } else {
          const shareOptions = {
            url: `file://${tempFilePath}`,
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            filename: finalFileName,
          };

          await Share.open(shareOptions);
          console.log('Đã mở menu chia sẻ trên iOS');
          await RNFS.unlink(tempFilePath);
          console.log('Đã xóa file tạm trên iOS');
          Alert.alert('Thành công', `File "${finalFileName}" đã được lưu hoặc chia sẻ.`);
        }
      } else {
        const downloadPath = `${RNFS.DownloadDirectoryPath}/${finalFileName}`;
        console.log('Kiểm tra file trong thư mục Download trên Android:', downloadPath);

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
        console.log('Đã sao chép file trên Android');
        await RNFS.unlink(tempFilePath);
        console.log('Đã xóa file tạm trên Android');
        Alert.alert('Thành công', `File "${finalFileName}" đã được lưu vào thư mục Download.`);
      }

      // Chỉ gọi onExport sau khi export thành công
      onExport();
    } catch (error) {
      console.error('Lỗi chi tiết khi export file Excel:', error);
      if (error.message && error.message.includes('User did not share')) {
        const fileToDelete = customFileName.endsWith('.xlsx')
          ? customFileName
          : `${customFileName}.xlsx`;
        const filePathToDelete = `${RNFS.DocumentDirectoryPath}/${fileToDelete}`;
        console.log('Xóa file tạm khi hủy:', filePathToDelete);
        await RNFS.unlink(filePathToDelete).catch((unlinkErr) => {
          console.error('Lỗi khi xóa file tạm:', unlinkErr);
        });
        Alert.alert('Đã hủy', 'Hủy lưu file.');
      } else {
        if (tempFilePath) {
          await RNFS.unlink(tempFilePath).catch((unlinkErr) => {
            console.error('Lỗi khi xóa file tạm:', unlinkErr);
          });
        }
        Alert.alert(
          'Lỗi',
          `Không thể export dữ liệu ra Excel: ${error.message || 'Không xác định'}`
        );
      }
    }
  };

  const exportDataToExcel = () => {
    setFileName('');
    setExportModalVisible(true);
  };

  if (renderAsDropdownItem) {
    return (
      <>
        <TouchableOpacity
          className="flex-row items-center border-b border-gray-200 px-4 py-3"
          onPress={() => {
            exportDataToExcel();
          }}>
          <Text className="mr-2 text-sm text-gray-800" type="regular14">
            Export file
          </Text>
          <Fontisto name="export" size={18} color="black" />
        </TouchableOpacity>
        <ExportModal
          exportModalVisible={exportModalVisible}
          setExportModalVisible={setExportModalVisible}
          fileName={fileName}
          setFileName={setFileName}
          handleExportWithFileName={handleExportWithFileName}
        />
      </>
    );
  }

  return (
    <>
      <ExportModal
        exportModalVisible={exportModalVisible}
        setExportModalVisible={setExportModalVisible}
        fileName={fileName}
        setFileName={setFileName}
        handleExportWithFileName={handleExportWithFileName}
      />
      <Block className="mb-2">
        <TouchableOpacity onPress={exportDataToExcel} className="rounded bg-green-500 px-4 py-2">
          <Text type="bold12" className="text-white">
            Export Excel
          </Text>
        </TouchableOpacity>
      </Block>
    </>
  );
};

export default ExportExcel;
