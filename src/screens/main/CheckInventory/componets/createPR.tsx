import React, { useState } from 'react';
import { TextInput, TouchableOpacity, ScrollView, Pressable, Alert } from 'react-native';
import { AntDesign, Feather } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as XLSX from 'xlsx';
import * as FileSystem from 'expo-file-system';
import routes from '@navigation/routes';
import { requestCloseDrawer, requestNavigate } from '@services/NavigationService';
import { Block, Table, Text } from '@components';
import { DrawerParamList } from '@navigation/Stack';
import InventoryService from 'firebase/service/inventoryService';
import {
  InventoryTransactionDraft,
  InventoryTransactionStatus,
  InventoryTransactionType,
} from 'firebase/types/inventory-transactions.ts';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

// Hàm định dạng thời gian hiện tại thành DD/MM/YYYY HH:mm
const formatCurrentDateTime = () => {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = now.getFullYear();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${minutes}`;
};

export const CreatePRScreen = ({ route }: { route: any }) => {
  const navigateTo = (route?: keyof DrawerParamList, params?: any) => {
    if (route) {
      requestCloseDrawer();
      requestNavigate(route, params);
    } else {
      console.log('Item without route clicked or section header');
    }
  };

  const [excelData, setExcelData] = useState<any[]>([]);
  const [isFileSelected, setIsFileSelected] = useState(false);
  const [staffId] = useState('staff123');
  const [note, setNote] = useState('');
  const [fileUri, setFileUri] = useState<string | null>(null);

  // Lấy refreshCallback từ route params
  const refreshCallback = route?.params?.refreshCallback;

  const columns = [
    { key: 'id', title: 'Mã kiểm kê', render: (val) => <Text>{val || '---'}</Text> },
    { key: 'staffId', title: 'Mã nhân viên', render: (val) => <Text>{val || '---'}</Text> },
    { key: 'status', title: 'Trạng thái', render: (val) => <Text>{val || '---'}</Text> },
  ];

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
      setFileUri(uri);

      const response = await fetch(uri);
      const arrayBuffer = await response.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      if (jsonData.length === 0) {
        Alert.alert('Lỗi', 'File Excel không có dữ liệu.');
        return;
      }

      const requiredFields = ['id', 'stockBefore', 'stockAfter', 'productId'];
      const firstRow = jsonData[0];
      const missingColumns = requiredFields.filter((col) => !(col in firstRow));

      if (missingColumns.length > 0) {
        Alert.alert('Lỗi', `File Excel không hợp lệ. Thiếu các cột: ${missingColumns.join(', ')}.`);
        return;
      }

      const processedData = await Promise.all(
        jsonData.map(async (row: any) => {
          const stockBefore = Number(row['stockBefore']) || 0;
          const stockAfter = Number(row['stockAfter']) || 0;
          const discrepancy = stockAfter - stockBefore;
          const increaseDiscrepancy = Math.max(0, discrepancy);
          const decreaseDiscrepancy = Math.max(0, -discrepancy);
          const productId = row['productId'];
          if (!productId) {
            console.warn(`Dòng thiếu productId: ${JSON.stringify(row)}`);
            return null;
          }
          let unitCost = Number(row['unitCost']) || 0;
          if (!unitCost) {
            try {
              const product = await InventoryService.getProduct(productId, 'branch10');
              unitCost = product.costPrice || 0;
            } catch (error) {
              console.warn(`Không tìm thấy productId: ${productId}, đặt unitCost = 0`);
            }
          }
          const totalActual = stockAfter * unitCost;

          return {
            id: row['id'] || '',
            productId,
            stockBefore,
            stockAfter,
            discrepancy,
            increaseDiscrepancy,
            decreaseDiscrepancy,
            reason: row['reason'] || '',
            staffId: row['staffId'] || staffId,
            status: row['status'] || InventoryTransactionStatus.DRAFT,
            createdAt: row['createdAt'] || formatCurrentDateTime(),
            updatedAt: row['updatedAt'] || formatCurrentDateTime(),
            totalActual,
            branchId: row['branchId'] || 'branch10',
            unitCost,
          };
        })
      );

      const validData = processedData.filter((row) => row !== null);
      if (validData.length === 0) {
        Alert.alert('Lỗi', 'Không có dữ liệu hợp lệ trong file Excel.');
        return;
      }

      let hasInvalidData = false;
      for (const row of validData) {
        if (
          !row.id ||
          row.id.trim() === '' ||
          !row.productId ||
          row.productId.trim() === '' ||
          isNaN(row.stockBefore) ||
          isNaN(row.stockAfter)
        ) {
          hasInvalidData = true;
          break;
        }
      }

      if (hasInvalidData) {
        Alert.alert(
          'Lỗi',
          'Dữ liệu trong file Excel không hợp lệ. Vui lòng kiểm tra lại các trường id, productId, stockBefore, stockAfter.'
        );
        return;
      }

      setExcelData(validData);
      setIsFileSelected(true);
      Alert.alert('Thành công', 'Đã tải dữ liệu từ file Excel.');
    } catch (err) {
      console.error('Error picking file:', err);
      Alert.alert('Lỗi', 'Không thể đọc file Excel: ' + err.message);
    }
  };

  const handleComplete = async () => {
    if (excelData.length === 0) {
      Alert.alert('Lỗi', 'Vui lòng chọn file Excel trước khi hoàn thành.');
      return;
    }

    const branchId = 'branch10';

    try {
      const items: InventoryTransactionDraft[] = excelData.map((row) => ({
        productId: row.productId,
        quantity: row.discrepancy || 0,
        unitCost: row.unitCost || 0,
        stockBefore: row.stockBefore || 0,
        stockAfter: row.stockAfter || 0,
        reason: row.reason || '',
      }));

      const hasInvalidData = items.some(
        (item) =>
          !item.productId ||
          item.productId.trim() === '' ||
          isNaN(item.stockBefore) ||
          isNaN(item.stockAfter) ||
          isNaN(item.unitCost)
      );

      if (hasInvalidData) {
        Alert.alert(
          'Lỗi',
          'Dữ liệu không hợp lệ. Vui lòng kiểm tra productId, stockBefore, stockAfter và unitCost.'
        );
        return;
      }

      const result = await InventoryService.createStockCheck(
        branchId,
        staffId,
        items,
        InventoryTransactionStatus.COMPLETED
      );
      Alert.alert('Thành công', `Đã import thành công với mã: ${result}`);
      // Clear bảng
      setExcelData([]);
      setIsFileSelected(false);
      setFileUri(null);
      // Gọi callback làm mới nếu có
      if (refreshCallback && typeof refreshCallback === 'function') {
        console.log('Calling refreshCallback');
        refreshCallback();
      }
      navigateTo(routes.CHECK_INVENTORY);
    } catch (error) {
      console.error('Error importing from Excel:', error);
      Alert.alert('Lỗi', `Không thể import dữ liệu: ${(error as Error).message}`);
    }
  };

  const renderRowDetail = (row: any) => {
    if (!row) {
      return (
        <Block className="p-4">
          <Text type="medium14" className="text-sm text-red-500">
            Không tìm thấy dữ liệu cho dòng này.
          </Text>
        </Block>
      );
    }

    const handleSave = () => console.log(`Lưu phiếu kiểm kho: ${row.id}`);
    const handlePrint = () => console.log(`In phiếu kiểm kho: ${row.id}`);
    const handleCopy = () => console.log(`Sao chép phiếu kiểm kho: ${row.id}`);
    const handleCancel = () => console.log(`Hủy bỏ phiếu kiểm kho: ${row.id}`);

    return (
      <Block className="bg-white">
        <Text type="bold12" className="mb-2 text-lg font-bold text-gray-800">
          Chi tiết kiểm kho
        </Text>

        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Thông tin
          </Text>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Mã kiểm kho:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.id || 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Thời gian tạo:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.createdAt || formatCurrentDateTime()}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Chi nhánh:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.branchId || 'branch10'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Lý do:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.reason || note || 'N/A'}
            </Text>
          </Block>
        </Block>

        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Mã hàng
          </Text>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Tồn trước:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.stockBefore.toLocaleString()}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Thực tế:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.stockAfter.toLocaleString()}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Chênh lệch:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.discrepancy.toLocaleString()}
            </Text>
          </Block>
        </Block>

        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Số lượng lệch
          </Text>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Lệch tăng:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.increaseDiscrepancy.toLocaleString()}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Lệch giảm:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.decreaseDiscrepancy.toLocaleString()}
            </Text>
          </Block>
        </Block>

        <Block className="mb-4">
          <Block className="flex-row justify-between">
            <Text type="bold12" className="text-sm font-bold text-gray-700">
              Tổng giá trị thực tế:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.totalActual.toLocaleString()} VNĐ
            </Text>
          </Block>
        </Block>

        <Block className="flex-row justify-between">
          <TouchableOpacity
            onPress={handleSave}
            className="flex-row items-center rounded bg-green-500 px-4 py-2">
            <MaterialIcons name="save" size={20} color="white" style={{ marginRight: 8 }} />
            <Text type="medium14" className="text-sm text-white">
              Lưu
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handlePrint}
            className="flex-row items-center rounded bg-gray-500 px-4 py-2">
            <AntDesign name="printer" size={20} color="white" style={{ marginRight: 8 }} />
            <Text type="medium14" className="text-sm text-white">
              In
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleCopy}
            className="flex-row items-center rounded bg-green-500 px-4 py-2">
            <Feather name="copy" size={20} color="white" style={{ marginRight: 8 }} />
            <Text type="medium14" className="text-sm text-white">
              Sao chép
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleCancel}
            className="flex-row items-center rounded bg-red-500 px-4 py-2">
            <Feather name="trash-2" size={20} color="white" style={{ marginRight: 8 }} />
            <Text type="medium14" className="text-sm text-white">
              Hủy bỏ
            </Text>
          </TouchableOpacity>
        </Block>
      </Block>
    );
  };

  return (
    <Block className="flex-1 bg-gray-100">
      <Block className="flex-row items-center justify-between border-b border-gray-200 bg-white p-4">
        <TouchableOpacity
          className="mr-3 flex-row items-center"
          onPress={() => navigateTo(routes.CHECK_INVENTORY)}>
          <AntDesign name="arrowleft" size={24} color="black" />
          <Text type="bold20" className="ml-2 text-lg font-semibold">
            Kiểm kho
          </Text>
        </TouchableOpacity>

        <Block className="flex-row items-center">
          <TouchableOpacity className="mr-4">
            <AntDesign name="bars" size={24} color="black" />
          </TouchableOpacity>
          <TouchableOpacity>
            <Feather name="eye" size={24} color="black" />
          </TouchableOpacity>
        </Block>
      </Block>

      <Block className="border-b border-gray-200 bg-white p-3">
        <Block className="flex-row items-center rounded-lg bg-gray-100 px-3 py-2">
          <Feather name="search" size={18} color="#6b7280" />
          <TextInput
            placeholder="Tìm hàng hóa theo mã hoặc tên (F3)"
            placeholderTextColor="#6b7280"
            className="ml-2 flex-1 text-sm text-gray-800"
          />
          <TouchableOpacity onPress={handlePickFile}>
            <AntDesign name="plus" size={24} color="#000" />
          </TouchableOpacity>
        </Block>
      </Block>

      <Block className="flex-row border-b border-gray-200 bg-white px-3 py-2">
        {['Tất cả', 'Khớp', 'Lệch', 'Chưa kiểm'].map((tab, index) => (
          <Pressable key={index} className="mr-4">
            <Text type="bold14" className="text-sm text-gray-500">
              {tab} (0)
            </Text>
          </Pressable>
        ))}
      </Block>

      <ScrollView className="flex-1">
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
              renderRowDetail={renderRowDetail}
            />
          </Block>
        ) : isFileSelected ? null : (
          <Block className="flex-row border-b border-gray-300 bg-blue-100 px-3 py-2">
            <Text type="bold14" className="w-12 font-semibold text-gray-700">
              STT
            </Text>
            <Text type="bold14" className="flex-1 font-semibold text-gray-700">
              Mã kiểm kê
            </Text>
            <Text type="bold14" className="flex-1 font-semibold text-gray-700">
              Tồn kho trước
            </Text>
          </Block>
        )}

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
              value={note}
              onChangeText={setNote}
            />
          </Block>
        </Block>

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

        <Block className="flex-row justify-between border-t border-gray-200 bg-white px-4 py-4">
          <TouchableOpacity className="mr-2 flex-1 items-center rounded-xl bg-blue-600 py-3">
            <Text type="bold14" className="font-semibold text-white">
              Lưu tạm
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="ml-2 flex-1 items-center rounded-xl bg-green-600 py-3"
            onPress={handleComplete}>
            <Text type="bold14" className="font-semibold text-white">
              Hoàn thành
            </Text>
          </TouchableOpacity>
        </Block>
      </ScrollView>
    </Block>
  );
};
