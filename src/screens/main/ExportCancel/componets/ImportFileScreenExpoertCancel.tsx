import React, { useState } from 'react';
import {
  TextInput,
  TouchableOpacity,
  ScrollView,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { AntDesign, Feather } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as XLSX from 'xlsx';
import routes from '@navigation/routes';
import { requestCloseDrawer, requestNavigate } from '@services/NavigationService';
import { Block, Table, Text } from '@components';

// Hàm định dạng thời gian hiện tại thành DD/MM/YYYY HH:mm
const formatCurrentDateTime = () => {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0'); // Tháng bắt đầu từ 0
  const year = now.getFullYear();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${minutes}`;
};

export const ImportFileScreenExpoertCancel = () => {
  type DrawerParamList = {
    [routes.MAIN]: undefined;
    [routes.EXPORTCANCEL]: undefined;
  };

  const navigateTo = (route?: keyof DrawerParamList) => {
    if (route) {
      requestCloseDrawer();
      requestNavigate(route);
    } else {
      console.log('Item without route clicked or section header');
    }
  };

  const [excelData, setExcelData] = useState<any[]>([]);
  const [isFileSelected, setIsFileSelected] = useState(false);

  const handlePickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
          'application/vnd.ms-excel', // .xls
        ],
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        console.log('User cancelled the picker');
        return;
      }

      const { uri } = result.assets[0];

      // Đọc file Excel
      const response = await fetch(uri);
      const arrayBuffer = await response.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      // Cập nhật dữ liệu và trạng thái
      setExcelData(jsonData);
      setIsFileSelected(true);
      Alert.alert('Thành công', 'Đã tải dữ liệu từ file Excel.');
    } catch (err) {
      console.error('Error picking file:', err);
      Alert.alert('Lỗi', 'Không thể đọc file Excel: ' + err.message);
    }
  };

  // Định nghĩa các cột cho Table dựa trên dữ liệu Excel
  const columns = [
    {
      key: 'index',
      title: 'STT',
      render: (_, row, index) => <Text>{index + 1}</Text>,
    },
    {
      key: 'Mã hàng',
      title: 'Mã hàng',
      render: (val) => <Text>{val || '---'}</Text>,
    },
    {
      key: 'Tên hàng',
      title: 'Tên hàng',
      render: (val) => <Text>{val || '---'}</Text>,
    },
    {
      key: 'Số lượng',
      title: 'Số lượng',
      render: (val) => <Text>{val || 0}</Text>,
    },
  ];

  return (
    <Block className="flex-1 bg-gray-100">
      {/* Header */}
      <Block className="flex-row items-center justify-between border-b border-gray-200 bg-white p-4">
        <Block className="flex-row items-center">
          <TouchableOpacity className="mr-3" onPress={() => navigateTo(routes.EXPORTCANCEL)}>
            <AntDesign name="arrowleft" size={24} color="black" />
          </TouchableOpacity>
          <Text type="bold20" className="text-lg font-semibold">
            Xuất huỷ
          </Text>
        </Block>
        <Block className="flex-row items-center">
          <TouchableOpacity className="mr-4">
            <AntDesign name="bars" size={24} color="black" />
          </TouchableOpacity>
          <TouchableOpacity>
            <Feather name="eye" size={24} color="black" />
          </TouchableOpacity>
        </Block>
      </Block>

      {/* Tìm kiếm */}
      <Block className="border-b border-gray-200 bg-white p-3">
        <Block className="flex-row items-center rounded-lg bg-gray-100 px-3 py-2">
          <Feather name="search" size={18} color="#6b7280" />
          <TextInput
            placeholder="Tìm hàng hóa theo mã hoặc tên (F3)"
            placeholderTextColor="#6b7280"
            className="ml-2 flex-1 text-sm text-gray-800"
          />
        </Block>
      </Block>

      {/* Nội dung chính với KeyboardAvoidingView và ScrollView */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1">
        <ScrollView
          contentContainerStyle={{ paddingBottom: 100 }} // Thêm padding dưới cùng
          keyboardShouldPersistTaps="handled" // Cho phép tương tác với các thành phần khác
          className="flex-1 p-3">
          {/* Hiển thị dữ liệu từ file Excel trong Table hoặc header mặc định */}
          {excelData.length > 0 ? (
            <Block className="flex-1">
              <Table
                columns={columns}
                data={excelData}
                containerClassName="px-2"
                headerRowClassName="bg-blue-100 border-b border-gray-300 py-2"
                headerCellClassName="text-xs font-bold text-gray-700 px-2"
                rowClassName="border-b border-gray-200 py-2"
                cellClassName="text-xs text-gray-800 px-2"
                itemsPerPage={15}
              />
            </Block>
          ) : isFileSelected ? null : (
            <Block className="flex-row border-b border-gray-300 bg-blue-100 px-3 py-2">
              <Text type="bold14" className="w-12 font-semibold text-gray-700">
                STT
              </Text>
              <Text type="bold14" className="flex-1 font-semibold text-gray-700">
                Mã hàng
              </Text>
              <Text type="bold14" className="flex-1 font-semibold text-gray-700">
                Tên hàng
              </Text>
            </Block>
          )}

          {/* File Excel Upload - Hiển thị dưới Table nếu chưa chọn file */}
          {!isFileSelected && (
            <Block className="items-center justify-center border-b border-gray-200 py-10">
              <Text type="bold14" className="text-base font-medium text-gray-700">
                Thêm sản phẩm từ file Excel
              </Text>
              <Text type="bold14" className="mt-1 text-gray-500">
                (Tải về file mẫu:{' '}
                <Text type="bold14" className="text-blue-500 underline">
                  Excel file
                </Text>
                )
              </Text>

              <TouchableOpacity
                className="mt-4 flex-row items-center rounded-md bg-green-600 px-6 py-3"
                onPress={handlePickFile}>
                <Feather name="upload" size={18} color="white" />
                <Text type="bold14" className="ml-2 font-semibold text-white">
                  Chọn file dữ liệu
                </Text>
              </TouchableOpacity>
            </Block>
          )}

          {/* Thông tin kiểm kho */}
          <Block className="bg-white px-4 py-5">
            <Block className="mb-3 flex-row justify-between">
              <Block className="flex-row items-center">
                <Feather name="user" size={16} color="gray" />
                <Text type="bold14" className="ml-2 text-gray-700">
                  Thanh Trung
                </Text>
              </Block>
              <Block>
                <Text type="bold14" className="text-gray-500">
                  {formatCurrentDateTime()}
                </Text>
                <Block className="mt-1 h-[1px] w-full bg-gray-300" />
              </Block>
            </Block>

            <Block className="mb-3 mt-2 flex-row justify-between">
              <Text type="bold14" className="text-sm text-gray-500">
                Mã kiểm kho
              </Text>
              <Block>
                <TextInput placeholder="Mã phiếu tự động" className="text-sm text-gray-800" />
                <Block className="w-200 mt-1 h-[1px] bg-gray-300" />
              </Block>
            </Block>

            <Block className="mb-3 flex-row justify-between">
              <Text type="bold14" className="text-sm text-gray-500">
                Trạng thái
              </Text>
              <Text type="bold14" className="text-gray-700">
                Phiếu tạm
              </Text>
            </Block>

            <Block className="mb-3 flex-row justify-between">
              <Text type="bold14" className="text-sm text-gray-500">
                Tổng SL thực tế
              </Text>
              <Text type="bold14" className="text-gray-700">
                0
              </Text>
            </Block>

            <Block className="flex-row items-center">
              <Feather name="edit-2" size={16} color="gray" />
              <Text type="bold14" className="ml-2 text-sm text-gray-500">
                Ghi chú
              </Text>
            </Block>
            <Block>
              <TextInput
                placeholder="Nhập ghi chú"
                multiline
                className="border-b border-blue-200 py-1 text-sm text-gray-800"
                style={{ padding: 0 }}
              />
            </Block>
          </Block>

          {/* Lịch sử kiểm */}
          <Block className="border-t border-gray-200 bg-gray-50 px-4 py-3">
            <Text type="bold14" className="mb-1 text-sm text-gray-500">
              Kiểm gần đây
            </Text>
            <Block className="rounded-md border border-gray-200 bg-white p-3">
              <Text type="bold14" className="text-sm italic text-gray-400">
                Không có dữ liệu
              </Text>
            </Block>
          </Block>
        </ScrollView>

        {/* Footer Buttons */}
        <Block className="flex-row justify-between border-t border-gray-200 bg-white px-4 py-4">
          <TouchableOpacity className="mr-2 flex-1 items-center rounded-xl bg-blue-600 py-3">
            <Text type="bold14" className="font-semibold text-white">
              Lưu tạm
            </Text>
          </TouchableOpacity>
          <TouchableOpacity className="ml-2 flex-1 items-center rounded-xl bg-green-600 py-3">
            <Text type="bold14" className="font-semibold text-white">
              Hoàn thành
            </Text>
          </TouchableOpacity>
        </Block>
      </KeyboardAvoidingView>
    </Block>
  );
};
