import React from 'react';
import { TouchableOpacity, Image } from 'react-native';
import { Block, Text } from '@components';

interface Product {
  id: string;
  name: string;
  price?: number; // <-- Sửa thành optional để tránh lỗi runtime
  image: string;
}

interface ProductItemProps {
  product: Product;
  onPress: (product: Product) => void;
}

export const ProductItem: React.FC<ProductItemProps> = ({ product, onPress }) => {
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
      className="m-2 flex-1 items-center rounded-lg border border-gray-200 bg-white p-3"
    >
      <Image source={{ uri: product.image }} className="mb-2 h-20 w-20 rounded" />
      <Text type="bold14" className="text-center text-gray-800">
        {product.name}
      </Text>
      <Text type="regular14" className="text-center text-gray-800">
        {formatCurrency(product.price)}
      </Text>
    </TouchableOpacity>
  );
};
