import React, { useState } from 'react';
import { Alert, Platform, TouchableOpacity } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as XLSX from 'xlsx';
import RNFS from 'react-native-fs';
import { Block, Text } from '@components';
import Fontisto from '@expo/vector-icons/Fontisto';

// Component để nhập dữ liệu Excel vào ứng dụng
const ImportExcel = ({ onImport, setCustomers, renderAsDropdownItem = false }: any) => {

  // Hàm xử lý nhập file Excel
  const handleImportExcel = async () => {
    try {
      // Mở Document Picker để chọn file Excel
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/vnd.ms-excel',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ],
        copyToCacheDirectory: true,
      });

      // Nếu người dùng hủy hoặc không chọn file
      if (!result.assets || result.canceled) {
        Alert.alert('Hủy', 'Bạn đã hủy chọn file.');
        return;
      }

      // Lấy URI của file được chọn
      const file = result.assets[0];
      const fileUri = file.uri;
      console.log('File URI:', fileUri);

      // Đọc nội dung file
      let fileContent;
      if (Platform.OS === 'android' || Platform.OS === 'ios') {
        fileContent = await RNFS.readFile(fileUri, 'base64');
      } else {
        throw new Error('Nền tảng không được hỗ trợ để đọc file.');
      }

      // Đọc và xử lý file Excel
      const workbook = XLSX.read(fileContent, { type: 'base64' });
      const sheetName = workbook.SheetNames[0]; // Lấy tên sheet đầu tiên
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      console.log('Dữ liệu từ file Excel:', jsonData);

      // Ánh xạ dữ liệu từ file vào khách hàng
      const importedCustomers = jsonData.map((item) => ({
        id: item.ID || `KH${Math.random().toString(36).substr(2, 9)}`,  // Đảm bảo mỗi khách hàng có id duy nhất
        customerType: item.CustomerType || 'Cá nhân',  // Loại khách
        branch: item.Branch || 'Chi nhánh Hà Nội',    // Chi nhánh
        name: item.Name || 'Tên khách hàng',           // Tên khách hàng
        phone: item.Phone || '',                       // Số điện thoại
        address: item.Address || '',                   // Địa chỉ
        area: item.Area || 'Khu vực 1',                // Khu vực
        ward: item.Ward || '',                        // Phường/Xã
        company: item.Company || '',                   // Công ty
        taxCode: item.TaxCode || '',                   // Mã số thuế
        identity: item.Identity || '',                 // Số CMND/CCCD
        dob: item.Dob || '',                           // Ngày sinh
        gender: item.Gender || 'Nam',                  // Giới tính
        email: item.Email || '',                       // Email
        facebook: item.Facebook || '',                 // Facebook
        group: item.Group || 'Khách hàng mới',         // Nhóm khách hàng
        note: item.Note || '',                         // Ghi chú
        createdBy: item.CreatedBy || 'admin',          // Người tạo
        createdAt: item.CreatedAt || new Date().toISOString(),  // Ngày tạo
        lastTransaction: item.LastTransaction || '',   // Ngày giao dịch cuối
        debt: item.Debt || 0,                          // Nợ cần thu
        totalSales: item.TotalSales || 0,              // Tổng bán
        totalNet: item.TotalNet || 0,                  // Tổng bán trừ trả hàng
        status: item.Status || 'Đang hoạt động',       // Trạng thái
      }));

      console.log('Khách hàng đã ánh xạ:', importedCustomers.length);

      // Cập nhật danh sách khách hàng
      setCustomers((prevCustomers) => [...prevCustomers, ...importedCustomers]);  // Giữ lại dữ liệu cũ và thêm dữ liệu mới
      Alert.alert('Thành công', `Đã nhập ${importedCustomers.length} khách hàng từ file Excel.`);
      onImport();
    } catch (error) {
      console.error('Lỗi khi import file Excel:', error);
      Alert.alert('Lỗi', `Không thể import file Excel: ${error.message}`);
    }
  };

  // Nếu component này được render như một dropdown item
  if (renderAsDropdownItem) {
    return (
      <TouchableOpacity
        className="flex-row border-b border-gray-200 px-4 py-3"
        onPress={handleImportExcel}>
        <Text className="mr-2 text-sm text-gray-800" type="regular14">
          Import file
        </Text>
        <Fontisto name="import" size={18} color="black" />
      </TouchableOpacity>
    );
  }

  return (
    <Block className="mb-2">
      {/* Nút bấm để thực hiện import file Excel */}
      <TouchableOpacity onPress={handleImportExcel} className="rounded bg-blue-500 px-4 py-2">
        <Text type="bold12" className="text-white">
          Import Excel
        </Text>
      </TouchableOpacity>
    </Block>
  );
};

export default ImportExcel;
