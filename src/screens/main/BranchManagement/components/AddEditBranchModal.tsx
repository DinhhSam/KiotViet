import React, { useState, useEffect } from 'react';
import { TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, StyleSheet, Alert } from 'react-native';
import { AntDesign } from '@expo/vector-icons';
import { Block, Text, TextField, Modal } from '@components';
import { colors, spacing, metrics } from '@themes';

export interface BranchUser {
  userId: string;
  fullName: string;
  username: string;
  role: string;
}

export interface BranchData {
  id?: string;
  branchName: string;
  phone1: string;
  email?: string;
  address: string;
  area?: string;
  ward?: string;
  users?: BranchUser[];
}

interface AddEditBranchModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSave: (data: BranchData) => void;
  initialData?: BranchData | null;
}

export const AddEditBranchModal: React.FC<AddEditBranchModalProps> = ({
  isVisible,
  onClose,
  onSave,
  initialData,
}) => {
  // State
  const [branchName, setBranchName] = useState('');
  const [phone1, setPhone1] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [area, setArea] = useState('');
  const [ward, setWard] = useState('');

  // useEffect
  useEffect(() => {
    if (initialData) {
      setBranchName(initialData.branchName || '');
      setPhone1(initialData.phone1 || '');
      setEmail(initialData.email || '');
      setAddress(initialData.address || '');
      setArea(initialData.area || '');
      setWard(initialData.ward || '');
    } else {
      setBranchName('');
      setPhone1('');
      setEmail('');
      setAddress('');
      setArea('');
      setWard('');
    }
  }, [initialData, isVisible]);

  // Validate form
  const validateForm = (): boolean => {
    if (!branchName.trim()) {
      Alert.alert('Lỗi', 'Tên chi nhánh là bắt buộc');
      return false;
    }
    if (!phone1.trim()) {
      Alert.alert('Lỗi', 'Số điện thoại là bắt buộc');
      return false;
    }
    if (!address.trim()) {
      Alert.alert('Lỗi', 'Địa chỉ là bắt buộc');
      return false;
    }
    return true;
  };

  // handleSavePress
  const handleSavePress = () => {
    if (!validateForm()) return;

    const dataToSave: BranchData = {
      id: initialData?.id, // Để Firestore tự sinh ID nếu tạo mới
      branchName: branchName.trim(),
      phone1: phone1.trim(),
      email: email.trim() || '',
      address: address.trim(),
      area: area.trim() || '',
      ward: ward.trim() || '',
    };
    console.log('Data to save:', JSON.stringify(dataToSave, null, 2));
    onSave(dataToSave);
    onClose();
  };

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      position="center"
      containerStyle={styles.modalContainer}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardAvoidingView}
      >
        <Block className="bg-white rounded-lg overflow-hidden shadow-lg" style={styles.contentBlock}>
          {/* Header Modal */}
          <Block className="flex-row justify-between items-center p-4 border-b border-gray-200 bg-gray-50">
            <Text type="semiBold16" className="text-gray-800">
              {initialData ? 'Sửa Chi nhánh' : 'Thêm Chi nhánh'}
            </Text>
            <TouchableOpacity onPress={onClose} className="p-1">
              <AntDesign name="close" size={spacing.xx} color={colors.black} />
            </TouchableOpacity>
          </Block>

          {/* Nội dung form - cho phép cuộn */}
          <ScrollView
            contentContainerStyle={{ padding: spacing.xvi }}
            keyboardShouldPersistTaps="handled"
          >
            <Block className="mb-4">
              <Text type="medium14" className="mb-1 text-gray-600">
                Tên chi nhánh <Text type="bold12" className="text-red-500">*</Text>
              </Text>
              <TextField
                value={branchName}
                onChangeText={setBranchName}
                placeholder="Nhập tên chi nhánh"
                containerClassName="border border-gray-300 rounded-md h-10"
                className="text-sm"
              />
            </Block>

            {/* Điện thoại */}
            <Block className="mb-4">
              <Text type="medium14" className="mb-1 text-gray-600">
                Số điện thoại <Text type="bold12" className="text-red-500">*</Text>
              </Text>
              <TextField
                value={phone1}
                onChangeText={setPhone1}
                placeholder="Nhập số điện thoại"
                keyboardType="phone-pad"
                containerClassName="border border-gray-300 rounded-md h-10"
                className="text-sm"
              />
            </Block>

            {/* Email */}
            <Block className="mb-4">
              <Block className="flex-row items-center mb-1">
                <Text type="medium14" className="text-gray-600 mr-1">Email</Text>
                <TouchableOpacity onPress={() => alert('Thông tin về Email')}>
                  <AntDesign name="infocirlceo" size={spacing.xvi} color={colors.black} />
                </TouchableOpacity>
              </Block>
              <TextField
                value={email}
                onChangeText={setEmail}
                placeholder="Nhập email (không bắt buộc)"
                keyboardType="email-address"
                containerClassName="border border-gray-300 rounded-md h-10"
                className="text-sm"
              />
            </Block>

            {/* Đường phân cách */}
            <Block className="border-t border-gray-200 my-4" />

            {/* Địa chỉ */}
            <Block className="mb-4">
              <Block className="flex-row items-center mb-1">
                <Text type="medium14" className="text-gray-600 mr-1">Địa chỉ</Text>
                <TouchableOpacity onPress={() => alert('Thông tin về Địa chỉ')}>
                  <AntDesign name="infocirlceo" size={spacing.xvi} color={colors.black} />
                </TouchableOpacity>
              </Block>
              <TextField
                value={address}
                onChangeText={setAddress}
                placeholder="Nhập địa chỉ chi nhánh"
                containerClassName="border border-gray-300 rounded-md h-10"
                className="text-sm"
              />
            </Block>

            {/* Khu vực */}
            <Block className="mb-4">
              <Text type="medium14" className="mb-1 text-gray-600">Khu vực</Text>
              <TextField
                value={area}
                onChangeText={setArea}
                placeholder="Chọn Tỉnh/TP - Quận/Huyện"
                containerClassName="border border-gray-300 rounded-md h-10"
                className="text-sm"
                leftIcon={<AntDesign name="search1" size={spacing.xvi} color={colors.black} />}
              />
            </Block>

            {/* Phường xã */}
            <Block className="mb-4">
              <Text type="medium14" className="mb-1 text-gray-600">Phường xã</Text>
              <TextField
                value={ward}
                onChangeText={setWard}
                placeholder="Chọn Phường/Xã"
                containerClassName="border border-gray-300 rounded-md h-10"
                className="text-sm"
                leftIcon={<AntDesign name="search1" size={spacing.xvi} color={colors.black} />}
              />
            </Block>
          </ScrollView>

          <Block className="p-4 border-t border-gray-200 gap-y-3 bg-gray-50">
            {/* Nút Lưu */}
            <TouchableOpacity
              onPress={handleSavePress}
              style={styles.saveButton}
            >
              <Text type="medium14" className="text-white">
                Lưu (F9)
              </Text>
            </TouchableOpacity>

            {/* Nút Bỏ qua */}
            <TouchableOpacity
              onPress={onClose}
              style={styles.cancelButton}
            >
              <Text type="medium14" className="text-white">
                Bỏ qua
              </Text>
            </TouchableOpacity>
          </Block>
        </Block>
      </KeyboardAvoidingView>
    </Modal>
  );
};

// --- STYLESHEET ---
const styles = StyleSheet.create({
  keyboardAvoidingView: {
    maxHeight: '85%',
  },
  contentBlock: {
    width: metrics.WIDTH * 0.9,
  },
  modalContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xvi,
    paddingVertical: 30,
  },
  saveButton: {
    backgroundColor: colors.green[500],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    paddingVertical: 8,
  },
  cancelButton: {
    backgroundColor: colors.gray[500],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    paddingVertical: 8,
  },
});