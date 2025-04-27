import React, { useState, useEffect } from 'react';
import {
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Platform,
} from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import AddressPicker from '@components/common/AddressPicker';
import DateTimePicker from '@react-native-community/datetimepicker';

interface AddUserModalProps {
  visible: boolean;
  onClose: () => void;
  onAddUser: (newUser: any) => void;
}

const AddUserModal: React.FC<AddUserModalProps> = ({ visible, onClose, onAddUser }) => {
  const getToday = () => new Date().toISOString().split('T')[0];

  const initialState = {
    id: '',
    customerType: 'Cá nhân',
    branch: '',
    name: '',
    phone: '',
    address: '',
    area: '',
    ward: '',
    company: '',
    taxCode: '',
    identity: '',
    dob: '',
    gender: 'Nam',
    email: '',
    facebook: '',
    group: '',
    note: '',
    createdBy: '',
    createdAt: getToday(),
    status: '',
    image: '',
  };

  const [newUser, setNewUser] = useState(initialState);
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    if (visible) {
      setNewUser({ ...initialState, createdAt: getToday() });
    }
  }, [visible]);

  const handleAddUser = () => {
    onAddUser(newUser);
    onClose();
  };

  const handleDateChange = (_event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const formatted = selectedDate.toISOString().split('T')[0];
      setNewUser({ ...newUser, dob: formatted });
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Block className="flex-1 justify-center items-center bg-black/50 px-4">
        <Block className="bg-white w-full rounded-3xl p-6 max-h-[90%] shadow-2xl">
          <ScrollView showsVerticalScrollIndicator={false} className="space-y-5">
            <Text className="text-3xl font-extrabold text-center text-blue-600 mb-4">
              ✨ Thêm khách hàng mới
            </Text>

            {/* Avatar */}
            <TouchableOpacity className="items-center">
              <Block className="w-28 h-28 rounded-full bg-gradient-to-tr from-blue-200 to-blue-500 items-center justify-center shadow-lg border-4 border-white">
                {newUser.image ? (
                  <Image source={{ uri: newUser.image }} className="w-full h-full rounded-full" />
                ) : (
                  <Text className="text-white text-sm font-semibold">+ Ảnh</Text>
                )}
              </Block>
            </TouchableOpacity>

            {/* Giới tính */}
            <Block className="bg-white rounded-2xl p-4 shadow-md border border-gray-200">
              <Text className="text-gray-800 text-sm font-semibold mb-3">👤 Giới tính</Text>
              {['Nam', 'Nữ'].map((val) => (
                <TouchableOpacity
                  key={val}
                  onPress={() => setNewUser({ ...newUser, gender: val })}
                  className={`w-full mb-2 py-3 rounded-xl border ${
                    newUser.gender === val ? 'bg-blue-600 border-blue-600' : 'bg-gray-100 border-gray-300'
                  }`}>
                  <Text className={`text-center text-sm ${
                    newUser.gender === val ? 'text-white font-semibold' : 'text-gray-700'
                  }`}>
                    {val}
                  </Text>
                </TouchableOpacity>
              ))}
            </Block>

            {/* Loại khách */}
            <Block className="bg-white rounded-2xl p-4 shadow-md border border-gray-200">
              <Text className="text-gray-800 text-sm font-semibold mb-3">🏢 Loại khách</Text>
              {['Cá nhân', 'Công ty'].map((val) => (
                <TouchableOpacity
                  key={val}
                  onPress={() => setNewUser({ ...newUser, customerType: val })}
                  className={`w-full mb-2 py-3 rounded-xl border ${
                    newUser.customerType === val ? 'bg-blue-600 border-blue-600' : 'bg-gray-100 border-gray-300'
                  }`}>
                  <Text className={`text-center text-sm ${
                    newUser.customerType === val ? 'text-white font-semibold' : 'text-gray-700'
                  }`}>
                    {val}
                  </Text>
                </TouchableOpacity>
              ))}
            </Block>

            {/* Khu vực / Phường xã */}
            <Block className="bg-white rounded-2xl p-4 shadow-md border border-gray-200">
              <Text className="text-gray-800 text-sm font-semibold mb-2">📍 Khu vực / Phường xã</Text>
              <AddressPicker
                onChange={({ province, district, ward }) => {
                  const fullAddress = `${province || ''} - ${district || ''} - ${ward || ''}`;
                  console.log('📍 Địa chỉ chọn:', fullAddress);
                  setNewUser((prev) => ({ ...prev, address: fullAddress }));
                }}
              />
            </Block>

            {/* Ngày sinh */}
            <Block className="bg-white border border-gray-200 rounded-2xl px-4 py-3 shadow-sm">
              <Text className="text-gray-600 text-sm mb-1 font-medium">🎂 Ngày sinh</Text>
              <TouchableOpacity onPress={() => setShowDatePicker(true)} className="py-2">
                <Text className="text-base text-gray-800">
                  {newUser.dob ? newUser.dob : 'Chọn ngày sinh'}
                </Text>
              </TouchableOpacity>
              {showDatePicker && (
                <DateTimePicker
                  value={newUser.dob ? new Date(newUser.dob) : new Date()}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'inline' : 'default'}
                  onChange={handleDateChange}
                />
              )}
            </Block>

            {/* Các input còn lại */}
            {[
              { key: 'id', label: 'Mã khách hàng' },
              { key: 'branch', label: 'Chi nhánh' },
              { key: 'name', label: 'Tên khách hàng' },
              { key: 'phone', label: 'Số điện thoại' },
              { key: 'company', label: 'Công ty' },
              { key: 'taxCode', label: 'Mã số thuế' },
              { key: 'identity', label: 'Số CMND/CCCD' },
              { key: 'email', label: 'Email' },
              { key: 'facebook', label: 'Facebook' },
              { key: 'group', label: 'Nhóm khách hàng' },
              { key: 'note', label: 'Ghi chú' },
              { key: 'createdBy', label: 'Người tạo' },
              { key: 'createdAt', label: 'Ngày tạo' },
              { key: 'status', label: 'Trạng thái' },
            ].map(({ key, label }) => (
              <Block key={key} className="bg-white border border-gray-200 rounded-2xl px-4 py-3 shadow-sm">
                <Text className="text-gray-600 text-sm mb-1 font-medium">{label}</Text>
                <TextInput
                  placeholder={label}
                  value={newUser[key as keyof typeof newUser]?.toString() || ''}
                  onChangeText={(text) => setNewUser({ ...newUser, [key]: text })}
                  className="text-base text-gray-800"
                  placeholderTextColor="#a3a3a3"
                />
              </Block>
            ))}

            {/* Action Buttons */}
            <Block className="flex-row mt-6 space-x-4">
              <TouchableOpacity
                onPress={handleAddUser}
                className="flex-1 bg-blue-600 py-3 rounded-2xl shadow-xl">
                <Text className="text-center text-white font-semibold text-base">💾 Lưu</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={onClose}
                className="flex-1 bg-gray-300 py-3 rounded-2xl">
                <Text className="text-center text-gray-800 font-semibold text-base">❌ Bỏ qua</Text>
              </TouchableOpacity>
            </Block>
          </ScrollView>
        </Block>
      </Block>
    </Modal>
  );
};

export default AddUserModal;
