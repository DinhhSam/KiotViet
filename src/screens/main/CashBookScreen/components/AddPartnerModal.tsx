import React, { useState, useEffect } from 'react';
import { TouchableOpacity, ScrollView, StyleSheet, Keyboard } from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { Modal, Block, Text, TextField } from '@components';
import { colors, spacing } from '@themes';
import TransactionService from '../../../../firebase/service/transactionService';
import { PersonSendOrReceive } from '../../../../firebase/types/transaction';

export interface AddPartnerModalProps {
  isVisible: boolean;
  onClose: () => void;
  type: 'receipt' | 'payment';
  branchId: string;
  createdBy: string;
  onPartnerAdded?: (person: PersonSendOrReceive) => void;
}

export const AddPartnerModal: React.FC<AddPartnerModalProps> = ({
  isVisible,
  onClose,
  type,
  branchId,
  createdBy,
  onPartnerAdded,
}) => {
  const modalTitle = type === 'receipt' ? 'Thêm người nộp' : 'Thêm người nhận';
  const partnerLabel = type === 'receipt' ? 'Người nộp' : 'Người nhận';
  const partnerNamePlaceholder = type === 'receipt' ? 'Nhập tên người nộp' : 'Nhập tên người nhận';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [region, setRegion] = useState('');
  const [ward, setWard] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (isVisible) {
      // Reset form khi modal mở
      setName('');
      setPhone('');
      setAddress('');
      setRegion('');
      setWard('');
      setNote('');
    }
  }, [isVisible]);

  const handleSavePartner = async () => {
    // Kiểm tra các trường bắt buộc
    if (name.trim() === '') {
      alert(`Bạn đang cần nhập trường ${partnerLabel}.`);
      return;
    }
    if (phone.trim() === '') {
      alert('Bạn đang cần nhập trường Điện thoại.');
      return;
    }
    if (address.trim() === '') {
      alert('Bạn đang cần nhập trường Địa chỉ.');
      return;
    }
    if (region.trim() === '') {
      alert('Bạn đang cần nhập trường Khu vực.');
      return;
    }
    if (ward.trim() === '') {
      alert('Bạn đang cần nhập trường Phường xã.');
      return;
    }

    const personData: PersonSendOrReceive = {
      id: '', // ID sẽ được sinh tự động trong TransactionService
      name: name.trim(),
      type: type === 'receipt' ? 'PersonSend' : 'PersonReceive',
      phone: phone.trim(),
      address: address.trim(),
      region: region.trim(),
      ward: ward.trim(),
      note: note.trim() || undefined, // Ghi chú không bắt buộc
      createdAt: new Date(),
      createdBy,
    };

    try {
      // Lưu PersonSendOrReceive vào Firestore
      const result = await TransactionService.addPersonSendOrReceive(branchId, personData, createdBy);
      if (!result.success) {
        alert(`Lỗi khi lưu ${partnerLabel}: ${result.code}`);
        return;
      }

      // Tạo object PersonSendOrReceive với ID vừa sinh
      const savedPerson: PersonSendOrReceive = {
        ...personData,
        id: result.personId,
      };

      // Trả dữ liệu về component cha
      onPartnerAdded?.(savedPerson);

      // Thông báo thành công
      alert(`Đã thêm ${partnerLabel} với ID: ${result.personId}`);
      Keyboard.dismiss();
      onClose();
    } catch (error) {
      console.error('Lỗi khi lưu PersonSendOrReceive:', error);
      alert('Đã xảy ra lỗi khi lưu, vui lòng thử lại!');
    }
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
            <Text type="regular14" className="text-gray-600 mb-1">
              {partnerLabel} <Text className="text-red-500">*</Text>
            </Text>
            <TextField
              placeholder={partnerNamePlaceholder}
              value={name}
              onChangeText={setName}
              className="text-black py-2"
              containerClassName="border-b border-green-500 h-10"
              autoFocus
            />
          </Block>

          {/* Điện thoại */}
          <Block className="mb-4">
            <Text type="regular14" className="text-gray-600 mb-1">
              Điện thoại <Text className="text-red-500">*</Text>
            </Text>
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
            <Text type="regular14" className="text-gray-600 mb-1">
              Địa chỉ <Text className="text-red-500">*</Text>
            </Text>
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
            <Text type="regular14" className="text-gray-600 mb-1">
              Khu vực <Text className="text-red-500">*</Text>
            </Text>
            <TextField
              placeholder="Nhập Tỉnh/TP - Quận/Huyện"
              value={region}
              onChangeText={setRegion}
              className="text-black py-2"
              containerClassName="border-b border-gray-200 h-10"
            />
          </Block>

          {/* Phường xã */}
          <Block className="mb-4">
            <Text type="regular14" className="text-gray-600 mb-1">
              Phường xã <Text className="text-red-500">*</Text>
            </Text>
            <TextField
              placeholder="Nhập Phường/Xã"
              value={ward}
              onChangeText={setWard}
              className="text-black py-2"
              containerClassName="border-b border-gray-200 h-10"
            />
          </Block>

          {/* Ghi chú */}
          <Block className="mb-6">
            <Text type="regular14" className="text-gray-600 mb-1">Ghi chú</Text>
            <TextField
              placeholder="Nhập ghi chú..."
              value={note}
              onChangeText={setNote}
              multiline
              numberOfLines={3}
              containerClassName="border border-gray-300 rounded-md p-2 items-start"
              className="text-black h-20"
              style={{ textAlignVertical: 'top' }}
              leftIcon={
                <Feather
                  name="edit-3"
                  size={18}
                  color={colors.black}
                  style={{ marginTop: 8, marginRight: spacing.xs }}
                />
              }
            />
          </Block>
        </ScrollView>

        {/* Footer Buttons */}
        <Block className="flex-col items-stretch gap-2 p-4 border-t border-gray-200">
          <TouchableOpacity
            onPress={handleSavePartner}
            style={styles.button}
            activeOpacity={0.7}
          >
            <Text type="regular16" className="text-white text-center">
              Lưu
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleClose}
            style={styles.cancelButton}
            activeOpacity={0.7}
          >
            <Text type="regular16" className="text-white text-center">
              Bỏ qua
            </Text>
          </TouchableOpacity>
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
    marginTop: 50,
  },
  scrollContent: {
    padding: spacing.iv,
  },
  button: {
    backgroundColor: colors.green[500],
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: colors.gray[500],
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
});