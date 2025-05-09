import React, { useState } from 'react';
import { Modal, TextInput, TouchableOpacity, Alert } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import CustomerService from '../../../../firebase/service/customerService';
import { CustomerUpdateOption } from '../../../../firebase/types/customer/index';
interface CreateGroupModalProps {
  visible: boolean;
  onClose: () => void;
  onGroupCreated: (group: { id: string; name: string }) => void;
  branchId: string;
  createdBy: string;
}

const CreateGroupModal: React.FC<CreateGroupModalProps> = ({ visible, onClose, onGroupCreated, branchId, createdBy }) => {
  const [groupName, setGroupName] = useState('');

  const handleCreateGroup = async () => {
    if (!groupName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên nhóm.');
      return;
    }
  
    try {
        const result = await CustomerService.createCustomerGroup({
            name: groupName.trim(),
            branchId,
            createdBy,
            updatedBy: createdBy,
            note: '',
            type: 'VND',
            discount: 0,
            setting: [],
            isAuto: false,
            customerUpdateOption: CustomerUpdateOption.DoNotUpdate,
          });
          
  
      if (result.success) {
        onGroupCreated({ id: result.groupId, name: groupName.trim() });
        onClose();
        setGroupName('');
      } else {
        Alert.alert('Thất bại', `Không thể tạo nhóm. Lỗi: ${result.code}`);
      }
    } catch (error) {
      console.error('Lỗi khi tạo nhóm:', error);
      Alert.alert('Lỗi', 'Đã xảy ra lỗi khi tạo nhóm.');
    }
  };
  

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Block className="flex-1 justify-center items-center bg-black/50 px-4">
        <Block className="bg-white w-full rounded-3xl p-6 shadow-2xl">
          <Text className="text-2xl font-bold text-center text-blue-700 mb-4">
            ✨ Tạo nhóm khách hàng mới
          </Text>
          <TextInput
            placeholder="Tên nhóm"
            value={groupName}
            onChangeText={setGroupName}
            className="border border-gray-300 rounded-xl px-4 py-2 mb-4 text-base text-gray-900"
            placeholderTextColor="#9ca3af"
          />
          <Block className="flex-row space-x-4">
            <TouchableOpacity
              onPress={handleCreateGroup}
              className="flex-1 bg-blue-600 py-3 rounded-xl">
              <Text className="text-center text-white font-bold text-base">💾 Lưu</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                setGroupName('');
                onClose();
              }}
              className="flex-1 bg-gray-200 py-3 rounded-xl border border-gray-300">
              <Text className="text-center text-gray-800 font-semibold text-base">❌ Hủy</Text>
            </TouchableOpacity>
          </Block>
        </Block>
      </Block>
    </Modal>
  );
};

export default CreateGroupModal;
