import React, { useState, useMemo, useRef } from 'react';
import { Block, Text, Table } from '@components';
import { TableColumns } from './components/colums';
import Layout from '@components/common/Layout';
import Header from '@components/common/Header';
import { Alert, TouchableOpacity, Image, Platform, Modal, TextInput, Keyboard } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import Entypo from '@expo/vector-icons/Entypo';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ProductHeader } from '@components';
import * as XLSX from 'xlsx';
import RNFS from 'react-native-fs';
import DocumentPicker from '@react-native-documents/picker';
import Share from 'react-native-share';

// Hàm tạo dữ liệu sản phẩm mẫu
const generateProducts = (count: number) => {
  const products = [];
  for (let i = 1; i <= count; i++) {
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

// Tạo products một lần duy nhất
const initialProducts = generateProducts(1000);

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
  const [modalVisible, setModalVisible] = useState(false);
  const [fileName, setFileName] = useState('');
  const textInputRef = useRef<TextInput>(null);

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
    let updatedProducts = [...initialProducts];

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
  }, [sortState, favorites]);

  const columns = TableColumns({
    products: initialProducts,
    selected,
    favorites,
    toggleSelect,
    toggleFavorite,
    handleSort,
    sortState,
  });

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
        // Kiểm tra nếu đang chạy trên simulator
        const isSimulator = !!((await RNFS.exists('/Applications')) === false); // Phát hiện simulator

        if (isSimulator) {
          console.log('Đang chạy trên iOS simulator, lưu file vào DocumentDirectoryPath...');
          const destinationPath = `${RNFS.DocumentDirectoryPath}/${finalFileName}`;

          // Kiểm tra file trùng tên
          const fileExistsOnIOS = await RNFS.exists(destinationPath);
          if (fileExistsOnIOS) {
            await RNFS.unlink(tempFilePath);
            Alert.alert(
              'Trùng tên file',
              `File "${finalFileName}" đã tồn tại trong DocumentDirectory. Vui lòng đặt lại tên.`,
              [
                {
                  text: 'OK',
                  onPress: () => {
                    setModalVisible(true); // Mở lại modal để nhập tên mới
                  },
                },
              ]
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
          // Trên thiết bị thực iOS, sử dụng Share để chia sẻ file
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
        // Trên Android, lưu mặc định vào thư mục Download
        const downloadPath = `${RNFS.DownloadDirectoryPath}/${finalFileName}`;
        console.log('Kiểm tra file trong thư mục Download trên Android:', downloadPath);

        // Kiểm tra file trùng tên trong thư mục Download
        const fileExists = await RNFS.exists(downloadPath);
        if (fileExists) {
          await RNFS.unlink(tempFilePath);
          Alert.alert(
            'Trùng tên file',
            `File "${finalFileName}" đã tồn tại trong thư mục Download. Vui lòng đặt lại tên.`,
            [
              {
                text: 'OK',
                onPress: () => {
                  setModalVisible(true); // Mở lại modal để nhập tên mới
                },
              },
            ]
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
    setModalVisible(true);
  };

  const handleConfirmExport = () => {
    textInputRef.current?.blur();
    Keyboard.dismiss();
    setTimeout(() => {
      setModalVisible(false);
      handleExportWithFileName(fileName);
    }, 300);
  };

  const handleCancel = () => {
    textInputRef.current?.blur();
    Keyboard.dismiss();
    setTimeout(() => {
      setModalVisible(false);
    }, 300);
  };

  const handleSubmitEditing = () => {
    textInputRef.current?.blur();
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
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={handleCancel}>
        <Block className="flex-1 items-center justify-center bg-black/50">
          <Block className="w-[300px] items-center rounded-lg bg-white p-5">
            <Text type="bold12" className="mb-4 text-lg font-bold">
              Nhập Tên File
            </Text>
            <TextInput
              ref={textInputRef}
              className="mb-5 w-full rounded-md border border-gray-300 p-3"
              placeholder="Nhập tên file (không cần .xlsx)"
              value={fileName}
              onChangeText={setFileName}
              onSubmitEditing={handleSubmitEditing}
              returnKeyType="done"
              blurOnSubmit={true}
            />
            <Block className="w-full flex-row justify-between">
              <TouchableOpacity
                className="w-[45%] items-center rounded-md bg-red-500 p-3"
                onPress={handleCancel}>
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

      <Block className="p-4">
        <TouchableOpacity
          className="flex-row items-center justify-center rounded bg-blue-500 px-4 py-2"
          onPress={exportDataToExcel}>
          <AntDesign name="download" size={18} color="#fff" />
          <Text type="bold12" className="ml-2 text-center text-sm font-bold text-white">
            Export ra Excel
          </Text>
        </TouchableOpacity>
      </Block>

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
