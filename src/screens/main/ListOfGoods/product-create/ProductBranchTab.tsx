import React, { useState } from 'react';
import { ScrollView, TouchableOpacity } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { TextField } from '@components/base/TextField';

interface ProductBranchTabProps {
  onChange: (data: any) => void;
  branchId: string; // Thêm prop để nhận branchId
  initialData: any;
}

const ProductBranchTab = ({ onChange, branchId }: ProductBranchTabProps) => {
  const [selectedOption, setSelectedOption] = useState<'system' | 'branch'>('system');
  const [branchSpecific, setBranchSpecific] = useState(branchId); // Mặc định là branchId của người dùng

  const handleOptionChange = (option: 'system' | 'branch') => {
    setSelectedOption(option);
    onChange({
      branchSpecific: option === 'branch' ? branchSpecific : 'system',
    });
  };

  const handleBranchNameChange = (value: string) => {
    setBranchSpecific(value);
    onChange({
      branchSpecific: value,
    });
  };

  return (
    <ScrollView>
      <Block className="space-y-4">
        <Block className="gap-y-4">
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

        {selectedOption === 'branch' && (
          <Block>
            <Text className="mb-1" type="regular14">Chọn chi nhánh áp dụng *</Text>
            <TextField
              placeholder="Nhập ID chi nhánh..."
              value={branchSpecific}
              onChangeText={handleBranchNameChange}
            />
            <Text className="text-gray-500 text-xs mt-1">Chi nhánh hiện tại: {branchId}</Text>
          </Block>
        )}
      </Block>
    </ScrollView>
  );
};

export default ProductBranchTab;