import React, { useState, useMemo } from 'react';
import {
  Modal,
  TouchableOpacity,
  FlatList,
  View,
  TextInput,
  ActivityIndicator,
  TouchableWithoutFeedback,
} from 'react-native';
import { Block, Text } from '@components';
import AntDesign from '@expo/vector-icons/AntDesign';
import { ProductItem } from './ProductItem';

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
}

interface ProductListModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectProducts: (selectedProducts: Product[]) => void;
  products: Product[];
}

export const ProductListModal: React.FC<ProductListModalProps> = ({
  visible,
  onClose,
  onSelectProducts,
  products,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const ITEMS_PER_PAGE = 10;

  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) return products;
    return products.filter((product) =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [products, searchQuery]);

  const paginatedProducts = useMemo(() => {
    return filteredProducts.slice(0, page * ITEMS_PER_PAGE);
  }, [filteredProducts, page]);

  const clearSearch = () => {
    setSearchQuery('');
    setPage(1);
  };

  const toggleProductSelection = (product: Product) => {
    setSelectedProductIds((prevIds) => {
      if (prevIds.includes(product.id)) {
        return prevIds.filter((id) => id !== product.id);
      } else {
        return [...prevIds, product.id];
      }
    });
  };

  const handleLoadMore = () => {
    if (isLoadingMore || paginatedProducts.length >= filteredProducts.length) return;

    setIsLoadingMore(true);
    setTimeout(() => {
      setPage((prevPage) => prevPage + 1);
      setIsLoadingMore(false);
    }, 500);
  };

  const handleConfirm = () => {
    const selectedProducts = products.filter((product) => selectedProductIds.includes(product.id));
    onSelectProducts(selectedProducts);
    setSelectedProductIds([]);
    onClose();
  };

  return (
    <Modal animationType="slide" transparent={true} visible={visible} onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View className="flex-1 items-center justify-center bg-black/50">
          <TouchableWithoutFeedback>
            <Block className=" h-3/4 w-11/12 rounded-lg bg-white p-6">
              {/* Nút đóng (X) */}

              <TouchableOpacity
                onPress={onClose}
                className=" right-3 top-3 p-2"
                accessibilityLabel="Đóng modal">
                <AntDesign name="close" size={30} color="#000" />
              </TouchableOpacity>

              <Text type="bold18" className="mb-4 text-center text-lg font-medium text-gray-800">
                Chọn sản phẩm
              </Text>

              <Block className="mb-4 flex-row items-center rounded-lg border border-gray-300 p-2">
                <TextInput
                  value={searchQuery}
                  onChangeText={(text) => {
                    setSearchQuery(text);
                    setPage(1);
                  }}
                  placeholder="Tìm kiếm sản phẩm..."
                  className="flex-1 text-base text-gray-800"
                  autoCapitalize="none"
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity onPress={clearSearch} className="p-1">
                    <AntDesign name="close" size={20} color="gray" />
                  </TouchableOpacity>
                )}
              </Block>

              <FlatList
                data={paginatedProducts}
                showsVerticalScrollIndicator={false}
                keyExtractor={(item) => item.id}
                numColumns={3}
                renderItem={({ item }) => (
                  <ProductItem
                    product={item}
                    onPress={() => toggleProductSelection(item)}
                    isSelected={selectedProductIds.includes(item.id)}
                  />
                )}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={() =>
                  isLoadingMore ? (
                    <Block className="items-center py-4">
                      <ActivityIndicator size="small" color="#0000ff" />
                    </Block>
                  ) : null
                }
                ListEmptyComponent={() => (
                  <Block className="items-center py-4">
                    <AntDesign name="inbox" size={40} color="gray" />
                    <Text type="bold14" className="mt-2 text-gray-500">
                      {searchQuery ? 'Không tìm thấy sản phẩm phù hợp' : 'Không có sản phẩm nào'}
                    </Text>
                  </Block>
                )}
              />

              <TouchableOpacity
                onPress={handleConfirm}
                className="mt-4 rounded-lg bg-blue-500 px-4 py-2"
                disabled={selectedProductIds.length === 0}>
                <Text
                  type="bold14"
                  className={`text-center text-sm font-medium ${
                    selectedProductIds.length === 0 ? 'text-gray-400' : 'text-white'
                  }`}>
                  Hoàn thành ({selectedProductIds.length})
                </Text>
              </TouchableOpacity>
            </Block>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};
