import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { TextInput, TouchableOpacity, View } from 'react-native';
import { Block, Text } from '@components';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Picker } from '@react-native-picker/picker';
import { Discount, DiscountType } from 'firebase/types/receipt'; // Sử dụng định nghĩa từ bạn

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
  onUpdatePrice: (id: string, newPrice: number, newTotal: number) => void;
  onEditToggle: (id: string, isEditing: boolean) => void; // Callback để thông báo editMode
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
  onUpdatePrice,
  onEditToggle,
}) => {
  const [discountError, setDiscountError] = useState<string | null>(null);
  const [localPrice, setLocalPrice] = useState(product.price.toString());
  const [editMode, setEditMode] = useState(false);
  const [localDiscount, setLocalDiscount] = useState<Discount | undefined>(
    product.discount || { type: DiscountType.VND, value: 0 }
  );
  const priceInputRef = useRef<TextInput>(null);

  // Đồng bộ localPrice, localDiscount và total với prop khi mount hoặc thay đổi
  useEffect(() => {
    setLocalPrice(product.price.toString());
    setLocalDiscount(product.discount || { type: DiscountType.VND, value: 0 });
  }, [product.price, product.discount, product.total]);

  // Focus TextInput khi bật editMode với delay
  useLayoutEffect(() => {
    if (editMode && priceInputRef.current) {
      const timer = setTimeout(() => {
        priceInputRef.current?.focus();
      }, 500); // Delay 500ms
      return () => clearTimeout(timer);
    }
  }, [editMode, product.id]);

  const calculateTotal = (price: number, discount?: Discount) => {
    const baseTotal = price * (product.quantity || 1);
    const discountAmount =
      discount?.type === DiscountType.PERCENTANCE
        ? baseTotal * (discount.value / 100)
        : discount?.value || 0;
    const newTotal = baseTotal - discountAmount;

    return newTotal;
  };

  const validateDiscount = (value: number, type: DiscountType) => {
    if (value < 0) {
      setDiscountError('Giá trị giảm giá không được âm.');
      return false;
    }
    if (type === DiscountType.PERCENTANCE && value > 100) {
      setDiscountError('Giảm giá phần trăm không được vượt quá 100.');
      return false;
    }
    const productTotal = parseFloat(localPrice) * (product.quantity || 1);
    if (type === DiscountType.VND && value > productTotal) {
      setDiscountError('Giảm giá không được vượt quá tổng giá sản phẩm.');
      return false;
    }
    setDiscountError(null);
    return true;
  };

  const handlePriceChange = (text: string) => {
    const newPrice = parseFloat(text) || 0;
    if (newPrice >= 0) {
      setLocalPrice(text);
    } else {
      setLocalPrice('0');
    }
  };

  const handleSavePrice = () => {
    const newPrice = parseFloat(localPrice) || 0;
    const newTotal = calculateTotal(newPrice, localDiscount);
    if (newPrice >= 0) {
      onUpdatePrice(product.id, newPrice, newTotal);
      setEditMode(false);
      onEditToggle(product.id, false); // Thông báo tắt editMode
    }
  };

  const handleDiscountChange = (text: string) => {
    const value = parseFloat(text) || 0;
    if (localDiscount && validateDiscount(value, localDiscount.type)) {
      setLocalDiscount({ ...localDiscount, value });
      const newTotal = calculateTotal(parseFloat(localPrice), { ...localDiscount, value });

      onUpdateDiscount(product.id, { ...localDiscount, value });
      onUpdatePrice(product.id, parseFloat(localPrice), newTotal);
    }
  };

  const handleDiscountTypeChange = (type: DiscountType) => {
    if (localDiscount && validateDiscount(localDiscount.value, type)) {
      const updatedDiscount = { ...localDiscount, type };
      setLocalDiscount(updatedDiscount);
      const newTotal = calculateTotal(parseFloat(localPrice), updatedDiscount);

      onUpdateDiscount(product.id, updatedDiscount);
      onUpdatePrice(product.id, parseFloat(localPrice), newTotal);
    }
  };

  const handleEditToggle = () => {
    if (!editMode) {
      setEditMode(true);
      onEditToggle(product.id, true);
    } else {
      handleSavePrice();
    }
  };
  return (
    <Block
      className={`mx-4 my-2 rounded-lg bg-white p-4 shadow-sm ${
        index === totalProducts - 1 ? 'mb-4' : ''
      }`}>
      <View className="flex-row items-center justify-between">
        <Text type="bold16" className="text-gray-800">
          {product.name}
        </Text>
        <TouchableOpacity onPress={() => onRemove(product.id)} className="mr-2">
          <AntDesign name="closecircle" size={20} color="#EF4444" />
        </TouchableOpacity>
      </View>

      <View className="mt-2 flex-row items-center justify-between">
        <Text type="regular14" className="pr-2 text-gray-600">
          Giá:
        </Text>
        {editMode ? (
          <TextInput
            ref={priceInputRef}
            className="z-20 flex-1 rounded-md border border-gray-300  p-1 text-gray-800"
            keyboardType="numeric"
            value={localPrice}
            onChangeText={handlePriceChange}
            autoFocus={true}
          />
        ) : (
          <Text type="regular14" className="flex-1 text-gray-800">
            {parseFloat(localPrice).toLocaleString()} VND
          </Text>
        )}
        <TouchableOpacity onPress={handleEditToggle} className="ml-2">
          <AntDesign
            name={editMode ? 'check' : 'edit'}
            size={24}
            color={editMode ? '#10B981' : '#374151'}
          />
        </TouchableOpacity>
      </View>

      <View className="mt-3 flex-row items-center">
        <TouchableOpacity
          onPress={() => {
            onDecrease(product.id);
          }}
          className="h-8 w-8 items-center justify-center rounded-full bg-gray-100"
          disabled={product.quantity === 1}>
          <AntDesign
            name="minus"
            size={16}
            color={product.quantity === 1 ? '#D1D5DB' : '#374151'}
          />
        </TouchableOpacity>
        <Text type="bold14" className="mx-3 text-gray-800">
          {product.quantity || 1}
        </Text>
        <TouchableOpacity
          onPress={() => {
            onIncrease(product.id);
          }}
          className="h-8 w-8 items-center justify-center rounded-full bg-gray-100">
          <AntDesign name="plus" size={16} color="#374151" />
        </TouchableOpacity>
      </View>

      <View className="mt-4">
        <Text type="regular14" className="mb-1 text-gray-600">
          Ghi chú
        </Text>
        <TextInput
          className="rounded-md border border-gray-300 p-2 text-gray-800"
          placeholder="Nhập ghi chú (nếu có)"
          value={product.notes || ''}
          onChangeText={(text) => {
            onUpdateNotes(product.id, text);
          }}
          placeholderTextColor="#9CA3AF"
        />
      </View>

      <View className="mt-4" key={localDiscount?.type || 'default'}>
        <Text type="regular14" className="mb-1 text-gray-600">
          Giảm giá
        </Text>
        <View className="flex-row items-center">
          <TextInput
            className="mr-2 w-20 rounded-md border border-gray-300 p-2 text-gray-800"
            placeholder="Giá trị giảm"
            keyboardType="numeric"
            value={localDiscount?.value?.toString() || ''}
            onChangeText={handleDiscountChange}
            placeholderTextColor="#9CA3AF"
          />
          <Text type="regular14" className="mx-2">
            {localDiscount?.type === DiscountType.PERCENTANCE ? '%' : 'VND'}
          </Text>
          <Picker
            selectedValue={localDiscount?.type || DiscountType.VND}
            onValueChange={handleDiscountTypeChange}
            style={{ width: 80 }}>
            <Picker.Item label="VND" value={DiscountType.VND} />
            <Picker.Item label="%" value={DiscountType.PERCENTANCE} />
          </Picker>
        </View>
        {discountError && (
          <Text type="regular12" className="mt-1 text-red-500">
            {discountError}
          </Text>
        )}
      </View>
    </Block>
  );
};
