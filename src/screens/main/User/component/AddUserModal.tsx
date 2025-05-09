import React, { useState, useEffect } from 'react';
import {
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Platform,
  Alert,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import AddressPicker from '@components/common/AddressPicker';
import DateTimePicker from '@react-native-community/datetimepicker';
import CustomerService from '../../../../firebase/service/customerService';
import { useAppSelector } from '@hooks';
import { CustomerType } from '../../../../firebase/types/customer';
import CreateGroupModal from './CreateGroupModal';

interface AddUserModalProps {
  visible: boolean;
  onClose: () => void;
  onAddUser: (newUser: any) => void;
  reloadCustomers: () => void; 
}


const AddUserModal: React.FC<AddUserModalProps> = ({ visible, onClose, onAddUser, reloadCustomers }) => {
  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;

  const initialState = {
    customerType: 'Cá nhân', // display string for UI only
    name: '',
    phone: '',
    address: {
      city: '',
      district: '',
      ward: '',
      street: '',
      country: 'Vietnam',
    },
    area: '',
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
    status: '',
    image: '',
    branchId: '',
  };

  const [newUser, setNewUser] = useState(initialState);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [groupList, setGroupList] = useState<{ id: string; name: string }[]>([]);
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);
  // Hàm toạ nhóm
  const handleGroupCreated = (group: { id: string; name: string }) => {
    setGroupList((prev) => [...prev, group]);
    setNewUser((prev) => ({ ...prev, group: group.id }));
  };
  

  useEffect(() => {
    if (visible && user?.branch) {
      setNewUser({
        ...initialState,
        branchId: user.branch,
        createdBy: user.username || '',
      });
    }
  }, [visible, user]);
  useEffect(() => {
    const fetchGroups = async () => {
      const branchId = user?.branch; // Nếu user.branch là string
      if (visible && branchId) {
        const result = await CustomerService.getAllCustomerGroups(branchId);
        if (Array.isArray(result)) {
          setGroupList(result.map((g) => ({ id: g.id, name: g.name })));
        } else {
          console.error('Failed to load customer groups:', result);
          setGroupList([]);
        }
      }
    };
  
    fetchGroups();
  }, [visible, user?.branch]);
  
  const pickImage = async () => {
    const result = await launchImageLibrary({ mediaType: 'photo' });
    if (result.assets && result.assets.length > 0) {
      const imageUri = result.assets[0].uri;
      setNewUser((prev) => ({ ...prev, image: imageUri || '' }));
    }
  };

  const handleAddUser = async () => {
    try {
      if (!newUser.name || !newUser.branchId) {
        Alert.alert('Lỗi', 'Vui lòng nhập tên và chi nhánh.');
        return;
      }
  
      const now = new Date();
      const customerData: any = {
        fullName: newUser.name,
        branchId: newUser.branchId,
        avatar: newUser.image || null,
        customerSegment: {
          type:
            newUser.customerType === 'Cá nhân'
              ? CustomerType.PERSONAL
              : CustomerType.CORPORATE,
          ...(newUser.company ? { companyName: newUser.company } : {}),
        },
        address: {
          street: newUser.address?.street || '',
          ward: newUser.address?.ward || '',
          district: newUser.address?.district || '',
          city: newUser.address?.city || '',
          country: newUser.address?.country || 'Vietnam',
        },
        gender: newUser.gender === 'Nam' ? 'MALE' : 'FEMALE',
        createdAt: now,
        updatedAt: now,
        createdBy: newUser.createdBy || user?.username || '',
        updatedBy: newUser.createdBy || user?.username || '',
        status: newUser.status || 'ACTIVE',
        totalPurchases: 0,
        debt: 0,
        ...(newUser.identity ? { cardId: newUser.identity } : {}),
        ...(newUser.taxCode ? { taxCode: newUser.taxCode } : {}),
        ...(newUser.phone ? { phone: [newUser.phone] } : {}),
        ...(newUser.email ? { email: newUser.email } : {}),
        ...(newUser.facebook ? { facebook: newUser.facebook } : {}),
        ...(newUser.note ? { noted: newUser.note } : {}),
        ...(newUser.dob ? { dob: new Date(newUser.dob) } : {}),
        ...(newUser.group ? {
          customerGroup: {
            id: newUser.group,
            name: newUser.group,
          },
        } : {}),
      };
      
  
      const result = await CustomerService.createCustomer(customerData, newUser.image);
  
      if (result.success) {
        onAddUser(customerData);
        reloadCustomers(); 
        onClose();
      } else {
        Alert.alert('Thất bại', `Không thể tạo khách hàng. Lỗi: ${result.code}`);
      }
    } catch (err) {
      console.error('❌ Lỗi khi thêm khách hàng:', err);
      Alert.alert('Lỗi', 'Đã có lỗi xảy ra.');
    }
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
        <ScrollView showsVerticalScrollIndicator={false} className="space-y-6">
          <Text className="text-4xl font-extrabold text-center text-blue-700 mb-6">
            ✨ Thêm khách hàng mới
          </Text>
  
          {/* Avatar */}
          <TouchableOpacity onPress={pickImage} className="items-center">
            <Block className="w-28 h-28 rounded-full bg-gradient-to-tr from-blue-300 to-indigo-600 items-center justify-center shadow-xl border-4 border-white">
              {newUser.image ? (
                <Image source={{ uri: newUser.image }} className="w-full h-full rounded-full" />
              ) : (
                <Text className="text-white text-base font-bold">+ Ảnh</Text>
              )}
            </Block>
          </TouchableOpacity>
  
          {/* Gender Selection */}
          <Block className="bg-gray-50 rounded-2xl p-4 shadow-sm border border-gray-200">
            <Text className="text-gray-800 text-base font-semibold mb-3">👤 Giới tính</Text>
            <Block className="flex-row space-x-3">
              {['Nam', 'Nữ'].map((val) => (
                <TouchableOpacity
                  key={val}
                  onPress={() => setNewUser({ ...newUser, gender: val })}
                  className={`flex-1 py-3 rounded-xl border ${
                    newUser.gender === val
                      ? 'bg-blue-600 border-blue-600'
                      : 'bg-white border-gray-300'
                  }`}>
                  <Text
                    className={`text-center text-sm ${
                      newUser.gender === val ? 'text-white font-semibold' : 'text-gray-700'
                    }`}>
                    {val}
                  </Text>
                </TouchableOpacity>
              ))}
            </Block>
          </Block>
  
          {/* Customer Type */}
          <Block className="bg-gray-50 rounded-2xl p-4 shadow-sm border border-gray-200">
            <Text className="text-gray-800 text-base font-semibold mb-3">🏢 Loại khách</Text>
            <Block className="flex-row space-x-3">
              {[
                { label: 'Cá nhân', value: CustomerType.PERSONAL },
                { label: 'Công ty', value: CustomerType.CORPORATE },
              ].map(({ label }) => (
                <TouchableOpacity
                  key={label}
                  onPress={() => setNewUser({ ...newUser, customerType: label })}
                  className={`flex-1 py-3 rounded-xl border ${
                    newUser.customerType === label
                      ? 'bg-blue-600 border-blue-600'
                      : 'bg-white border-gray-300'
                  }`}>
                  <Text
                    className={`text-center text-sm ${
                      newUser.customerType === label
                        ? 'text-white font-semibold'
                        : 'text-gray-700'
                    }`}>
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </Block>
          </Block>
  
          {/* Address */}
          <Block className="bg-gray-50 rounded-2xl p-4 shadow-sm border border-gray-200">
            <Text className="text-gray-800 text-base font-semibold mb-3">📍 Khu vực / Phường xã</Text>
            <AddressPicker
              onChange={({ province, district, ward }) => {
                setNewUser((prev) => ({
                  ...prev,
                  address: {
                    city: province || '',
                    district: district || '',
                    ward: ward || '',
                    street: '',
                    country: 'Vietnam',
                  },
                  area: district || '',
                }));
              }}
            />
          </Block>
  
          {/* Date Picker */}
          <Block className="bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 shadow-sm">
            <Text className="text-gray-700 text-base mb-1 font-medium">🎂 Ngày sinh</Text>
            <TouchableOpacity onPress={() => setShowDatePicker(true)} className="py-2">
              <Text className="text-base text-gray-900">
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
          <Block className="bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 shadow-sm">
            <Text className="text-gray-700 text-base mb-1 font-medium">👥 Nhóm khách hàng</Text>
            <ScrollView horizontal className="flex-row space-x-3 mt-2 " showsHorizontalScrollIndicator={false} >
              {groupList.map((group) => (
                <TouchableOpacity
                  key={group.id}
                  onPress={() => setNewUser({ ...newUser, group: group.id })}
                  className={`px-4 py-2 rounded-xl border ${
                    newUser.group === group.id
                      ? 'bg-blue-600 border-blue-600'
                      : 'bg-white border-gray-300'
                  }`}>
                  <Text
                    className={`text-sm ${
                      newUser.group === group.id ? 'text-white font-semibold' : 'text-gray-700'
                    }`}>
                    {group.name}
                  </Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                onPress={() => setShowCreateGroupModal(true)}
                className="px-4 py-2 rounded-xl border border-dashed border-blue-400 bg-white">
                <Text className="text-blue-600 font-semibold text-sm">+ Tạo nhóm mới</Text>
              </TouchableOpacity>
            </ScrollView>
          </Block>

          {/* Input Fields */}
          {[
            { key: 'name', label: 'Tên khách hàng' },
            { key: 'phone', label: 'Số điện thoại' },
            { key: 'company', label: 'Công ty' },
            { key: 'taxCode', label: 'Mã số thuế' },
            { key: 'identity', label: 'Số CMND/CCCD' },
            { key: 'email', label: 'Email' },
            { key: 'facebook', label: 'Facebook' },
            { key: 'note', label: 'Ghi chú' },
          ].map(({ key, label }) => (
            <Block key={key} className="bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 shadow-sm">
              <Text className="text-gray-700 text-base mb-1 font-medium">{label}</Text>
              <TextInput
                placeholder={label}
                value={newUser[key as keyof typeof newUser]?.toString() || ''}
                onChangeText={(text) => setNewUser({ ...newUser, [key]: text })}
                className="text-base text-gray-900"
                placeholderTextColor="#9ca3af"
              />
            </Block>
          ))}
  
          {/* Action Buttons */}
          <Block className="flex-row mt-6 space-x-4">
            <TouchableOpacity
              onPress={handleAddUser}
              className="flex-1 bg-green-500 py-3 rounded-2xl shadow-xl">
              <Text className="text-center text-white font-bold text-base">💾 Lưu</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onClose}
              className="flex-1 bg-gray-200 py-3 rounded-2xl border border-gray-300">
              <Text className="text-center text-gray-800 font-semibold text-base">❌ Bỏ qua</Text>
            </TouchableOpacity>
          </Block>
        </ScrollView>
      </Block>
    </Block>
    <CreateGroupModal
      visible={showCreateGroupModal}
      onClose={() => setShowCreateGroupModal(false)}
      onGroupCreated={handleGroupCreated}
      branchId={newUser.branchId}
      createdBy={newUser.createdBy}
    />
  </Modal>
  
  );
};

export default AddUserModal;
