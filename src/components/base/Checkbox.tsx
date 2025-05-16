import React from 'react';
import { TouchableOpacity, View, Text } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Block } from './Block';

type CustomCheckBoxProps = {
  value: boolean;
  onValueChange: (newValue: boolean) => void; // Cập nhật kiểu
  label?: string;
  labelClassName?: string;
  showLabel?: boolean;
};

export const CheckBox: React.FC<CustomCheckBoxProps> = ({
  value,
  onValueChange,
  label,
  labelClassName,
  showLabel = true,
}) => {
  return (
    <View className="flex-row items-center">
      <TouchableOpacity
        onPress={() => onValueChange(!value)} 
        className={`h-5 w-5 items-center justify-center rounded ${
          value ? 'border-none bg-green-500' : 'border border-gray-950 bg-white'
        }`}
      >
        {value && (
          <Block className="items-center justify-center border-none">
            <AntDesign name="check" size={16} color="#fff" />
          </Block>
        )}
      </TouchableOpacity>

      {label && showLabel && (
        <Text className={`ml-2 text-gray-700 ${labelClassName || ''}`}>{label}</Text>
      )}
    </View>
  );
};