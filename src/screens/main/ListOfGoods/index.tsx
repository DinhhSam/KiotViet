import React, { useState, useMemo, useRef } from 'react';
import { Block, Text, Table } from '@components';
import { TableColumns } from './components/colums';
import { Alert, TouchableOpacity, Image, Platform, Modal, TextInput, Keyboard } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import Entypo from '@expo/vector-icons/Entypo';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ProductHeader } from '@components';
import * as XLSX from 'xlsx';
import RNFS from 'react-native-fs';
import Share from 'react-native-share';
import * as DocumentPicker from 'expo-document-picker';

// Hàm tạo dữ liệu sản phẩm mẫu
const generateProducts = (count: number) => {
  const products = [];
  for (let i = 120; i <= count; i++) {
    products.push({
      id: `SP1251152${i}`,
      name: `PRODUCT ${i}`,
      salePrice: 50000 + i * 1000,
      capitalPrice: 50000 + i * 500,
      costPrice: 0,
      stock: 0,
      createdAt: `11/04/2025 07:${i < 10 ? '0' + i : i}`,
      outOfStockDate: '---',
      image: 'https://cdn-app.kiotviet.vn/retailler/Content/img/default-product.png',
      group: 'PHÂN BÓN LÁ',
      type: 'Hàng hóa',
      note: `note${i}`,
      stockLimit: '0 > 999,999,999',
      weight: `${i}kg`,
      supplier: `shoppe${i}`,
      position: `${i}`,
      brand: `Thuong hieu ${i}`,
      description: `Mo ta ${i}`,
      isDirectSale: true,
      isPointAccumulated: false,
    });
  }
  return products;
};

// Tạo products ban đầu
let initialProducts = generateProducts(1000);

