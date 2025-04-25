import React, { useState } from 'react';
import { ScrollView, TouchableOpacity } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { TextField } from '@components/base/TextField';

const StockLevelCard = () => {
  const [minStock, setMinStock] = useState('');
  const [maxStock, setMaxStock] = useState('');
  const [description, setDescription] = useState('');
  const [note, setNote] = useState('');

  const handleMinStockChange = (value: string) => {
    if (/^\d*$/.test(value)) setMinStock(value);
  };

  const handleMaxStockChange = (value: string) => {
    if (/^\d*$/.test(value)) setMaxStock(value);
  };

  const handleDescriptionChange = (value: string) => {
    setDescription(value);
  };

  const handleNoteChange = (value: string) => {
    setNote(value);
  };

  const handleSave = () => console.log('Lưu');
  const handleSaveAndLink = () => console.log('Lưu & Liên kết kênh bán');
  const handleSaveAndAddNew = () => console.log('Lưu & Thêm mới');
  const handleSaveAndCopy = () => console.log('Lưu & Sao chép');
  const handleCancel = () => console.log('Bỏ qua');

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ padding: 16 }} // padding toàn bộ nội dung
    >
      <Block className="gap-4">
        {/* Card Định mức tồn kho */}
        <Block className="bg-white p-4 rounded-lg shadow-lg border border-gray-300">
          <Text className="text-lg mb-4" type={'regular14'}>Định mức tồn kho</Text>
          <Text className="text-sm mb-2" type={'regular14'}>Ít nhất</Text>
          <TextField
            placeholder="Nhập mức tồn kho ít nhất"
            keyboardType="numeric"
            value={minStock}
            onChangeText={handleMinStockChange}
            multiline={false}
            numberOfLines={1}
            className="h-12 p-3 rounded-lg w-full"
          />
          <Text className="text-sm mb-2 mt-4" type={'regular14'}>Nhiều nhất</Text>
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
          <Text className="text-lg mb-4" type={'regular14'}>Mô tả</Text>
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
          <Text className="text-lg mb-4" type={'regular14'}>Mẫu ghi chú (đơn hàng, đặt hàng)</Text>
          <TextField
            placeholder="Nhập mẫu ghi chú"
            value={note}
            onChangeText={handleNoteChange}
            multiline
            numberOfLines={4}
            className="h-32 p-3 rounded-lg w-full"
          />
        </Block>

        {/* Các nút hành động - hiển thị dọc */}
        <Block className="flex-col gap-2">
          <TouchableOpacity
            onPress={handleSave}
            className="bg-green-500 py-3 px-4 rounded-xl items-center"
          >
            <Text className="text-white" type={'regular14'}>Lưu</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleSaveAndLink}
            className="bg-green-500 py-3 px-4 rounded-xl items-center"
          >
            <Text className="text-white text-center" type={'regular14'}>Lưu & Liên kết kênh bán</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleSaveAndAddNew}
            className="bg-green-500 py-3 px-4 rounded-xl items-center"
          >
            <Text className="text-white" type={'regular14'}>Lưu & Thêm mới</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleSaveAndCopy}
            className="bg-green-500 py-3 px-4 rounded-xl items-center"
          >
            <Text className="text-white" type={'regular14'}>Lưu & Sao chép</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleCancel}
            className="bg-gray-400 py-3 px-4 rounded-xl items-center"
          >
            <Text className="text-white" type={'regular14'}>Bỏ qua</Text>
          </TouchableOpacity>
        </Block>
         <Block> 
                    <Text type="regular14" className="text-gray-500 mt-4">
                      Lưu ý: Mức tồn kho tối thiểu và tối đa sẽ được sử dụng để cảnh báo khi hàng hóa gần hết hoặc quá nhiều trong kho.
                    </Text>
                    <Text type={'regular12'}>
                      </Text>
                  </Block>
      </Block>
    </ScrollView>
  );
};

export default StockLevelCard;
