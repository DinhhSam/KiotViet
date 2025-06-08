import React, { useState, useMemo } from 'react';
import { Modal, TouchableOpacity, FlatList, View, TextInput } from 'react-native';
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
  onSelectProducts: (selectedProducts: Product[]) => void; // Thay đổi để nhận danh sách
  products: Product[];
}

export const ProductListModal: React.FC<ProductListModalProps> = ({
  visible,
  onClose,
  onSelectProducts,
  products,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]); // Lưu các id đã chọn

  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) return products;
    return products.filter((product) =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [products, searchQuery]);

  const clearSearch = () => {
    setSearchQuery('');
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

  const handleConfirm = () => {
    const selectedProducts = products.filter((product) => selectedProductIds.includes(product.id));
    onSelectProducts(selectedProducts); // Truyền danh sách sản phẩm đã chọn
    setSelectedProductIds([]); // Reset selectedProductIds sau khi chọn
    onClose(); // Đóng modal
  };

  return (
    <Modal animationType="slide" transparent={true} visible={visible} onRequestClose={onClose}>
      <View className="flex-1 items-center justify-center bg-black/50">
        <Block className="h-3/4 w-11/12 rounded-lg bg-white p-6">
          <Text type="bold18" className="mb-4 text-center text-lg font-medium text-gray-800">
            Chọn sản phẩm
          </Text>

          <Block className="mb-4 flex-row items-center rounded-lg border border-gray-300 p-2">
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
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
            data={filteredProducts}
            showsVerticalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            numColumns={3}
            renderItem={({ item }) => (
              <ProductItem
                product={item}
                onPress={() => toggleProductSelection(item)} // Chọn/Bỏ chọn sản phẩm
                isSelected={selectedProductIds.includes(item.id)} // Truyền trạng thái chọn
              />
            )}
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
            disabled={selectedProductIds.length === 0} // Vô hiệu hóa nếu không chọn sản phẩm
          >
            <Text
              type="bold14"
              className={`text-center text-sm font-medium ${
                selectedProductIds.length === 0 ? 'text-gray-400' : 'text-white'
              }`}>
              Hoàn thành ({selectedProductIds.length})
            </Text>
          </TouchableOpacity>
        </Block>
      </View>
    </Modal>
  );
};
