import React, { useState } from 'react';
import { ScrollView, TouchableOpacity } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { TextField } from '@components/base/TextField';

const ProductBranchTab = ({ onChange }: { onChange: (data: any) => void }) => {
  const [selectedOption, setSelectedOption] = useState<'system' | 'branch'>('system');
  const [branchName, setBranchName] = useState('');

  // Hàm xử lý khi chọn "Toàn hệ thống" hoặc "Chi nhánh"
  const handleOptionChange = (option: 'system' | 'branch') => {
    setSelectedOption(option);
    // Khi thay đổi lựa chọn, truyền dữ liệu lên component cha
    onChange({
      selectedOption: option,
      branchName: option === 'branch' ? branchName : '', // Nếu chọn chi nhánh thì truyền tên chi nhánh, ngược lại là chuỗi rỗng
    });
  };

  // Hàm xử lý khi nhập tên chi nhánh
  const handleBranchNameChange = (value: string) => {
    setBranchName(value);
    // Khi thay đổi tên chi nhánh, truyền lại dữ liệu
    onChange({
      selectedOption,
      branchName: value,
    });
  };

  return (
    <ScrollView>
      <Block className="space-y-4">
        {/* Radio chọn phạm vi */}
        <Block className="gap-y-4">
          {/* Toàn hệ thống */}
          <TouchableOpacity
            onPress={() => handleOptionChange('system')}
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
            onPress={() => handleOptionChange('branch')}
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
              onChangeText={handleBranchNameChange}
              className="h-12 p-3 rounded-lg"
            />
          </Block>
        )}
      </Block>
    </ScrollView>
  );
};

export default ProductBranchTab;
