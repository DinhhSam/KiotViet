import React from 'react';
import { TouchableOpacity, Alert } from 'react-native';
import { Block, Text } from '@components';
import AntDesign from '@expo/vector-icons/AntDesign';

interface DeleteMultipleOrdersProps {
  selectedCount: number;
  onDelete: () => void;
  disabled?: boolean;
}

const DeleteMultipleOrders: React.FC<DeleteMultipleOrdersProps> = ({
  selectedCount,
  onDelete,
  disabled = false,
}) => {
  const handleDelete = () => {
    if (selectedCount === 0) {
      Alert.alert('Thông báo', 'Vui lòng chọn ít nhất một hóa đơn để xóa');
      return;
    }

    Alert.alert(
      'Xác nhận xóa',
      `Bạn có chắc chắn muốn xóa ${selectedCount} hóa đơn đã chọn?`,
      [
        {
          text: 'Hủy',
          style: 'cancel',
        },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: onDelete,
        },
      ]
    );
  };

  return (
    <TouchableOpacity
      className={`mr-4 rounded px-4 py-3 ${
        selectedCount > 0 && !disabled ? 'bg-red-500' : 'bg-gray-400'
      }`}
      onPress={handleDelete}
      disabled={disabled || selectedCount === 0}>
      <Block className="flex-row items-center">
        <AntDesign name="delete" size={24} color="#fff" />
        {selectedCount > 0 && (
          <Text type="medium14" className="ml-2 text-white font-bold">
            {selectedCount}
          </Text>
        )}
      </Block>
    </TouchableOpacity>
  );
};

export default DeleteMultipleOrders;
