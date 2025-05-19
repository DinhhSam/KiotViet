import React from 'react';
import { Alert, Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Block, Text } from '@components';
import { TouchableOpacity } from 'react-native';
import Fontisto from '@expo/vector-icons/Fontisto';
import ReceiptService from 'firebase/service/receiptService';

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

      // Gọi ReceiptService.importExcel để xử lý import
      const message = await ReceiptService.importExcel(branchId, fileUri);
      Alert.alert('Thành công', message);
      onImportSuccess();
    } catch (error: any) {
      console.error('Lỗi khi import file Excel:', error);
      Alert.alert('Lỗi', `Không thể import file Excel: ${error.message}`);
    }
  };

  return (
    <Block className="mb-2">
      <TouchableOpacity
        onPress={handleImportExcel}
        className="flex-row items-center gap-3 rounded px-4 py-2">
        <Text type="medium14" className="text-black">
          Import Excel
        </Text>
        <Fontisto name="export" size={20} color="black" />
      </TouchableOpacity>
    </Block>
  );
};

export default ImportExcel;
