import React, { useState } from 'react';
import { TextInput, TouchableOpacity, View } from 'react-native';
import { Block, Text } from '@components';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Picker } from '@react-native-picker/picker';
import { Discount, DiscountType } from 'firebase/types/receipt';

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

interface SelectedProductItemProps {
  product: Product;
  index: number;
  totalProducts: number;
  onIncrease: (id: string) => void;
  onDecrease: (id: string) => void;
  onRemove: (id: string) => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onUpdateDiscount: (id: string, discount: Discount) => void;
}

export const SelectedProductItem: React.FC<SelectedProductItemProps> = ({
  product,
  index,
  totalProducts,
  onIncrease,
  onDecrease,
  onRemove,
  onUpdateNotes,
  onUpdateDiscount,
}) => {
  const [discountError, setDiscountError] = useState<string | null>(null);

  const validateDiscount = (value: number, type: DiscountType) => {
    if (value < 0) {
      setDiscountError('Giá trị giảm giá không được âm.');
      return false;
    }
    if (type === DiscountType.PERCENTAGE && value > 100) {
      setDiscountError('Giảm giá phần trăm không được vượt quá 100.');
      return false;
    }
    const productTotal = (product.quantity || 1) * product.price;
    if (type === DiscountType.VND && value > productTotal) {
      setDiscountError('Giảm giá không được vượt quá tổng giá sản phẩm.');
      return false;
    }
    setDiscountError(null);
    return true;
  };

  return (
    <Block
      className={`mx-4 my-2 p-4 bg-white rounded-lg shadow-sm ${
        index === totalProducts - 1 ? 'mb-4' : ''
      }`}
    >
      <View className="flex-row justify-between items-center">
        <Text type="bold16" className="text-gray-800">
          {product.name}
        </Text>
        <TouchableOpacity onPress={() => onRemove(product.id)}>
          <AntDesign name="closecircle" size={20} color="#EF4444" />
        </TouchableOpacity>
      </View>

      <View className="flex-row justify-between mt-2">
        <Text type="regular14" className="text-gray-600">
          Giá: {product.price.toLocaleString()} VND
        </Text>
        <Text type="regular14" className="text-gray-600">
          Tổng: {product.total?.toLocaleString() || 0} VND
        </Text>
      </View>

      <View className="flex-row items-center mt-3">
        <TouchableOpacity
          onPress={() => onDecrease(product.id)}
          className="w-8 h-8 bg-gray-100 rounded-full items-center justify-center"
          disabled={product.quantity === 1}
        >
          <AntDesign name="minus" size={16} color={product.quantity === 1 ? '#D1D5DB' : '#374151'} />
        </TouchableOpacity>
        <Text type="bold14" className="mx-3 text-gray-800">
          {product.quantity || 1}
        </Text>
        <TouchableOpacity
          onPress={() => onIncrease(product.id)}
          className="w-8 h-8 bg-gray-100 rounded-full items-center justify-center"
        >
          <AntDesign name="plus" size={16} color="#374151" />
        </TouchableOpacity>
      </View>

      <View className="mt-4">
        <Text type="regular14" className="text-gray-600 mb-1">
          Ghi chú
        </Text>
        <TextInput
          className="border border-gray-300 rounded-md p-2 text-gray-800"
          placeholder="Nhập ghi chú (nếu có)"
          value={product.notes || ''}
          onChangeText={(text) => onUpdateNotes(product.id, text)}
          placeholderTextColor="#9CA3AF"
        />
      </View>

      <View className="mt-4">
        <Text type="regular14" className="text-gray-600 mb-1">
          Giảm giá
        </Text>
        <View className="flex-row items-center">
          <TextInput
            className="flex-1 border border-gray-300 rounded-md p-2 text-gray-800 mr-2"
            placeholder="Giá trị giảm"
            keyboardType="numeric"
            value={product.discount?.value?.toString() || ''}
            onChangeText={(text) => {
              const value = parseFloat(text) || 0;
              if (validateDiscount(value, product.discount?.type || DiscountType.VND)) {
                onUpdateDiscount(product.id, {
                  type: product.discount?.type || DiscountType.VND,
                  value,
                });
              }
            }}
            placeholderTextColor="#9CA3AF"
          />
          <Picker
            selectedValue={product.discount?.type || DiscountType.VND}
            onValueChange={(value) => {
              const currentValue = product.discount?.value || 0;
              if (validateDiscount(currentValue, value as DiscountType)) {
                onUpdateDiscount(product.id, {
                  type: value as DiscountType,
                  value: currentValue,
                });
              }
            }}
            style={{ width: 120 }}
          >
            <Picker.Item label="VND" value={DiscountType.VND} />
            <Picker.Item label="%" value={DiscountType.PERCENTAGE} />
          </Picker>
        </View>
        {discountError && (
          <Text type="regular12" className="text-red-500 mt-1">
            {discountError}
          </Text>
        )}
      </View>
    </Block>
  );
};