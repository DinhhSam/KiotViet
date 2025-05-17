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
import { AntDesign, Feather, MaterialIcons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as XLSX from 'xlsx';
import routes from '@navigation/routes';
import { requestCloseDrawer, requestNavigate } from '@services/NavigationService';
import { Block, Table, Text } from '@components';
import { formatCurrentDateTime } from '@utils/dateTime';
import { DrawerParamList } from '@navigation/Stack';
import SupplierService from 'firebase/service/supplyService';
import { useAppSelector } from '@hooks';
import { ImportOrder, ImportOrderStatus } from 'firebase/types/import-order';
import COLLECTIONS from 'firebase/collectionNames';
import firestore from '@react-native-firebase/firestore';

export const ImpFileReturnImportedGoods = ({ route }: { route: any }) => {
  const authState = useAppSelector((state) => state.root?.auth || { user: null });
  const branchId = authState?.user?.branch || 'default-branch';
  const userName = authState?.user?.name || 'Unknown User';
  const [excelData, setExcelData] = useState<any[]>([]);
  const [isFileSelected, setIsFileSelected] = useState(false);
  const [note, setNote] = useState<string>('');
  const [status, setStatus] = useState<string>('returned');

  const { updateInventories } = route.params || {};

  const formatCurrency = (num: number) =>
    num.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });

  const navigateTo = (route?: keyof DrawerParamList) => {
    if (route) {
      requestCloseDrawer();
      requestNavigate(route);
    } else {
      console.log('Item without route clicked or section header');
    }
  };

  // Hàm để đặt lại trạng thái về ban đầu
  const resetForm = () => {
    setExcelData([]); // Đặt lại dữ liệu Excel về rỗng
    setIsFileSelected(false); // Đặt lại trạng thái chọn file
    setNote(''); // Đặt lại ghi chú về rỗng
    // Không cần đặt lại status vì nó đã được đặt mặc định là 'returned'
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

      if (jsonData.length > 0) {
        const requiredColumns = ['productId', 'productName', 'quantity', 'supplierName'];
        const missingColumns = requiredColumns.filter((col) => !jsonData[0].hasOwnProperty(col));
        if (missingColumns.length > 0) {
          Alert.alert(
            'Lỗi',
            `File Excel thiếu các cột: ${missingColumns.join(', ')}. Vui lòng kiểm tra lại file.`
          );
          return;
        }
      }

      console.log('Excel Data:', jsonData);

      setExcelData(jsonData);
      setIsFileSelected(true);
      Alert.alert('Thành công', 'Đã tải dữ liệu từ file Excel.');
    } catch (err) {
      console.error('Error picking file:', err);
      Alert.alert('Lỗi', 'Không thể đọc file Excel: ' + (err as Error).message);
    }
  };

  const handleComplete = async () => {
    if (excelData.length === 0) {
      Alert.alert('Lỗi', 'Không có dữ liệu để nhập. Vui lòng chọn file Excel trước.');
      return;
    }

    try {
      const returnId = firestore()
        .collection(COLLECTIONS.SUPPLY)
        .doc(branchId)
        .collection(COLLECTIONS.IMPORTS)
        .doc().id;

      const firstRow = excelData[0];

      const importOrder: ImportOrder = {
        id: returnId,
        orderCode: firstRow['orderCode'] || '',
        supplierName: firstRow['supplierName'] || 'Unknown Supplier',
        supplierId: firstRow['supplierId'] || '',
        branchId: branchId,
        createdBy: userName,
        returnBy: userName,
        total: Number(firstRow['total']) || 0,
        totalAmount: Number(firstRow['totalAmount']) || 0,
        amountToPay: Number(firstRow['amountToPay']) || 0,
        paidByCash: Number(firstRow['paidByCash']) || 0,
        paidByBank: Number(firstRow['paidByBank']) || 0,
        discount: Number(firstRow['discount']) || 0,
        debt: Number(firstRow['debt']) || 0,
        items: excelData.map((row) => ({
          productId: row['productId'] || '',
          productName: row['productName'] || '',
          quantity: Number(row['quantity']) || 0,
          unitPrice: Number(row['unitPrice']) || 0,
          discount: Number(row['discount']) || 0,
        })),
        totalQuantity: excelData.reduce((sum, row) => sum + (Number(row['quantity']) || 0), 0),
        totalItems: excelData.length,
        status: ImportOrderStatus.RETURN,
        note: note,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await checkInventory(importOrder);

      await SupplierService.importReturn(importOrder);

      if (updateInventories) {
        updateInventories(importOrder);
      }

      // Đặt lại trạng thái sau khi lưu thành công
      resetForm();

      Alert.alert('Thành công', 'Đã nhập đơn trả hàng thành công.');
      navigateTo(routes.RETURN_IMPORTED_GOODS);
    } catch (err) {
      console.error('Error importing return order:', err);
      const errorMessage = (err as Error).message;
      if (errorMessage.includes('Không tìm thấy đơn nhập hàng')) {
        Alert.alert('Lỗi', 'Không tìm thấy đơn nhập hàng để trả. Vui lòng kiểm tra lại.');
      } else if (errorMessage.includes('không đủ số lượng để trả')) {
        Alert.alert('Lỗi', 'Không đủ số lượng để trả hàng: ' + errorMessage);
      } else {
        Alert.alert('Lỗi', 'Không thể nhập đơn trả hàng: ' + errorMessage);
      }
    }
  };

  const handleSaveDraft = async () => {
    Alert.alert('Thông báo', 'Tính năng lưu tạm chưa được triển khai.');
  };

  const checkInventory = async (importOrder: ImportOrder) => {
    for (const item of importOrder.items) {
      const productRef = firestore()
        .collection(COLLECTIONS.PRODUCTS)
        .doc(branchId)
        .collection(COLLECTIONS.PRODUCTS)
        .doc(item.productId);
      const productDoc = await productRef.get();
      if (!productDoc.exists) {
        throw new Error(`Không tìm thấy sản phẩm có ID: ${item.productId}`);
      }
      const currentInventory = productDoc.data()?.inventory?.current || 0;
      if (currentInventory < item.quantity) {
        throw new Error(`Sản phẩm ${item.productId} không đủ số lượng để trả`);
      }
    }
  };

  const transformedData = excelData.map((row) => ({
    id: row['orderCode'] || '',
    orderCode: row['orderCode'] || '',
    supplierName: row['supplierName'] || '',
    supplierId: row['supplierId'] || '',
    branchId: row['branchId'] || '',
    createdBy: row['createdBy'] || '',
    returnBy: row['returnBy'] || '',
    total: row['total'] || 0,
    totalAmount: row['totalAmount'] || 0,
    amountToPay: row['amountToPay'] || 0,
    paidByCash: row['paidByCash'] || 0,
    paidByBank: row['paidByBank'] || 0,
    discount: row['discount'] || 0,
    items: [
      {
        productId: row['productId'] || '',
        productName: row['productName'] || '',
        quantity: Number(row['quantity']) || 0,
        unitPrice: Number(row['unitPrice']) || 0,
      },
    ],
    totalQuantity: row['quantity'] || 0,
    totalItems: 1,
  }));

  const columns = [
    {
      key: 'productId',
      title: 'Mã sản phẩm',
      render: (val, row) => <Text>{row.items[0]?.productId || '---'}</Text>,
    },
    {
      key: 'productName',
      title: 'Tên sản phẩm',
      render: (val, row) => <Text>{row.items[0]?.productName || '---'}</Text>,
    },
    {
      key: 'quantity',
      title: 'Số lượng trả',
      render: (val, row) => <Text>{row.items[0]?.quantity || 0}</Text>,
    },
  ];

  const renderRowDetail = (row: ImportOrder) => {
    if (!row) {
      return (
        <Block className="p-4">
          <Text type="medium14" className="text-sm text-red-500">
            Không tìm thấy dữ liệu cho dòng này.
          </Text>
        </Block>
      );
    }

    const handleSave = () => {
      console.log(`Lưu đơn trả hàng nhập: ${row.id}`);
    };

    const handlePrint = () => {
      console.log(`In đơn trả hàng nhập: ${row.id}`);
    };

    const handleCopy = () => {
      console.log(`Sao chép đơn trả hàng nhập: ${row.id}`);
    };

    const handleCancel = () => {
      console.log(`Hủy bỏ đơn trả hàng nhập: ${row.id}`);
    };

    return (
      <Block className="bg-white p-4">
        <Text type="bold12" className="mb-3 text-lg font-bold text-gray-800">
          Chi tiết đơn trả hàng nhập
        </Text>

        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Thông tin
          </Text>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Mã đơn trả hàng:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.id || 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Mã đơn nhập:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.orderCode || 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Nhà cung cấp:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.supplierName || 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              ID nhà cung cấp:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.supplierId || 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Chi nhánh:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.branchId || 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Người tạo:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.createdBy || 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Người trả:
            </Text>
            <Text type="medium14" className="text.sm text-gray-800">
              {row.returnBy || 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text.sm text-gray-600">
              Tổng tiền:
            </Text>
            <Text type="medium14" className="text.sm text-gray-800">
              {row.total ? formatCurrency(row.total) : 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text.sm text-gray-600">
              Tổng số tiền:
            </Text>
            <Text type="medium14" className="text.sm text-gray-800">
              {row.totalAmount ? formatCurrency(row.totalAmount) : 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text.sm text-gray-600">
              Số tiền cần trả:
            </Text>
            <Text type="medium14" className="text.sm text-gray-800">
              {row.amountToPay ? formatCurrency(row.amountToPay) : 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text.sm text-gray-600">
              Thanh toán bằng tiền mặt:
            </Text>
            <Text type="medium14" className="text.sm text-gray-800">
              {row.paidByCash ? formatCurrency(row.paidByCash) : 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text.sm text-gray-600">
              Thanh toán qua ngân hàng:
            </Text>
            <Text type="medium14" className="text.sm text-gray-800">
              {row.paidByBank ? formatCurrency(row.paidByBank) : 'N/A'}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text.sm text-gray-600">
              Giảm giá:
            </Text>
            <Text type="medium14" className="text.sm text-gray-800">
              {row.discount ? formatCurrency(row.discount) : 'N/A'}
            </Text>
          </Block>
        </Block>

        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Danh sách sản phẩm
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={true}>
            <Block className="rounded-lg border border-gray-200">
              <Block className="flex-row border-b border-gray-300 bg-blue-100 py-2">
                <Text className="w-[100px] px-2 font-bold text-gray-800" type={'regular12'}>
                  Mã hàng
                </Text>
                <Text className="w-[150px] px-2 font-bold text-gray-800" type={'regular12'}>
                  Tên hàng
                </Text>
                <Text
                  className="w-[80px] px-2 text-center font-bold text-gray-800"
                  type={'regular12'}>
                  Số lượng
                </Text>
                <Text
                  className="w-[100px] px-2 text-right font-bold text-gray-800"
                  type={'regular12'}>
                  Đơn giá
                </Text>
                <Text
                  className="w-[100px] px-2 text-right font-bold text-gray-800"
                  type={'regular12'}>
                  Thành tiền
                </Text>
              </Block>
              {row.items && row.items.length > 0 ? (
                row.items.map((item: any, index: number) => (
                  <Block
                    key={index}
                    className={`flex-row items-center border-b border-gray-200 py-2 ${
                      index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                    }`}>
                    <Text className="w-[100px] px-2 text-sm text-gray-700" type={'regular12'}>
                      {item.productId || 'N/A'}
                    </Text>
                    <Text
                      className="w-[150px] px-2 text-sm font-medium text-gray-800"
                      type={'regular12'}>
                      {item.productName || 'N/A'}
                    </Text>
                    <Text
                      className="w-[80px] px-2 text-center text-sm text-gray-600"
                      type={'regular12'}>
                      {item.quantity || 0}
                    </Text>
                    <Text
                      className="w-[100px] px-2 text-right text-sm text-gray-600"
                      type={'regular12'}>
                      {formatCurrency(item.unitPrice || 0)}
                    </Text>
                    <Text
                      className="w-[100px] px-2 text-right text-sm font-semibold text-gray-800"
                      type={'regular12'}>
                      {formatCurrency((item.quantity || 0) * (item.unitPrice || 0))}
                    </Text>
                  </Block>
                ))
              ) : (
                <Block className="px-4 py-2">
                  <Text className="text-center text-sm text-gray-600">
                    Không có sản phẩm trong đơn trả hàng này.
                  </Text>
                </Block>
              )}
            </Block>
          </ScrollView>
        </Block>

        <Block className="mb-4">
          <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
            Tổng kết
          </Text>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Tổng số lượng:
            </Text>
            <Text type="medium14" className="text-sm text-gray-800">
              {row.totalQuantity ||
                (row.items ? row.items.reduce((sum, item) => sum + (item.quantity || 0), 0) : 0)}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text-sm text-gray-600">
              Tổng mặt hàng:
            </Text>
            <Text type="medium14" className="text.sm text-gray-800">
              {row.items ? row.items.length : 0}
            </Text>
          </Block>
          <Block className="mb-2 flex-row justify-between">
            <Text type="medium14" className="text.sm text-gray-600">
              Tổng tiền:
            </Text>
            <Text type="medium14" className="text.sm text-gray-800">
              {row.total ? formatCurrency(row.total) : 'N/A'}
            </Text>
          </Block>
        </Block>

        <Block className="flex-row justify-between">
          <TouchableOpacity
            onPress={handleSave}
            className="flex-row items-center rounded bg-green-500 px-4 py-2">
            <MaterialIcons name="save" size={20} color="white" style={{ marginRight: 8 }} />
            <Text type="medium14" className="text.sm text-white">
              Lưu
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handlePrint}
            className="flex-row items-center rounded bg-gray-500 px-4 py-2">
            <AntDesign name="printer" size={20} color="white" style={{ marginRight: 8 }} />
            <Text type="medium14" className="text.sm text-white">
              In
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleCopy}
            className="flex-row items-center rounded bg-green-500 px-4 py-2">
            <Feather name="copy" size={20} color="white" style={{ marginRight: 8 }} />
            <Text type="medium14" className="text.sm text-white">
              Sao chép
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleCancel}
            className="flex-row items-center rounded bg-red-500 px-4 py-2">
            <Feather name="trash-2" size={20} color="white" style={{ marginRight: 8 }} />
            <Text type="medium14" className="text.sm text-white">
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
          onPress={() => navigateTo(routes.RETURN_IMPORTED_GOODS)}>
          <AntDesign name="arrowleft" size={24} color="black" />
          <Text type="bold20" className="ml-2 text-lg font-semibold">
            Trả hàng nhập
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
            className="text.sm mx-2 flex-1 text-gray-800"
          />
          <TouchableOpacity onPress={handlePickFile}>
            <AntDesign name="plus" size={18} color="#6b7280" />
          </TouchableOpacity>
        </Block>
      </Block>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        className="flex-1">
        <ScrollView className="flex-1 p-3">
          {excelData.length > 0 ? (
            <Block className="flex-1">
              <Table
                columns={columns}
                data={transformedData}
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
                Mã sản phẩm
              </Text>
              <Text type="bold14" className="flex-1 font-semibold text-gray-700">
                Tên sản phẩm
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
                  {userName}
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
              <Text type="bold14" className="text.sm text-gray-500">
                Mã kiểm kho
              </Text>
              <Block>
                <TextInput placeholder="Mã phiếu tự động" editable={false} />
                <Block className="w-200 mt-1 h-[1px] bg-gray-300" />
              </Block>
            </Block>

            <Block className="mb-3 flex-row justify-between">
              <Text type="bold14" className="text.sm text-gray-500">
                Trạng thái
              </Text>
              <Text type="bold14" className="text-gray-700">
                {status}
              </Text>
            </Block>

            <Block className="mb-3 flex-row justify-between">
              <Text type="bold14" className="text.sm text-gray-500">
                Tổng SL thực tế
              </Text>
              <Text type="bold14" className="text-gray-700">
                {excelData.reduce(
                  (sum, row) => sum + (Number(row['quantity'] || row['Số lượng']) || 0),
                  0
                )}
              </Text>
            </Block>

            <Block className="flex-row items-center">
              <Feather name="edit-2" size={16} color="gray" />
              <Text type="bold14" className="text.sm ml-2 text-gray-500">
                Ghi chú
              </Text>
            </Block>
            <Block>
              <TextInput
                placeholder="Nhập ghi chú"
                multiline
                className="text.sm border-b border-blue-200 py-1 text-gray-800"
                style={{ padding: 0 }}
                value={note}
                onChangeText={setNote}
              />
            </Block>
          </Block>

          <Block className="border-t border-gray-200 bg-gray-50 px-4 py-3">
            <Text type="bold14" className="text.sm mb-1 text-gray-500">
              Kiểm gần đây
            </Text>
            <Block className="rounded-md border border-gray-200 bg-white p-3">
              <Text type="bold14" className="text.sm italic text-gray-400">
                Không có dữ liệu
              </Text>
            </Block>
          </Block>

          <Block className="flex-row justify-between border-t border-gray-200 bg-white px-4 py-4">
            <TouchableOpacity
              className="mr-2 flex-1 items-center rounded-xl bg-blue-600 py-3"
              onPress={handleSaveDraft}>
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
      </KeyboardAvoidingView>
    </Block>
  );
};
