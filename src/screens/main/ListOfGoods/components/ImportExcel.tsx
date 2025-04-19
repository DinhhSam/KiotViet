import React from 'react';
import { Alert, Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as XLSX from 'xlsx';
import RNFS from 'react-native-fs';
import { Block, Text } from '@components';
import { TouchableOpacity } from 'react-native';
import Fontisto from '@expo/vector-icons/Fontisto';

const ImportExcel = ({ onImport, setProducts, renderAsDropdownItem = false }: any) => {
  const handleImportExcel = async () => {
    try {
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
      console.log('File URI:', fileUri);

      let fileContent;
      if (Platform.OS === 'android' || Platform.OS === 'ios') {
        fileContent = await RNFS.readFile(fileUri, 'base64');
      } else {
        throw new Error('Nền tảng không được hỗ trợ để đọc file.');
      }

      const workbook = XLSX.read(fileContent, { type: 'base64' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      console.log('Dữ liệu từ file Excel:', jsonData);

      const importedProducts = jsonData.map((item) => ({
        id: item.ID || `SP${Math.random().toString(36).substr(2, 9)}`,
        name: item.Name || 'Unnamed Product',
        salePrice: Number(item.SalePrice) || 0,
        capitalPrice: Number(item.CapitalPrice) || 0,
        costPrice: Number(item.CostPrice) || 0,
        stock: Number(item.Stock) || 0,
        createdAt: item.CreatedAt || new Date().toISOString(),
        outOfStockDate: item.OutOfStockDate || '---',
        image:
          item.Image || 'https://cdn-app.kiotviet.vn/retailler/Content/img/default-product.png',
        group: item.Group || 'Chưa phân nhóm',
        type: item.Type || 'Hàng hóa',
        note: item.Note || '',
        stockLimit: item.StockLimit || '0 > 999,999,999',
        weight: item.Weight || '0kg',
        supplier: item.Supplier || '',
        position: item.Position || '',
        brand: item.Brand || '',
        description: item.Description || '',
        isDirectSale: item.IsDirectSale === 'Yes' ? true : false,
        isPointAccumulated: item.IsPointAccumulated === 'Yes' ? true : false,
      }));

      console.log('Sản phẩm đã ánh xạ:', importedProducts.length);

      setProducts(importedProducts);
      Alert.alert('Thành công', `Đã import ${importedProducts.length} sản phẩm từ file Excel.`);
      onImport();
    } catch (error) {
      console.error('Lỗi khi import file Excel:', error);
      Alert.alert('Lỗi', `Không thể import file Excel: ${error.message}`);
    }
  };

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
      <TouchableOpacity onPress={handleImportExcel} className="rounded bg-blue-500 px-4 py-2">
        <Text type="bold12" className="text-white">
          Import Excel
        </Text>
      </TouchableOpacity>
    </Block>
  );
};

export default ImportExcel;
