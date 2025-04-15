import React, { useState, useMemo } from 'react';
import { Block, Text, Table, Button } from '@components';
import { TableColumns } from './components/colums';
import Layout from '@components/common/Layout';
import Header from '@components/common/Header';
import { Alert, TouchableOpacity, Image, View, StyleSheet } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import Entypo from '@expo/vector-icons/Entypo';
import Ionicons from '@expo/vector-icons/Ionicons';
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
      group: 'PHÂN BÓN LÁ', // Thêm thông tin nhóm hàng
      type: 'Hàng hóa', // Thêm thông tin loại hàng
      note: `note${i}`, // Ghi chú đặt hàng
      stockLimit: '0 > 999,999,999', // Định mức tồn
      weight: `${i}kg`, // Trọng lượng
      supplier: `shoppe${i}`,
      position: `${i}`, // Vị trí
      brand: `Thuong hieu ${i}`, // thuong hieu
      description: `Mo ta ${i}`, // mo ta
      isDirectSale: true, // Bán trực tiếp
      isPointAccumulated: false, // Không tích điểm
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

  // Sử dụng useMemo để tính toán danh sách đã sắp xếp
  const sortedProducts = useMemo(() => {
    let updatedProducts = [...initialProducts];

    if (sortState.star === 'asc') {
      updatedProducts.sort((a, b) => a.id.localeCompare(b.id));
    } else if (sortState.star === 'desc') {
      updatedProducts.sort((a, b) => b.id.localeCompare(b.id));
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

  const handleMenuPress = () => {
    Alert.alert('Menu Pressed', 'You clicked the menu button!');
  };

  const handleUserPress = () => {
    Alert.alert('User Pressed', 'You clicked the user button!');
  };

  // Hàm render chi tiết của dòng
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
        {/* Tiêu đề sản phẩm */}
        <Text type="bold12" className="mb-2 text-center text-lg font-bold">
          {row.name}
        </Text>

        {/* Trạng thái */}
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

        {/* Hình ảnh sản phẩm */}
        <Image
          source={{ uri: row.image }}
          className="mb-4 h-32 w-32 self-center"
          resizeMode="contain"
        />

        {/* Thông tin chi tiết */}
        <Block className="mb-4">
          {row?.id && (
            <>
              <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
                Mã hàng: {row.id}
              </Text>
              <Block style={styles.line} />
            </>
          )}

          {row?.description && (
            <>
              <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
                Mô tả: {row.description}
              </Text>
              <Block style={styles.line} />
            </>
          )}

          {row?.group && (
            <>
              <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
                Nhóm hàng: {row.group}
              </Text>
              <Block style={styles.line} />
            </>
          )}
          {row?.type && (
            <>
              <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
                Loại hàng: {row.type}
              </Text>
              <Block style={styles.line} />
            </>
          )}

          {row?.brand && (
            <>
              <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
                Thuong hiệu: {row.brand}
              </Text>
              <Block style={styles.line} />
            </>
          )}

          {row?.note && (
            <>
              <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
                Ghi chú đặt hàng: {row.note}
              </Text>
              <Block style={styles.line} />
            </>
          )}

          {row?.stockLimit && (
            <>
              <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
                Định mức tồn: {row.stockLimit}
              </Text>
              <Block style={styles.line} />
            </>
          )}

          {row?.salePrice && (
            <>
              <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
                Giá bán: {row.salePrice.toLocaleString()}
              </Text>
              <Block style={styles.line} />
            </>
          )}

          {row?.capitalPrice && (
            <>
              <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
                Giá vốn: {row.capitalPrice.toLocaleString()}
              </Text>
              <Block style={styles.line} />
            </>
          )}

          {row?.supplier && (
            <>
              <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
                Nhà cung cấp: {row.supplier}
              </Text>
              <Block style={styles.line} />
            </>
          )}

          {row?.weight && (
            <>
              <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
                Trọng lượng: {row.weight}
              </Text>
              <Block style={styles.line} />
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
      <Block className="mt-10 flex-1">
        <Header onMenuPress={handleMenuPress} onUserPress={handleUserPress} />
        <Block className="flex-1">
          <Table
            columns={columns}
            data={sortedProducts}
            containerClassName="px-2"
            headerRowClassName="bg-blue-100 border-b border-gray-300 py-2"
            headerCellClassName="text-xs font-bold text-gray-700 px-2"
            rowClassName="border-b border-gray-200 py-2"
            cellClassName="text-xs text-gray-800 px-2"
            itemsPerPage={15}
            renderRowDetail={renderRowDetail} // Truyền hàm render chi tiết
          />
        </Block>
      </Block>
    </Block>
  );
};

const styles = StyleSheet.create({
  line: {
    height: 1,
    backgroundColor: '#D1D5DB',
    width: '100%',
    marginTop: 5,
  },
});
