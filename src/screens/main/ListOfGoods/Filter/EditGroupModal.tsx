import React, { useState, useEffect } from 'react';
import { Modal, TextInput, TouchableOpacity } from 'react-native';
import { Block, Text } from '@components';
import AntDesign from '@expo/vector-icons/AntDesign';

interface EditGroupModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (oldGroupName: string, newGroupName: string, parentGroup: string) => void;
  onDelete: (groupName: string) => void;
  groupToEdit: string | null;
  existingGroups: string[];
}

const EditGroupModal = ({
  visible,
  onClose,
  onSave,
  onDelete,
  groupToEdit,
  existingGroups,
}: EditGroupModalProps) => {
  const [groupName, setGroupName] = useState<string>(groupToEdit || '');
  const [parentGroup, setParentGroup] = useState<string>('---Lựa chọn---');
  const [showParentOptions, setShowParentOptions] = useState<boolean>(false);

  // Loại bỏ nhóm đang chỉnh sửa ra khỏi danh sách nhóm cha
  const parentOptions = [
    '---Lựa chọn---',
    ...existingGroups.filter((group) => group !== groupToEdit),
  ];

  // Điền sẵn dữ liệu khi modal mở
  useEffect(() => {
    if (groupToEdit) {
      setGroupName(groupToEdit);
      // Giả sử không có thông tin nhóm cha được lưu trước đó, mặc định là '---Lựa chọn---'
      setParentGroup('---Lựa chọn---');
    }
  }, [groupToEdit]);

  const handleSave = () => {
    if (groupName.trim() === '') {
      alert('Vui lòng nhập tên nhóm hàng.');
      return;
    }
    if (groupToEdit) {
      onSave(groupToEdit, groupName, parentGroup === '---Lựa chọn---' ? '' : parentGroup);
    }
    setGroupName('');
    setParentGroup('---Lựa chọn---');
    onClose();
  };

  const handleDelete = () => {
    if (groupToEdit) {
      onDelete(groupToEdit);
    }
    setGroupName('');
    setParentGroup('---Lựa chọn---');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Block className="flex-1 items-center justify-center bg-black/50">
        <Block className="w-11/12 max-w-[400px] rounded-2xl bg-white p-4">
          {/* Header */}
          <Block className="mb-4 flex-row items-center justify-between">
            <Text type="bold16" className="text-xl font-bold text-gray-800">
              Sửa nhóm hàng
            </Text>
            <TouchableOpacity onPress={onClose}>
              <AntDesign name="close" size={24} color="black" />
            </TouchableOpacity>
          </Block>

          {/* Tên nhóm */}
          <Block className="mb-4">
            <Text type="bold12" className="mb-2 text-sm font-semibold text-gray-600">
              Tên nhóm
            </Text>
            <TextInput
              value={groupName}
              onChangeText={setGroupName}
              placeholder="Nhập tên nhóm hàng"
              placeholderTextColor="#9ca3af"
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700"
            />
          </Block>

          {/* Nhóm cha */}
          <Block className="mb-6">
            <Text type="bold12" className="mb-2 text-sm font-semibold text-gray-600">
              Nhóm cha
            </Text>
            <TouchableOpacity
              onPress={() => setShowParentOptions(!showParentOptions)}
              className="flex-row items-center justify-between rounded-lg border border-gray-300 px-3 py-2">
              <Text type="bold12" className="text-sm text-gray-700">
                {parentGroup}
              </Text>
              <AntDesign name={showParentOptions ? 'up' : 'down'} size={16} color="#9ca3af" />
            </TouchableOpacity>

            {/* Dropdown nhóm cha */}
            {showParentOptions && (
              <Block className="mt-2 max-h-40 rounded-lg border border-gray-300 bg-white">
                {parentOptions.map((option) => (
                  <TouchableOpacity
                    key={option}
                    onPress={() => {
                      setParentGroup(option);
                      setShowParentOptions(false);
                    }}
                    className="border-b border-gray-200 px-3 py-2">
                    <Text type="bold12" className="text-sm text-gray-700">
                      {option}
                    </Text>
                  </TouchableOpacity>
                ))}
              </Block>
            )}
          </Block>

          {/* Nút Xóa, Bỏ qua và Lưu */}
          <Block className="flex-row justify-end space-x-2">
            <TouchableOpacity
              onPress={handleDelete}
              className="h-10 items-center justify-center rounded-md bg-red-500 px-4">
              <Text type="bold16" className="color-white">
                Xóa
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onClose}
              className="h-10 items-center justify-center rounded-md bg-gray-500 px-4">
              <Text type="bold16" className="color-white">
                Bỏ qua
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              className="h-10 items-center justify-center rounded-md bg-green-500 px-4">
              <Text type="bold16" className="color-white">
                Lưu
              </Text>
            </TouchableOpacity>
          </Block>
        </Block>
      </Block>
    </Modal>
  );
};

export default EditGroupModal;
