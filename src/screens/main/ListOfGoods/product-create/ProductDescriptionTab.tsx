import React, { useState } from 'react';
import { ScrollView, TouchableOpacity } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { TextField } from '@components/base/TextField';

const ProductDescriptionTab = ({ onChange }: { onChange: (data: any) => void }) => {
  const [minStock, setMinStock] = useState('');
  const [maxStock, setMaxStock] = useState('');
  const [description, setDescription] = useState('');
  const [note, setNote] = useState('');

  const handleMinStockChange = (value: string) => {
    if (/^\d*$/.test(value)) {
      setMinStock(value);
      onChange({ minStock: Number(value), maxStock: Number(maxStock), description, note });
    }
  };

  const handleMaxStockChange = (value: string) => {
    if (/^\d*$/.test(value)) {
      setMaxStock(value);
      onChange({ minStock: Number(minStock), maxStock: Number(value), description, note });
    }
  };

  const handleDescriptionChange = (value: string) => {
    setDescription(value);
    onChange({ minStock: Number(minStock), maxStock: Number(maxStock), description: value, note });
  };

  const handleNoteChange = (value: string) => {
    setNote(value);
    onChange({ minStock: Number(minStock), maxStock: Number(maxStock), description, note: value });
  };


  return (
    <ScrollView
      contentContainerStyle={{ padding: 16 }} // Tăng khoảng cách giữa các trường
      showsVerticalScrollIndicator={false}    // Ẩn chỉ báo cuộn dọc
      keyboardShouldPersistTaps="handled"   // Đảm bảo có thể bấm vào bất kỳ đâu mà không bị mất focus
    >
      <Block className="gap-4">
        {/* Card Định mức tồn kho */}
        <Block className="bg-white p-4 rounded-lg shadow-lg border border-gray-300">
          <Text className="text-lg mb-4" type="regular14">Định mức tồn kho</Text>
          <Text className="text-sm mb-2" type="regular14">Ít nhất</Text>
          <TextField
            placeholder="Nhập mức tồn kho ít nhất"
            keyboardType="numeric"
            value={minStock}
            onChangeText={handleMinStockChange}
            multiline={false}
            numberOfLines={1}
            className="h-12 p-3 rounded-lg w-full"
          />
          <Text className="text-sm mb-2 mt-4" type="regular14">Nhiều nhất</Text>
          <TextField
            placeholder="Nhập mức tồn kho nhiều nhất"
            keyboardType="numeric"
            value={maxStock}
            onChangeText={handleMaxStockChange}
            multiline={false}
            numberOfLines={1}
            className="h-12 p-3 rounded-lg w-full"
          />
        </Block>

        {/* Card Mô tả */}
        <Block className="bg-white p-4 rounded-lg shadow-lg border border-gray-300">
          <Text className="text-lg mb-4" type="regular14">Mô tả</Text>
          <TextField
            placeholder="Nhập mô tả chi tiết sản phẩm"
            value={description}
            onChangeText={handleDescriptionChange}
            multiline
            numberOfLines={4}
            className="h-32 p-3 rounded-lg w-full"
          />
        </Block>

        {/* Card Ghi chú */}
        <Block className="bg-white p-4 rounded-lg shadow-lg border border-gray-300">
          <Text className="text-lg mb-4" type="regular14">Mẫu ghi chú (đơn hàng, đặt hàng)</Text>
          <TextField
            placeholder="Nhập mẫu ghi chú"
            value={note}
            onChangeText={handleNoteChange}
            multiline
            numberOfLines={4}
            className="h-32 p-3 rounded-lg w-full"
          />
        </Block>
      </Block>
    </ScrollView>
  );
};

export default ProductDescriptionTab;