export const ListOfGoods = () => {
  const [selected, setSelected] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [sortState, setSortState] = useState<{
    id: 'asc' | 'desc' | 'none';
    name: 'asc' | 'desc' | 'none';
    salePrice: 'desc' | 'asc' | 'none';
    star: 'asc' | 'desc' | 'favoritesFirst' | 'none';
  }>({
    id: 'none',
    name: 'none',
    salePrice: 'none',
    star: 'none',
  });
  const [exportModalVisible, setExportModalVisible] = useState(false); // Modal cho export
  const [fileName, setFileName] = useState(''); // Tên file export
  const [products, setProducts] = useState(initialProducts); // State để quản lý danh sách sản phẩm
  const exportInputRef = useRef<TextInput>(null);

  const toggleSelect = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleSort = (
    column: 'id' | 'name' | 'salePrice' | 'star',
    mode: 'asc' | 'desc' | 'favoritesFirst' | 'none'
  ) => {
    setSortState((prev) => {
      const newSortState = {
        id: column === 'id' ? mode : 'none',
        name: column === 'name' ? mode : 'none',
        salePrice: column === 'salePrice' ? mode : 'none',
        star: column === 'star' ? mode : 'none',
      };
      return newSortState;
    });
  };

  const sortedProducts = useMemo(() => {
    let updatedProducts = [...products];

    if (sortState.star === 'asc') {
      updatedProducts.sort((a, b) => a.id.localeCompare(b.id));
    } else if (sortState.star === 'desc') {
      updatedProducts.sort((a, b) => b.id.localeCompare(a.id));
    } else if (sortState.star === 'favoritesFirst') {
      updatedProducts.sort((a, b) => {
        const aIsFavorite = favorites.includes(a.id) ? -1 : 1;
        const bIsFavorite = favorites.includes(b.id) ? -1 : 1;
        return aIsFavorite - bIsFavorite;
      });
    }

    if (sortState.id === 'asc') {
      updatedProducts.sort((a, b) => a.id.localeCompare(b.id));
    } else if (sortState.id === 'desc') {
      updatedProducts.sort((a, b) => b.id.localeCompare(a.id));
    }

    if (sortState.name === 'asc') {
      updatedProducts.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortState.name === 'desc') {
      updatedProducts.sort((a, b) => b.name.localeCompare(a.name));
    }

    if (sortState.salePrice === 'desc') {
      updatedProducts.sort((a, b) => b.salePrice - a.salePrice);
    } else if (sortState.salePrice === 'asc') {
      updatedProducts.sort((a, b) => a.salePrice - b.salePrice);
    }

    return updatedProducts;
  }, [sortState, favorites, products]);

  const columns = TableColumns({
    products: products,
    selected,
    favorites,
    toggleSelect,
    toggleFavorite,
    handleSort,
    sortState,
  });

  // Hàm import file Excel sử dụng expo-document-picker
  const handleImportExcel = async () => {
    try {
      // Mở giao diện chọn file với expo-document-picker
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/vnd.ms-excel', // .xls
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
        ],
        copyToCacheDirectory: true, // Đảm bảo file được sao chép vào bộ nhớ cache để đọc
      });

      // Kiểm tra nếu người dùng hủy chọn file
      if (!result.assets || result.canceled) {
        Alert.alert('Hủy', 'Bạn đã hủy chọn file.');
        return;
      }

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

      // Chuyển nội dung file thành workbook
      const workbook = XLSX.read(fileContent, { type: 'base64' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      console.log('Dữ liệu từ file Excel:', jsonData);

      // Ánh xạ dữ liệu từ file Excel vào cấu trúc sản phẩm
      const importedProducts = jsonData.map((item: any) => ({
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

      // Cập nhật danh sách sản phẩm
      setProducts(importedProducts);
      Alert.alert('Thành công', `Đã import ${importedProducts.length} sản phẩm từ file Excel.`);
    } catch (error) {
      console.error('Lỗi khi import file Excel:', error);
      Alert.alert('Lỗi', `Không thể import file Excel: ${error.message}`);
    }
  };

  const handleExportWithFileName = async (customFileName: string) => {
    let tempFilePath = '';
    try {
      console.log('Bắt đầu export dữ liệu...');
      const exportData = sortedProducts.map((product) => ({
        ID: product.id || '',
        Name: product.name || '',
        SalePrice: product.salePrice || 0,
        CapitalPrice: product.capitalPrice || 0,
        Stock: product.stock || 0,
        CreatedAt: product.createdAt || '',
        OutOfStockDate: product.outOfStockDate || '',
        Group: product.group || '',
        Type: product.type || '',
        Note: product.note || '',
        StockLimit: product.stockLimit || '',
        Weight: product.weight || '',
        Supplier: product.supplier || '',
        Position: product.position || '',
        Brand: product.brand || '',
        Description: product.description || '',
        IsDirectSale: product.isDirectSale ? 'Yes' : 'No',
        IsPointAccumulated: product.isPointAccumulated ? 'Yes' : 'No',
      }));

      console.log('Dữ liệu export:', exportData.length, 'bản ghi');

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Products');

      console.log('Đã tạo workbook Excel');

      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'base64' });
      console.log('Đã tạo buffer Excel, kích thước:', excelBuffer.length);

      const sanitizedFileName =
        customFileName.trim() === ''
          ? `Products_${Date.now()}`
          : customFileName.replace(/[^a-zA-Z0-9-_]/g, '_');
      const finalFileName = sanitizedFileName.endsWith('.xlsx')
        ? sanitizedFileName
        : `${sanitizedFileName}.xlsx`;

      tempFilePath = `${RNFS.DocumentDirectoryPath}/${finalFileName}`;
      console.log('Đường dẫn file tạm:', tempFilePath);

      await RNFS.writeFile(tempFilePath, excelBuffer, 'base64');
      console.log('Đã ghi file tạm thành công');

      if (Platform.OS === 'ios') {
        const isSimulator = !!((await RNFS.exists('/Applications')) === false);

        if (isSimulator) {
          console.log('Đang chạy trên iOS simulator, lưu file vào DocumentDirectoryPath...');
          const destinationPath = `${RNFS.DocumentDirectoryPath}/${finalFileName}`;

          const fileExistsOnIOS = await RNFS.exists(destinationPath);
          if (fileExistsOnIOS) {
            await RNFS.unlink(tempFilePath);
            Alert.alert(
              'Trùng tên file',
              `File "${finalFileName}" đã tồn tại trong DocumentDirectory. Vui lòng đặt lại tên.`,
              [{ text: 'OK', onPress: () => setExportModalVisible(true) }]
            );
            return;
          }

          await RNFS.copyFile(tempFilePath, destinationPath);
          console.log('Đã sao chép file trên iOS simulator');
          await RNFS.unlink(tempFilePath);
          console.log('Đã xóa file tạm trên iOS');
          Alert.alert(
            'Thành công',
            `File "${finalFileName}" đã được lưu vào DocumentDirectory trên simulator.`
          );
        } else {
          const shareOptions = {
            url: `file://${tempFilePath}`,
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            filename: finalFileName,
          };

          await Share.open(shareOptions);
          console.log('Đã mở menu chia sẻ trên iOS');
          await RNFS.unlink(tempFilePath);
          console.log('Đã xóa file tạm trên iOS');
          Alert.alert('Thành công', `File "${finalFileName}" đã được lưu hoặc chia sẻ.`);
        }
      } else {
        const downloadPath = `${RNFS.DownloadDirectoryPath}/${finalFileName}`;
        console.log('Kiểm tra file trong thư mục Download trên Android:', downloadPath);

        const fileExists = await RNFS.exists(downloadPath);
        if (fileExists) {
          await RNFS.unlink(tempFilePath);
          Alert.alert(
            'Trùng tên file',
            `File "${finalFileName}" đã tồn tại trong thư mục Download. Vui lòng đặt lại tên.`,
            [{ text: 'OK', onPress: () => setExportModalVisible(true) }]
          );
          return;
        }

        await RNFS.copyFile(tempFilePath, downloadPath);
        console.log('Đã sao chép file trên Android');
        await RNFS.unlink(tempFilePath);
        console.log('Đã xóa file tạm trên Android');
        Alert.alert('Thành công', `File "${finalFileName}" đã được lưu vào thư mục Download.`);
      }
    } catch (error) {
      console.error('Lỗi chi tiết khi export file Excel:', error);
      if (error.message.includes('User did not share')) {
        const fileToDelete = customFileName.endsWith('.xlsx')
          ? customFileName
          : `${customFileName}.xlsx`;
        const filePathToDelete = `${RNFS.DocumentDirectoryPath}/${fileToDelete}`;
        console.log('Xóa file tạm khi hủy:', filePathToDelete);
        await RNFS.unlink(filePathToDelete).catch((unlinkErr) => {
          console.error('Lỗi khi xóa file tạm:', unlinkErr);
        });
        Alert.alert('Đã hủy', 'Hủy lưu file.');
      } else {
        if (tempFilePath) {
          await RNFS.unlink(tempFilePath).catch((unlinkErr) => {
            console.error('Lỗi khi xóa file tạm:', unlinkErr);
          });
        }
        Alert.alert('Lỗi', `Không thể export dữ liệu ra Excel: ${error.message}`);
      }
    }
  };

  const exportDataToExcel = () => {
    setFileName('');
    setExportModalVisible(true);
  };

  const handleConfirmExport = () => {
    exportInputRef.current?.blur();
    Keyboard.dismiss();
    setTimeout(() => {
      setExportModalVisible(false);
      handleExportWithFileName(fileName);
    }, 300);
  };

  const handleCancelExport = () => {
    exportInputRef.current?.blur();
    Keyboard.dismiss();
    setTimeout(() => {
      setExportModalVisible(false);
    }, 300);
  };

  const handleSubmitEditingExport = () => {
    exportInputRef.current?.blur();
    Keyboard.dismiss();
  };

  const renderRowDetail = (row: any) => {
    const handleUpdate = () => {
      Alert.alert('Cập nhật', `Cập nhật sản phẩm ${row.id}`);
    };

    const handlePrintLabel = () => {
      Alert.alert('In tem mã', `In tem mã cho sản phẩm ${row.id}`);
    };

    const handleCopy = () => {
      Alert.alert('Sao chép', `Sao chép sản phẩm ${row.id}`);
    };

    const handleStopBusiness = () => {
      Alert.alert('Ngừng kinh doanh', `Ngừng kinh doanh sản phẩm ${row.id}`);
    };

    const handleDelete = () => {
      Alert.alert('Xóa', `Xóa sản phẩm ${row.id}`);
    };

    return (
      <Block className="p-4">
        <Text type="bold12" className="mb-2 text-center text-lg font-bold">
          {row.name}
        </Text>
        <Block className="mb-4 flex-row justify-center">
          <Block className="mx-1 flex-row items-center rounded bg-green-500 px-2 py-1">
            <AntDesign name="check" size={16} color="#fff" />
            <Text type="bold12" className="ml-1 text-xs text-white">
              Bán trực tiếp
            </Text>
          </Block>
          <Block className="mx-1 flex-row items-center rounded bg-red-500 px-2 py-1">
            <AntDesign name="close" size={16} color="#fff" />
            <Text type="bold12" className="ml-1 text-xs text-white">
              Không tích điểm
            </Text>
          </Block>
        </Block>
        <Image
          source={{ uri: row.image }}
          className="mb-4 h-32 w-32 self-center"
          resizeMode="contain"
        />
        <Block className="mb-4">
          {row?.id && (
            <>
              <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
                Mã hàng: {row.id}
              </Text>
              <Block className="mt-1 h-[1px] w-full bg-gray-300" />
            </>
          )}
          {row?.description && (
            <>
              <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
                Mô tả: {row.description}
              </Text>
              <Block className="mt-1 h-[1px] w-full bg-gray-300" />
            </>
          )}
          {row?.group && (
            <>
              <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
                Nhóm hàng: {row.group}
              </Text>
              <Block className="mt-1 h-[1px] w-full bg-gray-300" />
            </>
          )}
          {row?.type && (
            <>
              <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
                Loại hàng: {row.type}
              </Text>
              <Block className="mt-1 h-[1px] w-full bg-gray-300" />
            </>
          )}
          {row?.brand && (
            <>
              <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
                Thuong hiệu: {row.brand}
              </Text>
              <Block className="mt-1 h-[1px] w-full bg-gray-300" />
            </>
          )}
          {row?.note && (
            <>
              <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
                Ghi chú đặt hàng: {row.note}
              </Text>
              <Block className="mt-1 h-[1px] w-full bg-gray-300" />
            </>
          )}
          {row?.stockLimit && (
            <>
              <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
                Định mức tồn: {row.stockLimit}
              </Text>
              <Block className="mt-1 h-[1px] w-full bg-gray-300" />
            </>
          )}
          {row?.salePrice && (
            <>
              <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
                Giá bán: {row.salePrice.toLocaleString()}
              </Text>
              <Block className="mt-1 h-[1px] w-full bg-gray-300" />
            </>
          )}
          {row?.capitalPrice && (
            <>
              <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
                Giá vốn: {row.capitalPrice.toLocaleString()}
              </Text>
              <Block className="mt-1 h-[1px] w-full bg-gray-300" />
            </>
          )}
          {row?.supplier && (
            <>
              <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
                Nhà cung cấp: {row.supplier}
              </Text>
              <Block className="mt-1 h-[1px] w-full bg-gray-300" />
            </>
          )}
          {row?.weight && (
            <>
              <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
                Trọng lượng: {row.weight}
              </Text>
              <Block className="mt-1 h-[1px] w-full bg-gray-300" />
            </>
          )}
          {row?.position && (
            <>
              <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
                Vị trí: {row.position}
              </Text>
            </>
          )}
        </Block>
        <Block className="flex-row flex-wrap justify-center">
          <TouchableOpacity
            className="m-1 flex-row items-center justify-center rounded bg-green-500 px-4 py-2"
            onPress={handleUpdate}>
            <AntDesign name="check" size={15} color="#fff" />
            <Text type="bold12" className="text-center text-sm font-bold text-white">
              Cập nhật
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="m-1 flex-row items-center justify-center rounded bg-gray-500 px-4 py-2"
            onPress={handlePrintLabel}>
            <MaterialCommunityIcons name="barcode" size={24} color="#fff" />
            <Text type="bold12" className="ml-2 text-center text-sm font-bold text-white">
              In tem mã
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="m-1 flex-row items-center justify-center rounded bg-green-500 px-4 py-2"
            onPress={handleCopy}>
            <FontAwesome6 name="copy" size={15} color="#fff" />
            <Text type="bold12" className="ml-2 text-center text-sm font-bold text-white">
              Sao chép
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="m-1 flex-row items-center justify-end rounded bg-red-500 px-4 py-2"
            onPress={handleStopBusiness}>
            <Entypo name="lock" size={15} color="#fff" />
            <Text type="bold12" className="ml-2 text-center text-sm font-bold text-white">
              Ngừng kinh doanh
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="m-1 flex-row items-center justify-center rounded bg-red-500 px-4 py-2"
            onPress={handleDelete}>
            <AntDesign name="delete" size={15} color="#fff" />
            <Text type="bold12" className="ml-2 text-center text-sm font-bold text-white">
              Xóa
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="m-1 flex-row items-center justify-end rounded bg-red-500 px-4 py-2"
            onPress={handleDelete}>
            <AntDesign name="shoppingcart" size={18} color="#fff" />
            <Text type="bold12" className="ml-2 text-center text-sm font-bold text-white">
              Nhập hàng
            </Text>
          </TouchableOpacity>
        </Block>
      </Block>
    );
  };

  return (
    <Block className="flex-1 bg-white">
      {/* Modal cho Export */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={exportModalVisible}
        onRequestClose={handleCancelExport}>
        <Block className="flex-1 items-center justify-center bg-black/50">
          <Block className="w-[300px] items-center rounded-lg bg-white p-5">
            <Text type="bold12" className="mb-4 text-lg font-bold">
              Nhập Tên File
            </Text>
            <TextInput
              ref={exportInputRef}
              className="mb-5 w-full rounded-md border border-gray-300 p-3"
              placeholder="Nhập tên file (không cần .xlsx)"
              value={fileName}
              onChangeText={setFileName}
              onSubmitEditing={handleSubmitEditingExport}
              returnKeyType="done"
              blurOnSubmit={true}
            />
            <Block className="w-full flex-row justify-between">
              <TouchableOpacity
                className="w-[45%] items-center rounded-md bg-red-500 p-3"
                onPress={handleCancelExport}>
                <Text type="bold12" className="font-bold text-white">
                  Hủy
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="w-[45%] items-center rounded-md bg-green-500 p-3"
                onPress={handleConfirmExport}>
                <Text type="bold12" className="font-bold text-white">
                  Export
                </Text>
              </TouchableOpacity>
            </Block>
          </Block>
        </Block>
      </Modal>

      {/* Nút Import và Export trên màn hình */}
      <Block className="flex-row justify-between p-4">
        <TouchableOpacity
          className="mr-2 flex-row items-center justify-center rounded bg-blue-500 px-4 py-2"
          onPress={exportDataToExcel}>
          <AntDesign name="download" size={18} color="#fff" />
          <Text type="bold12" className="ml-2 text-center text-sm font-bold text-white">
            Export ra Excel
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-row items-center justify-center rounded bg-green-500 px-4 py-2"
          onPress={handleImportExcel}>
          <Ionicons name="cloud-upload-outline" size={18} color="#fff" />
          <Text type="bold12" className="ml-2 text-center text-sm font-bold text-white">
            Import từ Excel
          </Text>
        </TouchableOpacity>
      </Block>

      {/* Phần còn lại của màn hình */}
      <Block className="mt-2 flex-1">
        <ProductHeader />
        <Table
          columns={columns}
          data={sortedProducts}
          containerClassName="px-2"
          headerRowClassName="bg-blue-100 border-b border-gray-300 py-2"
          headerCellClassName="text-xs font-bold text-gray-700 px-2"
          rowClassName="border-b border-gray-200 py-2"
          cellClassName="text-xs text-gray-800 px-2"
          itemsPerPage={15}
          renderRowDetail={renderRowDetail}
        />
      </Block>
    </Block>
  );
};
