import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import RNFS from 'react-native-fs';
import Share from 'react-native-share';
import { Alert, Platform, PermissionsAndroid, TouchableOpacity } from 'react-native';
import { Block, Text } from '@components';
import ExportModal from './ModalFile';
import Fontisto from '@expo/vector-icons/Fontisto';
import * as DocumentPicker from 'expo-document-picker';

const ExportExcel = ({ products, onExport, renderAsDropdownItem = false }: any) => {
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [fileName, setFileName] = useState('');
  const [selectedDirectory, setSelectedDirectory] = useState('');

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

  const selectDirectory = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: false,
      });

      if (res.type === 'cancel') {
        Alert.alert('Hủy chọn thư mục');
        return;
      }

      setSelectedDirectory(res.uri);
    } catch (err) {
      console.error('Lỗi khi chọn thư mục:', err);
    }
  };

  const handleExportWithFileName = async (customFileName: string) => {
    console.log('handleExportWithFileName called, fileName:', customFileName);
    let tempFilePath = '';
    try {
      if (!products || products.length === 0) {
        Alert.alert('Lỗi', 'Không có dữ liệu sản phẩm để export.');
        return;
      }

      if (Platform.OS === 'android') {
        const hasPermission = await requestStoragePermission();
        if (!hasPermission) {
          Alert.alert('Lỗi', 'Quyền truy cập bộ nhớ bị từ chối.');
          return;
        }
      }

      const exportData = products.map((product: any) => ({
        ID: product.id || '',
        Name: product.name || '',
        'Selling Price': product.sellingPrice || 0,
        'Cost Price': product.costPrice || 0,
        Stock: product.inventory?.current || 0,
        Type: product.type || '',
        'Brand ID': product.brandId || '',
        'Is Direct Sales': product.isDirectSales ? 'Yes' : 'No',
        'Is Active': product.isActive ? 'Yes' : 'No',
        'Created At': product.createdAt
          ? product.createdAt.toDate
            ? product.createdAt.toDate().toLocaleString()
            : new Date(product.createdAt).toLocaleString()
          : '',
        'Expected Out Of Stock Date': product.inventory?.expectedOutDate
          ? product.inventory?.expectedOutDate.toDate
            ? product.inventory?.expectedOutDate.toDate().toLocaleString()
            : typeof product.inventory?.expectedOutDate === 'string'
              ? new Date(product.inventory?.expectedOutDate).toLocaleString()
              : typeof product.inventory?.expectedOutDate === 'number'
                ? new Date(product.inventory?.expectedOutDate * 1000).toLocaleString()
                : 'Không có dữ liệu'
          : 'Không có dữ liệu',
        'Branch Specific': product.branchSpecific || '',
      }));

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Products');

      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'base64' });

      const sanitizedFileName =
        customFileName.trim() === ''
          ? `Products_${Date.now()}`
          : customFileName.replace(/[^a-zA-Z0-9-_]/g, '_');

      const finalFileName = sanitizedFileName.endsWith('.xlsx')
        ? sanitizedFileName
        : `${sanitizedFileName}.xlsx`;

      tempFilePath = `${RNFS.DocumentDirectoryPath}/${finalFileName}`;

      await RNFS.writeFile(tempFilePath, excelBuffer, 'base64');

      if (Platform.OS === 'ios') {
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

      onExport();
    } catch (error) {
      console.error('Lỗi chi tiết khi export file Excel:', error);
      if (tempFilePath) {
        await RNFS.unlink(tempFilePath).catch((unlinkErr) => {
          console.error('Lỗi khi xóa file tạm:', unlinkErr);
        });
      }
      Alert.alert('Lỗi', `Không thể export dữ liệu ra Excel: ${error.message || 'Không xác định'}`);
    }
  };

  const exportDataToExcel = () => {
    setFileName('');
    setExportModalVisible(true);
  };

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
        <TouchableOpacity
          onPress={exportDataToExcel}
          className="flex-row items-center rounded px-4 py-2">
          <Text type="medium14" className="mr-3">
            Export Excel
          </Text>
          <Fontisto name="export" size={20} color="black" />
        </TouchableOpacity>
      </Block>
    </>
  );
};

export default ExportExcel;
