import React from 'react';
import { TouchableOpacity, View, Text } from 'react-native';

type CustomCheckBoxProps = {
  value: boolean;
  onValueChange: () => void;
  label?: string; // Thêm prop label (tùy chọn)
  labelClassName?: string; // Thêm prop labelClassName (tùy chọn)
  showLabel?: boolean; // Thêm prop showLabel (tùy chọn)
};

export const CheckBox: React.FC<CustomCheckBoxProps> = ({
  value,
  onValueChange,
  label,
  labelClassName,
  showLabel = true, // Mặc định hiển thị label
}) => {
  return (
    <View className="flex-row items-center">
      {/* Checkbox */}
      <TouchableOpacity
        onPress={onValueChange}
        className="h-5 w-5 items-center justify-center rounded border-2 border-blue-500 bg-white">
        {value && <Text className="text-sm font-bold text-blue-500">✓</Text>}
      </TouchableOpacity>

      {/* Label (hiển thị nếu có label và showLabel = true) */}
      {label && showLabel && (
        <Text className={`ml-2 text-gray-700 ${labelClassName || ''}`}>{label}</Text>
      )}
    </View>
  );
};
