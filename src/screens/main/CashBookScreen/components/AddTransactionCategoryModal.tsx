// src/components/AddTransactionCategoryModal.tsx
import React, { useState, useEffect } from 'react';
import { TouchableOpacity, StyleSheet, Keyboard } from 'react-native';
import { Ionicons, AntDesign, MaterialCommunityIcons } from '@expo/vector-icons'; // Added MaterialCommunityIcons
import { Modal, Block, Text, CheckBox, Button, TextField } from '@components'; // Adjust import paths
import { colors, spacing } from '@themes'; // Adjust import paths

interface AddTransactionCategoryModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSave: (categoryName: string, description: string, isAccounting: boolean) => void;
  type: 'receipt' | 'payment';
}

export const AddTransactionCategoryModal: React.FC<AddTransactionCategoryModalProps> = ({
  isVisible,
  onClose,
  onSave,
  type,
}) => {
  const modalTitle = type === 'receipt' ? 'Thêm loại thu' : 'Thêm loại chi';
  const categoryLabel = type === 'receipt' ? 'Loại thu' : 'Loại chi';
  const categoryPlaceholder = type === 'receipt' ? 'Nhập tên loại thu' : 'Nhập tên loại chi';
  const descriptionLabel = 'Mô tả';
  const descriptionPlaceholder = 'Nhập mô tả (không bắt buộc)';

  const [categoryName, setCategoryName] = useState('');
  const [description, setDescription] = useState('');
  const [isAccountingChecked, setIsAccountingChecked] = useState(true);

  useEffect(() => {
    // Reset fields when modal becomes visible or type changes, but not on every render
    if (isVisible) {
      setCategoryName('');
      setDescription('');
      setIsAccountingChecked(true);
    }
  }, [isVisible, type]);


  const handleSaveCategory = () => {
    if (categoryName.trim() === '') {
      // Basic validation, you might want to show an alert or better feedback
      alert(`${categoryLabel} không được để trống.`);
      return;
    }
    Keyboard.dismiss(); // Dismiss keyboard before closing
    onSave(categoryName.trim(), description.trim(), isAccountingChecked);
    // onClose(); // onSave should handle closing if needed, or call onClose from parent
  };

  const handleClose = () => {
    Keyboard.dismiss(); // Dismiss keyboard before closing
    onClose();
  }

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={handleClose}
      position="top"
      containerStyle={styles.modalContainer}
    >
      <Block className="bg-white rounded-lg shadow-lg w-full max-w-md">
        {/* Header */}
        <Block className="flex-row items-center justify-between p-4 border-b border-gray-200">
          <Text type="semiBold16" className="text-gray-800">{modalTitle}</Text>
          <TouchableOpacity onPress={handleClose}>
            <Ionicons name="close" size={24} color="#6B7280" />
          </TouchableOpacity>
        </Block>

        {/* Form Content */}
        <Block className="p-4">
          {/* Loại thu/chi */}
          <Block className="mb-4">
            <Text type="regular14" className="text-gray-600 mb-1">{categoryLabel}</Text>
            <TextField
              placeholder={categoryPlaceholder}
              value={categoryName}
              onChangeText={setCategoryName}
              className="text-black py-2" // Added py-2 for vertical padding
              containerClassName="border-b border-green-500 h-10"
              autoFocus
            />
          </Block>

          {/* Mô tả */}
          <Block className="mb-6">
            <Text type="regular14" className="text-gray-600 mb-1">{descriptionLabel}</Text>
            <TextField
              placeholder={descriptionPlaceholder}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              containerClassName="border border-gray-300 rounded-md p-2 items-start" // items-start for multiline
              className="text-black h-20"
              style={{ textAlignVertical: 'top' }}
            />
          </Block>

          {/* Hạch toán */}
          <Block className="flex-row items-center mb-6">
            <CheckBox
              value={isAccountingChecked}
              onValueChange={setIsAccountingChecked}
              color={isAccountingChecked ? colors.primary : undefined}
            />
            <Text type="regular14" className="text-black ml-2 mr-1">
              Hạch toán vào kết quả hoạt động kinh doanh
            </Text>
            <TouchableOpacity onPress={() => console.log('Show accounting info for category')}>
              <AntDesign name="infocirlceo" size={16} color="#9CA3AF" />
            </TouchableOpacity>
          </Block>
        </Block>

        {/* Footer Buttons */}
        <Block className="flex-col items-stretch gap-2 p-4 border-t border-gray-200">
          <Button
            title="Lưu"
            onTap={handleSaveCategory}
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
<<<<<<< HEAD
    marginTop: 80
=======
    marginTop: 50
>>>>>>> main
  },
});