import React, { useState, useEffect } from 'react';
import { TouchableOpacity, ScrollView, StyleSheet, Keyboard } from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { Modal, Block, Text, TextField } from '@components';
import { colors, spacing } from '@themes';
import TransactionService from '../../../../firebase/service/transactionService';
import { PersonSendOrReceive } from '../../../../firebase/types/transaction';

const removeUndefinedFields = (obj: any): any => {
  const result: any = {};
  Object.keys(obj).forEach((key) => {
    if (obj[key] !== undefined) {
      result[key] = obj[key];
    }
  });
  return result;
};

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
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isVisible) {
      // Reset form khi modal mở
      setName('');
      setPhone('');
      setAddress('');
      setRegion('');
      setWard('');
      setNote('');
      setErrorMessage('');
    }
  }, [isVisible]);

  const handleSavePartner = async () => {
    setErrorMessage('');

    // Kiểm tra các trường bắt buộc
    if (!name.trim()) {
      setErrorMessage(`Vui lòng nhập ${partnerLabel}.`);
      return;
    }
    if (!phone.trim()) {
      setErrorMessage('Vui lòng nhập số điện thoại.');
      return;
    }
    if (!address.trim()) {
      setErrorMessage('Vui lòng nhập địa chỉ.');
      return;
    }
    if (!region.trim()) {
      setErrorMessage('Vui lòng nhập khu vực (Tỉnh/TP - Quận/Huyện).');
      return;
    }
    if (!ward.trim()) {
      setErrorMessage('Vui lòng nhập phường/xã.');
      return;
    }
    if (!branchId) {
      setErrorMessage('Thiếu thông tin chi nhánh (branchId).');
      return;
    }
    if (!createdBy) {
      setErrorMessage('Thiếu thông tin người tạo (createdBy).');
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
      note: note.trim() || null, // Thay undefined bằng null
      createdAt: new Date(),
      createdBy,
    };

    // Loại bỏ các trường undefined (đề phòng)
    const cleanedPersonData = removeUndefinedFields(personData);

    try {
      // Lưu PersonSendOrReceive vào Firestore
      const result = await TransactionService.addPersonSendOrReceive(branchId, cleanedPersonData, createdBy);
      if (!result.success) {
        setErrorMessage(`Lỗi khi lưu ${partnerLabel}: ${result.code}`);
        return;
      }

      // Tạo object PersonSendOrReceive với ID vừa sinh
      const savedPerson: PersonSendOrReceive = {
        ...cleanedPersonData,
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
      setErrorMessage(`Đã xảy ra lỗi khi lưu: ${error.message || 'Không rõ'}`);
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
          {errorMessage ? (
            <Text type="regular14" className="text-red-500 mb-4">
              {errorMessage}
            </Text>
          ) : null}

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
              Khu vực (Tỉnh/TP - Quận/Huyện) <Text className="text-red-500">*</Text>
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
              Phường/Xã <Text className="text-red-500">*</Text>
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
            <Text type="regular14" className="text-gray-600 mb-1">
              Ghi chú (Tùy chọn)
            </Text>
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