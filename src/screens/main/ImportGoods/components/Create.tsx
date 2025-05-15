import React, { useState } from 'react';
import { TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { AntDesign, Feather } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as XLSX from 'xlsx';
import { Block, Table, Text, Image, Container } from '@components';
import { useNavigation } from '@react-navigation/native';
import ProductCreateModal from '../product-create/ProductCreateModal';
import { back, barcode, eye, printer, magnify, list, plus } from '@config/images';

const formatCurrentDateTime = () => {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0'); // Tháng bắt đầu từ 0
  const year = now.getFullYear();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${minutes}`;
};

const CreateReceiptFullScreen = () => {
  const navigation = useNavigation(); // Khởi tạo useNavigation hook
  const [excelData, setExcelData] = useState<any[]>([]);
  const [isFileSelected, setIsFileSelected] = useState(false);
  const [barcodeActive, setBarcodeActive] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false); // State cho modal tạo sản phẩm

  const handleBarcodePress = () => {
    setBarcodeActive(!barcodeActive);
    console.log('Barcode pressed');
  };

  const handlePickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'application/vnd.ms-excel',
        ],
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        console.log('User cancelled the picker');
        return;
      }

      const { uri } = result.assets[0];

      const response = await fetch(uri);
      const arrayBuffer = await response.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      setExcelData(jsonData);
      setIsFileSelected(true);
      Alert.alert('Thành công', 'Đã tải dữ liệu từ file Excel.');
    } catch (err: any) {
      console.error('Error picking file:', err);
      Alert.alert('Lỗi', 'Không thể đọc file Excel: ' + err.message);
    }
  };

  const columns = [
    {
      key: 'index',
      title: 'STT',
      render: (_: any, _row: any, index: number) => <Text type={'regular12'}>{index + 1}</Text>,
    },
    {
      key: 'code',
      title: 'Mã hàng',
      render: (val: any) => <Text type={'regular12'}>{val || '---'}</Text>,
    },
    {
      key: 'name',
      title: 'Tên hàng',
      render: (val: any) => <Text type={'regular12'}>{val || '---'}</Text>,
    },
    {
      key: 'quantity',
      title: 'Số lượng',
      render: (val: any) => <Text type={'regular12'}>{val || 0}</Text>,
    },
  ];

  return (
    <Container>
      <Block className="flex-1 bg-gray-100">
        <Block className="z-10 border-b border-gray-300 bg-white p-4">
          <Block className="flex-row items-center justify-between">
            <Block className="flex-row items-center">
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Image source={back} className="h-6 w-6" />
              </TouchableOpacity>
              <Text type="semiBold20" className="ml-3 text-2xl">
                Nhập hàng
              </Text>
            </Block>

            {/* Icon công cụ bên phải */}
            <Block className="flex-row">
              <TouchableOpacity
                onPress={handleBarcodePress} // Nhấn vào để hiển thị ô Số lượng và Đơn vị
                className={`mr-4 rounded border p-2 ${barcodeActive ? 'border-green-500 bg-green-500' : 'border-gray-300'}`}>
                <Image source={barcode} className="h-6 w-6" />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => console.log('Printer pressed')}
                className={`mr-4 rounded border p-2`}>
                <Image source={printer} className="h-6 w-6" />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => console.log('Eye pressed')}
                className={`rounded border p-2`}>
                <Image source={eye} className="h-6 w-6" />
              </TouchableOpacity>
            </Block>
          </Block>
        </Block>

        {/* Khối tìm kiếm và barcode */}
        <Block className="mt-4 bg-white">
          <Block className="flex-row items-center space-x-3">
            {/* Ô tìm kiếm */}
            <Block className="h-[48px] flex-1 flex-row items-center rounded-lg border border-gray-300 bg-white px-3">
              <Image source={magnify} className="mr-2 h-4 w-4" />
              <TextInput
                placeholder="Tìm hàng hóa theo mã hoặc tên (F3)"
                value={searchText}
                onChangeText={setSearchText}
                placeholderTextColor="#999"
                className="flex-1 px-2 text-[16px] text-gray-900"
              />
              <TouchableOpacity className="ml-2 px-3">
                <Image source={list} className="h-4 w-4" />
              </TouchableOpacity>
              <TouchableOpacity className="px-3" onPress={() => setShowCreateModal(true)}>
                <Image source={plus} className="h-4 w-4" />
              </TouchableOpacity>
            </Block>

            {/* Các ô thêm nếu bật barcode */}
            {barcodeActive && (
              <>
                <TextInput
                  placeholder="Số lượng"
                  keyboardType="numeric"
                  className="h-[48px] w-[60px] rounded-lg border border-gray-300 px-2 text-center text-base text-gray-700"
                />
                <TouchableOpacity className="h-[48px] justify-center rounded-lg border border-gray-300 px-3">
                  <Text className="text-base text-gray-700" type={'regular12'}>
                    Đơn vị ▼
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </Block>
        </Block>

        <ScrollView className="flex- p-3">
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
                <TextInput placeholder="Mã phiếu tự động" />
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
        </ScrollView>
      </Block>

      {/* Modal tạo sản phẩm */}
      <ProductCreateModal visible={showCreateModal} onClose={() => setShowCreateModal(false)} />
    </Container>
  );
};

export default CreateReceiptFullScreen;
