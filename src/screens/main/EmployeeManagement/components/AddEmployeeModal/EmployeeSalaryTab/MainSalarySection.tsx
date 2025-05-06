// src/screens/.../components/MainSalarySection.tsx (Ví dụ đường dẫn)
import React from 'react';
import { TouchableOpacity } from 'react-native';
import { Block, Text, TextField } from '@components';
import { colors, spacing } from '@themes';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { EmployeeFormData } from '@screens/main/EmployeeManagement/types/EmployeeTypes';

interface MainSalarySectionProps {
  formData: Pick<EmployeeFormData, 'salaryType' | 'salaryTemplate'>; // Chỉ lấy field cần thiết
  handleInputChange: (field: 'salaryType' | 'salaryTemplate', value: any) => void;
}

export const MainSalarySection: React.FC<MainSalarySectionProps> = ({
  formData,
  handleInputChange,
}) => {
  return (
    <Block className="rounded-lg bg-white p-4 shadow-sm">
      <Text type="semiBold16" className="mb-4 text-gray-800">Lương chính</Text>
      <Block className="gap-y-4">
        <Block>
          <Block className="mb-1 flex-row items-center">
            <Text type="medium14" className="mr-1 text-gray-600">Loại lương</Text>
            <TouchableOpacity className="p-0.5">
              <MaterialCommunityIcons name="information-outline" size={spacing.xvi} color={colors.black} />
            </TouchableOpacity>
          </Block>
          <TextField
            placeholder="Nhập loại lương (VD: Cố định, Theo giờ...)"
            value={formData.salaryType || ''}
            onChangeText={(text) => handleInputChange('salaryType', text)}
            containerClassName="border-gray-300"
          />
        </Block>
        <Block>
          <Block className="mb-1 flex-row items-center">
            <Text type="medium14" className="mr-1 text-gray-600">Loại lương</Text>
            <TouchableOpacity className="p-0.5">
              <MaterialCommunityIcons name="information-outline" size={spacing.xvi} color={colors.black} />
            </TouchableOpacity>
          </Block>
          <TextField
            placeholder="Nhập Loại lương"
            value={formData.salaryTemplate || ''}
            onChangeText={(text) => handleInputChange('salaryTemplate', text)}
            containerClassName="border-gray-300"
          />
        </Block>
      </Block>
    </Block>
  );
};