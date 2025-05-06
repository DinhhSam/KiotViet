// src/components/ConfigSection.tsx (Ví dụ đường dẫn)
import React from 'react';
import { Block, Text, Switch } from '@components'; // Đảm bảo import đúng
import { colors } from '@themes'; // Đảm bảo import đúng
import { EmployeeFormData } from '@screens/main/EmployeeManagement/types/EmployeeTypes'; // Cần kiểu này

interface ConfigSectionProps {
  title: string;
  description: string;
  switchValue: boolean;
  switchFieldName: keyof EmployeeFormData; // Hoặc một kiểu chung hơn nếu cần
  handleSwitchChange: (field: keyof EmployeeFormData, value: boolean) => void; // Cần hàm này
  children?: React.ReactNode;
  onSwitchToggle?: (value: boolean) => void; // Xử lý logic khi bật/tắt
}

export const ConfigSection: React.FC<ConfigSectionProps> = ({
  title,
  description,
  switchValue,
  switchFieldName,
  handleSwitchChange, // Sử dụng prop này
  children,
  onSwitchToggle,
}) => (
  <Block className="mb-4 rounded-lg bg-white shadow-sm">
    <Block className="flex-row items-center justify-between p-4">
      <Block className="flex-1 pr-4">
        <Text type="semiBold14" className="mb-1 text-gray-800">{title}</Text>
        <Text type="regular12" className="text-gray-500">{description}</Text>
      </Block>
      <Switch
        mode="withoutText"
        value={switchValue}
        onValueChange={(value) => {
          handleSwitchChange(switchFieldName, value); // Gọi hàm từ props
          if (onSwitchToggle) {
            onSwitchToggle(value);
          }
        }}
        trackColor={{ false: '#E5E7EB', true: colors.blue[500] }}
        thumbColor={switchValue ? '#f4f3f4' : '#f4f3f4'}
        ios_backgroundColor="#E5E7EB"
      />
    </Block>
    {switchValue && children && (
      <Block className="border-t border-gray-100 p-4">
        {children}
      </Block>
    )}
  </Block>
);