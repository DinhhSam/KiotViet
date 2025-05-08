// src/components/AddPartnerModal.tsx
import React, { useState, useEffect } from 'react';
import { TouchableOpacity, ScrollView, StyleSheet, Platform, Keyboard } from 'react-native';
import { Ionicons, AntDesign, Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { Modal, Block, Text, Button, TextField } from '@components'; // Điều chỉnh đường dẫn nếu cần
import { colors, spacing } from '@themes'; // Điều chỉnh đường dẫn nếu cần

export interface PartnerData {
  name: string;
  phone: string;
  address: string;
  area: string;
  ward: string;
  notes: string;
}

export interface AddPartnerModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSave: (partnerData: PartnerData) => void;
  type: 'receipt' | 'payment'; // Để biết là "người nộp" hay "người nhận"
}

export const AddPartnerModal: React.FC<AddPartnerModalProps> = ({
  isVisible,
  onClose,
  onSave,
  type,
}) => {
  const modalTitle = type === 'receipt' ? 'Thêm người nộp' : 'Thêm người nhận';
  const partnerLabel = type === 'receipt' ? 'Người nộp' : 'Người nhận';
  const partnerNamePlaceholder = type === 'receipt' ? 'Nhập tên người nộp' : 'Nhập tên người nhận';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [area, setArea] = useState(''); // Khu vực
  const [ward, setWard] = useState('');   // Phường xã
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (isVisible) {
      // Reset form khi modal mở
      setName('');
      setPhone('');
      setAddress('');
      setArea('');
      setWard('');
      setNotes('');
    }
  }, [isVisible]);

  const handleSavePartner = () => {
    if (name.trim() === '') {
      alert(`${partnerLabel} không được để trống.`);
      return;
    }
    Keyboard.dismiss();
    onSave({
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      area: area.trim(),
      ward: ward.trim(),
      notes: notes.trim(),
    });
  };

  const handleClose = () => {
    Keyboard.dismiss();
    onClose();
  };

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={handleClose}
      position="top"
      containerStyle={styles.modalContainer}

    >
      <Block className="bg-white rounded-lg shadow-lg w-full max-w-md max-h-[90vh]">
        {/* Header */}
        <Block className="flex-row items-center justify-between p-4 border-b border-gray-200">
          <Text type="semiBold16" className="text-gray-800">{modalTitle}</Text>
          <TouchableOpacity onPress={handleClose}>
            <Ionicons name="close" size={24} color="#6B7280" />
          </TouchableOpacity>
        </Block>

        {/* Form Content */}
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Người nộp/nhận */}
          <Block className="mb-4">
            <Text type="regular14" className="text-gray-600 mb-1">{partnerLabel} <Text className="text-red-500">*</Text></Text>
            <TextField
              placeholder={partnerNamePlaceholder}
              value={name}
              onChangeText={setName}
              className="text-black py-2"
              containerClassName="border-b border-green-500 h-10" // Viền xanh khi focus
              autoFocus
            />
          </Block>

          {/* Điện thoại */}
          <Block className="mb-4">
            <Text type="regular14" className="text-gray-600 mb-1">Điện thoại</Text>
            <TextField
              placeholder="Nhập số điện thoại"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              className="text-black py-2"
              containerClassName="border-b border-gray-200 h-10"
            />
          </Block>

          {/* Địa chỉ */}
          <Block className="mb-4">
            <Text type="regular14" className="text-gray-600 mb-1">Địa chỉ</Text>
            <TextField
              placeholder="Nhập địa chỉ"
              value={address}
              onChangeText={setAddress}
              className="text-black py-2"
              containerClassName="border-b border-gray-200 h-10"
            />
          </Block>

          {/* Khu vực */}
          <Block className="mb-4">
            <Text type="regular14" className="text-gray-600 mb-1">Khu vực</Text>
            <TextField
              placeholder="Nhập Tỉnh/TP - Quận/Huyện"
              value={area}
              onChangeText={setArea}
              className="text-black py-2"
              containerClassName="border-b border-gray-200 h-10"
              // Bỏ leftIcon nếu không muốn icon search ở đây
              // leftIcon={<Ionicons name="search" size={20} color="#9CA3AF" style={{marginRight: spacing.xs}}/>}
            />
          </Block>

          {/* Phường xã */}
          <Block className="mb-4">
            <Text type="regular14" className="text-gray-600 mb-1">Phường xã</Text>
            <TextField
              placeholder="Nhập Phường/Xã"
              value={ward}
              onChangeText={setWard}
              className="text-black py-2"
              containerClassName="border-b border-gray-200 h-10"
              // Bỏ leftIcon nếu không muốn icon search ở đây
              // leftIcon={<Ionicons name="search" size={20} color="#9CA3AF" style={{marginRight: spacing.xs}}/>}
            />
          </Block>

          {/* Ghi chú */}
          <Block className="mb-6">
            <Text type="regular14" className="text-gray-600 mb-1">Ghi chú</Text>
            <TextField
              placeholder="Nhập ghi chú..."
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3} // Bạn có thể điều chỉnh số dòng
              containerClassName="border border-gray-300 rounded-md p-2 items-start"
              className="text-black h-20" // Chiều cao cố định cho text area
              style={{ textAlignVertical: 'top' }}
              leftIcon={<Feather name="edit-3" size={18} color={colors.black} style={{ marginTop: 8, marginRight: spacing.xs }} />}
            />
          </Block>
        </ScrollView>

        {/* Footer Buttons */}
        <Block className="flex-col items-stretch gap-2 p-4 border-t border-gray-200">
          <Button
            title="Lưu"
            onTap={handleSavePartner}
            buttonClassName="bg-green-500"
            textClassName="text-white"
          />
          <Button
            title="Bỏ qua"
            onTap={handleClose}
            buttonClassName="bg-gray-500"
            textClassName="text-white"
            
          />
        </Block>
      </Block>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.iv, 
    marginTop: 50
  },
  scrollContent: {
    padding: spacing.iv,
  },
});