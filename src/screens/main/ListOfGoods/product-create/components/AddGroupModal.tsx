import React, { useState } from 'react';
import { Modal, TextInput, TouchableOpacity } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { TextField } from '@components/base/TextField';
import { Button } from '@components/base/Button';
type AddGroupModalProps = {
  visible: boolean;
  onClose: () => void;
};

const AddGroupModal = ({ visible, onClose }: AddGroupModalProps) => {
  const [groupName, setGroupName] = useState('');
  const [parentGroup, setParentGroup] = useState('');

  return (
    <Modal visible={visible} transparent animationType="fade">
      <TouchableOpacity
        activeOpacity={1}
        onPress={onClose}
        className="flex-1 bg-black/40 justify-center items-center"
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => {}}
          className="bg-white rounded-xl w-[90%] p-4"
        >
          <Text className="text-lg font-bold mb-4" type="regular12">
            Thêm nhóm hàng
          </Text>

          <Block className="mb-3">
            <Text className="mb-1" type="regular12">
              Tên nhóm
            </Text>
            <TextInput
              value={groupName}
              onChangeText={setGroupName}
              placeholder="Nhập tên nhóm"
              className="border px-3 py-2 rounded"
            />
          </Block>

          <Block className="mb-3">
            <Text className="mb-1" type="regular12">
              Nhóm cha
            </Text>
            <TextInput
              value={parentGroup}
              onChangeText={setParentGroup}
              placeholder="Nhập nhóm cha (nếu có)"
              className="border px-3 py-2 rounded"
            />
          </Block>

          <Block className="flex-row justify-between mt-4">
            <TouchableOpacity
              onPress={() =>
                console.log('Lưu nhóm hàng:', groupName, parentGroup)
              }
              className="w-[48%] px-4 py-2 bg-green-500 rounded items-center"
            >
              <Text className="text-white" type="regular12">
                Lưu
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onClose}
              className="w-[48%] px-4 py-2 bg-gray-400 rounded items-center"
            >
              <Text className="text-white" type="regular12">
                Bỏ qua
              </Text>
            </TouchableOpacity>
          </Block>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

export default AddGroupModal;
