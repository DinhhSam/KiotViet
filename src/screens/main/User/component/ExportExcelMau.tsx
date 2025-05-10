import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import RNFS from 'react-native-fs';
import { Alert, Platform, PermissionsAndroid, TouchableOpacity } from 'react-native';
import { Block, Text } from '@components';
import ExportModal from './ModalFile';
import Fontisto from '@expo/vector-icons/Fontisto';
import Share from 'react-native-share';

const ExportExcelMau = () => {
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
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.error('Lỗi khi yêu cầu quyền:', err);
      return false;
    }
  };

  const handleExportWithFileName = async (customFileName: string) => {
    let tempFilePath = '';
    try {
      if (Platform.OS === 'android') {
        const hasPermission = await requestStoragePermission();
        if (!hasPermission) {
          Alert.alert('Lỗi', 'Quyền truy cập bộ nhớ bị từ chối.');
          return;
        }
      }

      // Dữ liệu mẫu cố định
      const exportData = [{
        FullName: "Nguyễn Văn A",
        CardId: "123456789",
        TaxCode: "987654321",
        Avatar: "",
        BranchId: "branch01",
        CustomerType: "PERSONAL",
        Company: "Công ty ABC",
        Phone: "901234567",
        Email: "a@gmail.com",
        Facebook: "fb.com/a",
        Street: "A1",
        Ward: "P1",
        District: "Q1",
        City: "HCM",
        Country: "VN",
        Note: "Khách tiềm năng",
        Dob: "1/1/90",
        CustomerGroup: "VIP",
        Gender: "Nam",
        CreatedAt: "1/12/24",
        CreatedBy: "admin",
        Status: "ACTIVE",
        TotalPurchases: 5000000,
        Debt: 100000,
      }];

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Customers');
      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'base64' });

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

      // Chia sẻ file
      await Share.open({
        url: `file://${tempFilePath}`,
        title: 'Chia sẻ file Excel',
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      Alert.alert('Thành công', `File "${finalFileName}" đã được xuất và chia sẻ thành công.`);
    } catch (error: any) {
      console.error('Lỗi chi tiết khi export file Excel:', error);
      Alert.alert('Lỗi', `Không thể export dữ liệu ra Excel: ${error.message || 'Không xác định'}`);
    }
  };

  // Hàm cho Modal Export
  const exportDataToExcel = () => {
    setFileName('');
    setExportModalVisible(true);
  };

  return (
    <>
      <TouchableOpacity
        className="flex-row items-center border-b border-gray-200 px-4 py-3 bg-green-500 rounded"
        onPress={exportDataToExcel}>
        <Text className="mr-2 text-sm text-white" type="regular14">
          Xuất mẫu
        </Text>
        <Fontisto name="export" size={18} color="white" />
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
};

export default ExportExcelMau;
