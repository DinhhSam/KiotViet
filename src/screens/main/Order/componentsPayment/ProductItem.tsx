import React from 'react';
import { TouchableOpacity, Image } from 'react-native';
import { Block, Text } from '@components';
import AntDesign from '@expo/vector-icons/AntDesign';

interface Product {
  id: string;
  name: string;
  price?: number; // <-- Sửa thành optional để tránh lỗi runtime
  image: string;
}

interface ProductItemProps {
  product: Product;
  onPress: (product: Product) => void;
  isSelected?: boolean; // Thêm prop để kiểm tra trạng thái chọn
}

export const ProductItem: React.FC<ProductItemProps> = ({ product, onPress, isSelected }) => {
  const formatCurrency = (amount?: number) => {
    if (typeof amount !== 'number') return '0 ₫';
    return amount.toLocaleString('vi-VN', {
      style: 'currency',
      currency: 'VND',
    });
  };

  return (
    <TouchableOpacity
      onPress={() => onPress(product)}
      className={`m-2 flex-1 items-center rounded-lg border border-gray-200 p-3 ${
        isSelected ? 'bg-blue-100' : 'bg-white'
      }`}>
      <Image source={{ uri: product.image }} className="mb-2 h-20 w-20 rounded" />
      <Text type="bold14" className="text-center text-gray-800">
        {product.name}
      </Text>
      <Text type="regular14" className="text-center text-gray-800">
        {formatCurrency(product.price)}
      </Text>
      {isSelected && (
        <AntDesign
          name="checkcircle"
          size={16}
          color="#3B82F6"
          style={{ position: 'absolute', top: 5, right: 5 }}
        />
      )}
    </TouchableOpacity>
  );
};
