import React, { useState } from 'react';
import { Alert, Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as XLSX from 'xlsx';
import RNFS from 'react-native-fs';
import { Block, Text } from '@components';
import { TouchableOpacity } from 'react-native';
import Fontisto from '@expo/vector-icons/Fontisto';
import productService from 'firebase/service/productService';

const ImportExcel = ({ branchId, onImportSuccess, updateProductList, existingProducts }: any) => {
  const [loading, setLoading] = useState(false);

  const handleImportExcel = async () => {
    try {
      setLoading(true);

      if (!branchId) {
        Alert.alert('Lỗi', 'Không tìm thấy branchId.');
        setLoading(false);
        return;
      }

      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/vnd.ms-excel',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ],
        copyToCacheDirectory: true,
      });

      if (!result.assets || result.canceled) {
        Alert.alert('Hủy', 'Bạn đã hủy chọn file.');
        setLoading(false);
        return;
      }

      const file = result.assets[0];
      const fileUri = file.uri;

      // 🟢 Đọc file Excel
      const fileContent = await RNFS.readFile(fileUri, 'base64');
      const workbook = XLSX.read(fileContent, { type: 'base64' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      // 🟠 **Validate required fields**
      const invalidRows = jsonData.filter((item: any) => !item['Mã hàng'] || !item['Tên hàng']);
      if (invalidRows.length > 0) {
        Alert.alert(
          'Lỗi Import',
          'Một số dòng trong file Excel thiếu "Mã hàng" hoặc "Tên hàng". Vui lòng kiểm tra lại.'
        );
        setLoading(false);
        return;
      }

      // 🟠 **Kiểm tra trùng mã sản phẩm**
      const existingIds = existingProducts.map((product: any) => product.id);
      const duplicatedIds = jsonData.filter((item: any) => existingIds.includes(item['Mã hàng']));

      if (duplicatedIds.length > 0) {
        const duplicatedList = duplicatedIds.map((item) => item['Mã hàng']).join(', ');
        Alert.alert(
          'Lỗi Import',
          `Các mã sản phẩm sau đã tồn tại: ${duplicatedList}. Vui lòng kiểm tra lại.`
        );
        setLoading(false);
        return;
      }

      // 🟢 Nếu không trùng, tiến hành import
      await productService.importExcel(branchId, jsonData); // Pass jsonData instead of fileUri

      Alert.alert('Thành công', `Đã import sản phẩm từ file Excel.`);

      // 🟢 Lấy danh sách mới sau khi import
      const fetchedProducts = await productService.getAllProducts(branchId);

      if (fetchedProducts && fetchedProducts.length > 0) {
        updateProductList(fetchedProducts);
      } else {
        Alert.alert('Thông báo', 'Không tìm thấy sản phẩm sau khi import.');
      }

      if (onImportSuccess) {
        onImportSuccess();
      }
    } catch (error) {
      console.error('Lỗi khi import file Excel:', error);
      Alert.alert('Lỗi', `Không thể import file Excel: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Block className="mb-2">
      <TouchableOpacity
        onPress={handleImportExcel}
        className="flex-row items-center rounded px-4 py-2"
        disabled={loading}>
        <Text type="medium14" className="mr-3">
          Import Excel
        </Text>
        <Fontisto name="import" size={20} color="black" />
      </TouchableOpacity>
    </Block>
  );
};

export default ImportExcel;
