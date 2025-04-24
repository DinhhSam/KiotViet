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
    console.log('handleExportWithFileName called, fileName:', customFileName);  // Log tên file
  
    let tempFilePath = '';
    try {
      if (!products || products.length === 0) {
        Alert.alert('Lỗi', 'Không có dữ liệu sản phẩm để export.');
        return;
      }
  
      // Log dữ liệu trước khi export
      console.log('Dữ liệu sản phẩm xuất:', products);
  
      // Nếu bạn có quyền truy cập bộ nhớ (Android)
      if (Platform.OS === 'android') {
        const hasPermission = await requestStoragePermission();
        if (!hasPermission) {
          Alert.alert('Lỗi', 'Quyền truy cập bộ nhớ bị từ chối.');
          return;
        }
      }
  
      // Biến đổi dữ liệu thành excel
      const exportData = products.map((product: any) => ({
        ID: product.id || '',
        CustomerType: product.customerType || '',
        Branch: product.branch || '',
        Name: product.name || '',
        Phone: product.phone || '',
        Address: product.address || '',
        Area: product.area || '',
        Ward: product.ward || '',
        Company: product.company || '',
        TaxCode: product.taxCode || '',
        Identity: product.identity || '',
        DOB: product.dob || '',
        Gender: product.gender || '',
        Email: product.email || '',
        Facebook: product.facebook || '',
        Group: product.group || '',
        Note: product.note || '',
        CreatedBy: product.createdBy || '',
        CreatedAt: product.createdAt || '',
        LastTransaction: product.lastTransaction || '',
        Debt: product.debt || 0,
        TotalSales: product.totalSales || 0,
        TotalNet: product.totalNet || 0,
        Status: product.status || '',
      }));
  
      // Log dữ liệu sau khi được biến đổi
      console.log('Dữ liệu chuẩn bị xuất:', exportData);
  
      // Tạo file Excel
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Customers');
  
      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'base64' });
  
      // Cải tiến tên file
      const sanitizedFileName =
        customFileName.trim() === ''
          ? `Customers_${Date.now()}`
          : customFileName.replace(/[^a-zA-Z0-9-_]/g, '_');
      const finalFileName = sanitizedFileName.endsWith('.xlsx')
        ? sanitizedFileName
        : `${sanitizedFileName}.xlsx`;
  
      tempFilePath = `${RNFS.DocumentDirectoryPath}/${finalFileName}`;
  
      // Lưu file
      await RNFS.writeFile(tempFilePath, excelBuffer, 'base64');
  
      // Log đường dẫn của file đã lưu
      console.log('File đã được lưu tại:', tempFilePath);
  
      if (Platform.OS === 'ios') {
        const isSimulator = (await RNFS.exists('/Applications')) === false;
        if (isSimulator) {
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
          await RNFS.unlink(tempFilePath);
          Alert.alert('Thành công', `File "${finalFileName}" đã được lưu vào DocumentDirectory.`);
        } else {
          const shareOptions = {
            url: `file://${tempFilePath}`,
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            filename: finalFileName,
          };
  
          await Share.open(shareOptions);
          await RNFS.unlink(tempFilePath);
          Alert.alert('Thành công', `File "${finalFileName}" đã được lưu hoặc chia sẻ.`);
        }
      } else {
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
  
      onExport();
    } catch (error : any) {
      console.error('Lỗi chi tiết khi export file Excel:', error);
      Alert.alert('Lỗi', `Không thể export dữ liệu ra Excel: ${error.message || 'Không xác định'}`);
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
        {exportModalVisible && (
          <ExportModal
            exportModalVisible={exportModalVisible}
            setExportModalVisible={setExportModalVisible}
            fileName={fileName}
            setFileName={setFileName}
            handleExportWithFileName={handleExportWithFileName}
          />
)}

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
