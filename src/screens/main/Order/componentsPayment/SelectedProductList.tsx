import React from 'react';
import { FlatList } from 'react-native';
import { Block, Text } from '@components';
import AntDesign from '@expo/vector-icons/AntDesign';
import { SelectedProductItem } from './SelectedProductItem';
import { Discount } from 'firebase/types/receipt';

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity?: number;
  total?: number;
  notes?: string;
  discount?: Discount;
}

interface SelectedProductListProps {
  products: Product[];
  onIncrease: (id: string) => void;
  onDecrease: (id: string) => void;
  onRemove: (id: string) => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onUpdateDiscount: (id: string, discount: Discount) => void;
}

export const SelectedProductList: React.FC<SelectedProductListProps> = ({
  products,
  onIncrease,
  onDecrease,
  onRemove,
  onUpdateNotes,
  onUpdateDiscount,
}) => {
  return (
    <FlatList
      data={products}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ paddingBottom: 16 }}
      showsVerticalScrollIndicator={false}
      renderItem={({ item, index }) => (
        <SelectedProductItem
          product={item}
          index={index}
          totalProducts={products.length}
          onIncrease={onIncrease}
          onDecrease={onDecrease}
          onRemove={onRemove}
          onUpdateNotes={onUpdateNotes}
          onUpdateDiscount={onUpdateDiscount}
        />
      )}
      ListEmptyComponent={() => (
        <Block className="flex-1 items-center justify-center py-8 bg-gray-50 rounded-lg">
          <AntDesign name="inbox" size={48} color="#9CA3AF" />
          <Text type="bold16" className="mt-3 text-gray-600">
            Chưa chọn sản phẩm nào
          </Text>
          <Text type="regular14" className="mt-1 text-gray-500 text-center px-4">
            Vui lòng thêm sản phẩm để bắt đầu tạo hóa đơn
          </Text>
        </Block>
      )}
    />
  );
};