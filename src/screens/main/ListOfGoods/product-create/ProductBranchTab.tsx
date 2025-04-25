import React, { useState } from 'react';
import { ScrollView, TouchableOpacity } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { TextField } from '@components/base/TextField';

const ProductBranchTab = () => {
  const [selectedOption, setSelectedOption] = useState<'system' | 'branch'>('system');
  const [branchName, setBranchName] = useState('');

  const handleSave = () => console.log('Lưu');
  const handleSaveAndLink = () => console.log('Lưu & Liên kết kênh bán');
  const handleSaveAndAddNew = () => console.log('Lưu & Thêm mới');
  const handleSaveAndCopy = () => console.log('Lưu & Sao chép');
  const handleCancel = () => console.log('Bỏ qua');

  return (
    <ScrollView>
      <Block className="space-y-4">
        {/* Radio chọn phạm vi */}
        <Block className="gap-y-4">
          {/* Toàn hệ thống */}
          <TouchableOpacity
            onPress={() => setSelectedOption('system')}
            className="flex-row items-center"
          >
            <Block className="w-5 h-5 rounded-full border-2 border-green-500 items-center justify-center mr-3">
              {selectedOption === 'system' && (
                <Block className="w-2.5 h-2.5 bg-green-500 rounded-full" />
              )}
            </Block>
            <Text type="semiBold16">Toàn hệ thống</Text>
          </TouchableOpacity>

          {/* Chi nhánh */}
          <TouchableOpacity
            onPress={() => setSelectedOption('branch')}
            className="flex-row items-center"
          >
            <Block className="w-5 h-5 rounded-full border-2 border-gray-400 items-center justify-center mr-3">
              {selectedOption === 'branch' && (
                <Block className="w-2.5 h-2.5 bg-gray-400 rounded-full" />
              )}
            </Block>
            <Text type="semiBold16">Chi nhánh</Text>
          </TouchableOpacity>
        </Block>

        {/* Nếu chọn chi nhánh thì cho nhập */}
        {selectedOption === 'branch' && (
          <Block>
            <Text className="mb-1" type="regular14">Chọn chi nhánh áp dụng</Text>
            <TextField
              placeholder="Nhập tên chi nhánh..."
              value={branchName}
              onChangeText={setBranchName}
              className="h-12 p-3 rounded-lg"
            />
          </Block>
        )}

        {/* Nút hành động dạng hàng dọc */}
        <Block className="flex-col gap-2 mt-16">
          <TouchableOpacity
            onPress={handleSave}
            className="bg-green-500 py-3 px-4 rounded-xl items-center"
          >
            <Text className="text-white" type="regular14">Lưu</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleSaveAndLink}
            className="bg-green-500 py-3 px-4 rounded-xl items-center"
          >
            <Text className="text-white text-center" type="regular14">Lưu & Liên kết kênh bán</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleSaveAndAddNew}
            className="bg-green-500 py-3 px-4 rounded-xl items-center"
          >
            <Text className="text-white" type="regular14">Lưu & Thêm mới</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleSaveAndCopy}
            className="bg-green-500 py-3 px-4 rounded-xl items-center"
          >
            <Text className="text-white" type="regular14">Lưu & Sao chép</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleCancel}
            className="bg-gray-400 py-3 px-4 rounded-xl items-center"
          >
            <Text className="text-white" type="regular14">Bỏ qua</Text>
          </TouchableOpacity>
        </Block>
      </Block>
    </ScrollView>
  );
};

export default ProductBranchTab;
