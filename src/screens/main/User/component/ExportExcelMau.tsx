import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import RNFS from 'react-native-fs';
import { Alert, TouchableOpacity } from 'react-native';
import { Block, Text } from '@components';
import ExportModal from './ModalFile';
import Fontisto from '@expo/vector-icons/Fontisto';
import Share from 'react-native-share';

const ExportExcelMau = () => {
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [fileName, setFileName] = useState('');

  const handleExportWithFileName = async (customFileName: string) => {
    try {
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
  
      const tempFilePath = `${RNFS.DocumentDirectoryPath}/${finalFileName}`;
      await RNFS.writeFile(tempFilePath, excelBuffer, 'base64');
  
      // Chờ người dùng chia sẻ xong
      const shareResponse = await Share.open({
        url: `file://${tempFilePath}`,
        title: 'Chia sẻ file Excel',
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
  
      // Nếu không bị huỷ (có shareResponse) thì báo thành công
      if (shareResponse) {
        Alert.alert('Thành công', `File "${finalFileName}" đã được chia sẻ thành công.`);
      }
    } catch (error: any) {
      // Nếu người dùng huỷ chia sẻ thì không báo lỗi
      if (error?.message?.includes('User did not share')) {
        return;
      }
      console.error('Lỗi khi export:', error);
      Alert.alert('Lỗi', 'Xuất hoặc chia sẻ file Excel thất bại.');
    }
  };
  

  const exportDataToExcel = () => {
    setFileName('');
    setExportModalVisible(true);
  };

  return (
    <>
      <TouchableOpacity
        className="flex-row items-center border-b border-gray-200 px-2 py-3 bg-green-500 rounded"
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
