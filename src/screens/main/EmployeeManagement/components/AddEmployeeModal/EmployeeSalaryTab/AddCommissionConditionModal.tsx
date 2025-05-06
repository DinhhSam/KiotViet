// Ví dụ: src/modals/AddCommissionConditionModal.tsx
import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  TouchableOpacity, // <<< Đã có sẵn
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
// --- BỎ IMPORT Button ---
import { Block, Text, TextField } from '@components';
import { colors, spacing } from '@themes';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { CommissionConditionData } from '@screens/main/EmployeeManagement/types/EmployeeTypes';

interface AddCommissionConditionModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSave: (data: CommissionConditionData) => void;
  initialData?: CommissionConditionData | null;
}

const DEFAULT_STATE: Omit<CommissionConditionData, 'id'> = {
  name: '',
  scope: 'all',
  branchName: '',
  status: 'active',
};

export const AddCommissionConditionModal: React.FC<AddCommissionConditionModalProps> = ({
  isVisible,
  onClose,
  onSave,
  initialData,
}) => {
  const [name, setName] = useState(DEFAULT_STATE.name);
  const [scope, setScope] = useState<'all' | 'branch'>(DEFAULT_STATE.scope);
  const [branchName, setBranchName] = useState(DEFAULT_STATE.branchName);
  const [status, setStatus] = useState<'active' | 'inactive'>(DEFAULT_STATE.status);
  const [nameError, setNameError] = useState<string | null>(null);

  const isEditing = !!initialData?.id;
  const modalTitle = isEditing ? 'Chỉnh sửa điều kiện hoa hồng' : 'Thêm mới điều kiện hoa hồng';

  useEffect(() => {
    if (isVisible) {
      const dataToLoad = initialData ?? DEFAULT_STATE;
      setName(dataToLoad.name);
      setScope(dataToLoad.scope);
      setBranchName(dataToLoad.branchName ?? '');
      setStatus(dataToLoad.status);
      setNameError(null);
    }
  }, [isVisible, initialData]);

  const handleSave = () => {
     setNameError(null);
     if (!name.trim()) {
       setNameError('Tên điều kiện không được để trống.');
       return;
     }
     if (scope === 'branch' && !branchName?.trim()) {
        alert('Vui lòng chọn/nhập chi nhánh áp dụng.');
        return;
     }

    const saveData: CommissionConditionData = {
      id: initialData?.id,
      name: name.trim(),
      scope: scope,
      branchName: scope === 'branch' ? branchName?.trim() : undefined,
      status: status,
    };
    onSave(saveData);
  };

  const RadioButton = ({ label, value, selectedValue, onSelect, disabled = false }: any) => (
    <TouchableOpacity
      className="flex-row items-center mr-4"
      onPress={() => !disabled && onSelect(value)}
      activeOpacity={0.7}
      disabled={disabled}
    >
      <MaterialCommunityIcons
        name={value === selectedValue ? 'radiobox-marked' : 'radiobox-blank'}
        size={22}
        color={disabled ? colors.gray[400] : (value === selectedValue ? colors.blue[500] : colors.gray[600])}
        style={styles.radioIcon}
      />
      <Text className={`text-sm ${disabled ? 'text-gray-400' : 'text-gray-700'}`}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={isVisible}
      onRequestClose={onClose}
    >
      <View style={styles.backdrop} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
      >
        <View style={styles.centeredView}>
          <Block className="m-4 bg-white rounded-lg shadow-xl w-[90%] max-w-lg overflow-hidden">
            {/* Header */}
            <Block className="flex-row items-center justify-between p-4 border-b border-gray-200">
              <Text type="semiBold16" className="text-gray-800">{modalTitle}</Text>
              <TouchableOpacity onPress={onClose} hitSlop={styles.closeHitSlop}>
                <AntDesign name="close" size={20} color={colors.gray[500]} />
              </TouchableOpacity>
            </Block>

            {/* Body */}
            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
            >
                {/* Tên */}
                <Block className="mb-5">
                  <Text type="medium14" className="mb-1 text-gray-600">Tên</Text>
                   <TextField
                      value={name}
                      onChangeText={setName}
                      placeholder=""
                      autoFocus={!isEditing}
                      containerClassName={`border-b ${nameError ? 'border-red-500' : 'border-blue-500'} px-0 h-9 justify-center`}
                      className="bg-transparent px-0 text-sm text-gray-800"
                  />
                  {nameError && <Text className="text-xs text-red-500 mt-1">{nameError}</Text>}
                </Block>

                {/* Phạm vi áp dụng */}
                <Block className="mb-5">
                  <Text type="medium14" className="mb-2 text-gray-600">Phạm vi áp dụng</Text>
                  <Block className="mb-2">
                      <RadioButton label="Toàn hệ thống" value="all" selectedValue={scope} onSelect={setScope} />
                  </Block>
                  <Block className="flex-row items-center">
                     <Block>
                        <RadioButton label="Chi nhánh" value="branch" selectedValue={scope} onSelect={setScope} />
                     </Block>
                     {scope === 'branch' && (
                         <Block className="flex-1 ml-1">
                             <TextField
                                 value={branchName}
                                 onChangeText={setBranchName}
                                 placeholder="Chọn chi nhánh áp dụng"
                                 containerClassName="h-9 border border-gray-300 rounded"
                                 className="px-2 text-xs"
                             />
                         </Block>
                     )}
                  </Block>
                </Block>

                {/* Trạng thái */}
                <Block className="mb-4">
                  <Text type="medium14" className="mb-2 text-gray-600">Trạng thái</Text>
                   <Block className="mb-2">
                      <RadioButton label="Áp dụng" value="active" selectedValue={status} onSelect={setStatus} />
                   </Block>
                   <Block>
                      <RadioButton label="Ngừng áp dụng" value="inactive" selectedValue={status} onSelect={setStatus} />
                   </Block>
                </Block>
             </ScrollView>

            {/* --- Footer với TouchableOpacity --- */}
            <Block className="flex-row justify-end p-4 border-t border-gray-100 bg-gray-50">
               <TouchableOpacity
                 style={[styles.buttonBase, styles.cancelButton]} // <<< Style cho nút Bỏ qua
                 onPress={onClose}
                 activeOpacity={0.8}
               >
                 {/* --- Icon và Text cho nút Bỏ qua --- */}
                 <AntDesign name="close" size={16} color={colors.white} style={styles.buttonIcon} />
                 <Text style={[styles.buttonTextBase, styles.buttonTextCancel]}>Bỏ qua</Text>
               </TouchableOpacity>

               <TouchableOpacity
                 style={[styles.buttonBase, styles.saveButton]} // <<< Style cho nút Lưu
                 onPress={handleSave}
                 activeOpacity={0.8}
               >
                  {/* --- Icon và Text cho nút Lưu --- */}
                 <AntDesign name="save" size={16} color={colors.white} style={styles.buttonIcon} />
                 <Text style={[styles.buttonTextBase, styles.buttonTextSave]}>Lưu</Text>
               </TouchableOpacity>
            </Block>
            {/* --- Kết thúc Footer --- */}

          </Block>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  keyboardAvoidingView: { flex: 1 },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0, 0, 0, 0.4)' },
  centeredView: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollView: { maxHeight: '70%', flexGrow: 0 },
  scrollContent: { paddingHorizontal: spacing.ix, paddingTop: spacing.iv, paddingBottom: spacing.iv },
  radioIcon: { marginRight: spacing.vi + 2 },
  closeHitSlop: { top: 15, bottom: 15, left: 15, right: 15 },

  // --- Styles cho các nút TouchableOpacity ---
  buttonBase: { // Style chung cho cả 2 nút
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Platform.OS === 'ios' ? 10 : 8, // Điều chỉnh padding cho cân đối
    paddingHorizontal: 18,
    borderRadius: 6,
    minWidth: 100, // Chiều rộng tối thiểu
    marginLeft: spacing.vi, // Khoảng cách giữa 2 nút
  },
  saveButton: { // Style riêng cho nút Lưu
    backgroundColor: '#10B981', // Màu xanh lá cây (Tailwind green-500)
  },
  cancelButton: { // Style riêng cho nút Bỏ qua
    backgroundColor: '#6B7280', // Màu xám (Tailwind gray-500)
  },
  buttonTextBase: { // Style chữ chung
    color: colors.white,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  buttonTextSave: { // Style chữ riêng nếu cần
    // Hiện tại giống base
  },
  buttonTextCancel: { // Style chữ riêng nếu cần
   // Hiện tại giống base
  },
  buttonIcon: { // Style cho icon trong nút
    marginRight: spacing.xs, // Khoảng cách giữa icon và text
  },
});