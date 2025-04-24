import React, { useState } from 'react';
import { Modal, TouchableOpacity } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { TextField } from '@components/base/TextField';

interface AddBrandModalProps {
  visible: boolean;
  onClose: () => void;
  onSave?: (brandName: string) => void;
}

const AddBrandModal: React.FC<AddBrandModalProps> = ({ visible, onClose, onSave }) => {
  const [brandName, setBrandName] = useState('');

  const handleSave = () => {
    if (onSave) onSave(brandName);
    setBrandName('');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Block className="flex-1 justify-center items-center bg-black/40 px-4">
        <Block className="bg-white rounded-xl w-full max-w-[400px] p-5">
          {/* Header */}
          <Block className="flex-row justify-between items-center mb-4">
            <Text className="text-lg font-bold" type="regular12">Thêm mới thương hiệu</Text>
            <TouchableOpacity onPress={onClose}>
              <Text className="text-xl text-gray-500" type={'regular12'}>×</Text>
            </TouchableOpacity>
          </Block>

          {/* Input */}
          <Block className="mb-6">
            <Text className="mb-1" type="regular12">Tên thương hiệu</Text>
            <TextField
              value={brandName}
              onChangeText={setBrandName}
              placeholder="Nhập tên thương hiệu"
            />
          </Block>

          {/* Buttons full width two sides */}
          <Block className="flex-row justify-between">
            <TouchableOpacity
              onPress={handleSave}
              className="bg-green-500 px-4 py-2 rounded w-[48%] items-center"
            >
              <Text className="text-white font-semibold" type="regular12">Lưu</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onClose}
              className="bg-gray-500 px-4 py-2 rounded w-[48%] items-center"
            >
              <Text className="text-white font-semibold" type="regular12">Bỏ qua</Text>
            </TouchableOpacity>
          </Block>
        </Block>
      </Block>
    </Modal>
  );
};

export default AddBrandModal;
