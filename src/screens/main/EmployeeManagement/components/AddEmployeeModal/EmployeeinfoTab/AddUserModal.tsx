import React, { useState, useEffect } from 'react';
import {
  Modal as RNModal,
  View,
  Platform,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import Ionicons from '@expo/vector-icons/Ionicons';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Block, Text, TextField, Button, CheckBox } from '@components';

export interface UserFormData {
  fullName: string;
  username: string;
  password?: string;
  confirmPassword?: string;
  roleName: string;
  branch: string;
  isSystemWide: boolean;
  phoneNumber: string;
  email?: string;
  address?: string;
  region: string;
  ward: string;
  birthday?: string | null;
  notes?: string;
}

interface AddUserModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSave: (userData: Omit<UserFormData, 'confirmPassword'>) => void;
}

export const AddUserModal: React.FC<AddUserModalProps> = ({
  isVisible,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState<UserFormData>({
    fullName: '',
    username: '',
    password: '',
    confirmPassword: '',
    roleName: '',
    branch: '',
    isSystemWide: false,
    phoneNumber: '',
    email: '',
    address: '',
    region: '',
    ward: '',
    birthday: null,
    notes: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showBirthDatePicker, setShowBirthDatePicker] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setFormData({
        fullName: '',
        username: '',
        password: '',
        confirmPassword: '',
        roleName: '',
        branch: '',
        isSystemWide: false,
        phoneNumber: '',
        email: '',
        address: '',
        region: '',
        ward: '',
        birthday: null,
        notes: '',
      });
      setShowPassword(false);
      setShowConfirmPassword(false);
      setShowBirthDatePicker(false);
    }
  }, [isVisible]);

  const handleInputChange = (field: keyof UserFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleInternalClose = () => {
    Keyboard.dismiss();
    onClose();
  };

  const handleSave = () => {
    Keyboard.dismiss();
    if (!formData.fullName.trim()) return alert('Vui lòng nhập Tên người dùng.');
    if (!formData.username.trim()) return alert('Vui lòng nhập Tên đăng nhập.');
    if (!formData.password) return alert('Vui lòng nhập Mật khẩu.');
    if (formData.password !== formData.confirmPassword) return alert('Mật khẩu nhập lại không khớp.');
    if (!formData.roleName.trim()) return alert('Vui lòng nhập Vai trò.');
    if (!formData.phoneNumber.trim()) return alert('Vui lòng nhập Điện thoại.');
    const { confirmPassword, ...dataToSave } = formData;
    onSave(dataToSave);
  };

  const onChangeBirthDate = (event: DateTimePickerEvent, date?: Date) => {
    const isIOS = Platform.OS === 'ios';
    if (!isIOS) setShowBirthDatePicker(false);
    if (date && event.type === "set") {
      const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      handleInputChange('birthday', formattedDate);
    } else {
      if (isIOS) setShowBirthDatePicker(false);
    }
  };

  const formatDateForDisplay = (dateString: string | undefined | null): string => {
    if (!dateString) return 'Chọn ngày';
    try {
      const date = new Date(dateString + 'T00:00:00');
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    } catch {
      return 'Ngày lỗi';
    }
  };

  return (
    <RNModal
      transparent
      visible={isVisible}
      onRequestClose={handleInternalClose}
      animationType="fade"
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 items-center justify-center bg-black/50"
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View className="w-[95%] max-w-[900px] max-h-[90%] bg-white rounded-lg overflow-hidden shadow-xl">
            <Block className="flex-row items-center justify-between border-b border-gray-200 p-4">
              <Text type="semiBold18" className="text-lg text-gray-800">Thêm người dùng</Text>
              <TouchableOpacity onPress={handleInternalClose}>
                <AntDesign name="close" size={20} color="#6B7280" />
              </TouchableOpacity>
            </Block>

            <ScrollView
              contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Block className="flex-row gap-x-6">
                <Block className="flex-1 gap-y-4">
                  <TextField label="Tên người dùng *" value={formData.fullName} onChangeText={v => handleInputChange('fullName', v)} placeholder="Nhập tên" containerClassName="border-b border-blue-500" className="text-sm text-gray-900 py-2" autoFocus />
                  <TextField label="Tên đăng nhập *" value={formData.username} onChangeText={v => handleInputChange('username', v)} placeholder="Nhập tên" containerClassName="border-b border-gray-300 pb-1" className="text-sm text-gray-900 py-2" />
                  <TextField label="Mật khẩu *" value={formData.password} onChangeText={v => handleInputChange('password', v)} placeholder="Nhập ..." secureTextEntry={!showPassword} containerClassName="border-b border-gray-300 pb-1" className="text-sm text-gray-900 py-2" renderRightIcon={() => (<TouchableOpacity onPress={() => setShowPassword(!showPassword)}><Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color="gray" /></TouchableOpacity>)} />
                  <TextField label="Nhập lại mật khẩu *" value={formData.confirmPassword} onChangeText={v => handleInputChange('confirmPassword', v)} placeholder="Nhập ..." secureTextEntry={!showConfirmPassword} containerClassName="border-b border-gray-300 pb-1" className="text-sm text-gray-900 py-2" renderRightIcon={() => (<TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}><Ionicons name={showConfirmPassword ? "eye-off-outline" : "eye-outline"} size={20} color="gray" /></TouchableOpacity>)} />
                  <TextField label="Vai trò *" value={formData.roleName} onChangeText={v => handleInputChange('roleName', v)} placeholder="Nhập vai trò" containerClassName="border-b border-gray-300 pb-1" className="text-sm text-gray-900 py-2" />
                  <TextField label="Chi nhánh" value={formData.branch} onChangeText={v => handleInputChange('branch', v)} placeholder="Nhập chi nhánh" containerClassName="border-b border-gray-300 pb-1" className="text-sm text-gray-900 py-2" />
                  <CheckBox label="Toàn hệ thống" value={formData.isSystemWide} onValueChange={() => handleInputChange('isSystemWide', !formData.isSystemWide)} />
                  <TextField label="Điện thoại *" value={formData.phoneNumber} onChangeText={v => handleInputChange('phoneNumber', v)} placeholder="Nhập số điện thoại" keyboardType="phone-pad" containerClassName="border-b border-gray-300 pb-1" className="text-sm text-gray-900 py-2" />
                </Block>
                <Block className="flex-1 gap-y-4">
                  <TextField label="Email" value={formData.email} onChangeText={v => handleInputChange('email', v)} placeholder="Nhập email" keyboardType="email-address" containerClassName="border-b border-gray-300 pb-1" className="text-sm text-gray-900 py-2" />
                  <TextField label="Địa chỉ" value={formData.address} onChangeText={v => handleInputChange('address', v)} placeholder="Nhập địa chỉ" containerClassName="border-b border-gray-300 pb-1" className="text-sm text-gray-900 py-2" />
                  <TextField label="Khu vực" value={formData.region} onChangeText={v => handleInputChange('region', v)} placeholder="Nhập Tỉnh/TP - Quận/Huyện" containerClassName="border-b border-gray-300 pb-1" className="text-sm text-gray-900 py-2" />
                  <TextField label="Phường xã" value={formData.ward} onChangeText={v => handleInputChange('ward', v)} placeholder="Nhập Phường/Xã" containerClassName="border-b border-gray-300 pb-1" className="text-sm text-gray-900 py-2" />

                  <Block>
                    <Text type='bold12' className="text-xs text-gray-500 mb-1 font-bold">Ngày sinh</Text>
                    <TouchableOpacity onPress={() => setShowBirthDatePicker(true)} className="flex-row items-center justify-between border-b border-gray-300 py-2">
                      <Text type='bold12' className={`${formData.birthday ? 'text-sm text-gray-900' : 'text-sm text-gray-400'}`}>{formatDateForDisplay(formData.birthday)}</Text>
                      <AntDesign name="calendar" size={16} color="#6B7280" />
                    </TouchableOpacity>
                  </Block>

                  <TextField label="Ghi chú" value={formData.notes} onChangeText={v => handleInputChange('notes', v)} placeholder="Nhập ghi chú" multiline numberOfLines={3} containerClassName="border-b border-gray-300 pb-1" className="text-sm text-gray-900 py-2" />
                </Block>
              </Block>
            </ScrollView>

            <Block className="flex-row justify-end gap-x-3 border-t border-gray-200 p-4">
              <TouchableOpacity onPress={handleInternalClose} className="py-2 px-4 rounded border border-gray-400 bg-white">
                <Text type="semiBold14" className="text-gray-700">Bỏ qua</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSave} className="py-2 px-4 rounded bg-blue-600">
                <Text type="semiBold14" className="text-white">Lưu (F9)</Text>
              </TouchableOpacity>
            </Block>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>

      {showBirthDatePicker && (
        <DateTimePicker
          testID="birthDatePicker"
          value={formData.birthday ? new Date(formData.birthday + 'T00:00:00') : new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onChangeBirthDate}
        />
      )}
    </RNModal>
  );
};
