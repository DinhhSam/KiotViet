// Ví dụ: src/modals/AddAllowanceTypeModal.tsx
import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert, // Thêm Alert để hiển thị thông tin từ icon (i)
} from 'react-native';
import { Block, Text, TextField } from '@components'; // Không dùng Button nữa
import { colors, spacing } from '@themes';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

// Import kiểu dữ liệu và các type code
import { AllowanceTypeData, AllowanceTypeCode, BenefitFormatCode } from '@screens/main/EmployeeManagement/types/EmployeeTypes'; 
interface AddAllowanceTypeModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSave: (data: AllowanceTypeData) => void;
  initialData?: AllowanceTypeData | null;
}

// --- GIÁ TRỊ MẶC ĐỊNH CHO STATE ---
const DEFAULT_STATE: Omit<AllowanceTypeData, 'id'> = {
  name: '',
  allowanceType: 'monthly_fixed', // Mặc định chọn hàng tháng cố định
  amount: '0', // Mặc định số tiền là 0
  benefitFormat: 'vnd', // Mặc định là VND
};

export const AddAllowanceTypeModal: React.FC<AddAllowanceTypeModalProps> = ({
  isVisible,
  onClose,
  onSave,
  initialData,
}) => {
  // --- STATE ---
  const [name, setName] = useState(DEFAULT_STATE.name);
  const [allowanceType, setAllowanceType] = useState<AllowanceTypeCode>(DEFAULT_STATE.allowanceType);
  const [amount, setAmount] = useState(DEFAULT_STATE.amount);
  const [benefitFormat, setBenefitFormat] = useState<BenefitFormatCode>(DEFAULT_STATE.benefitFormat);
  const [nameError, setNameError] = useState<string | null>(null);
  const [amountError, setAmountError] = useState<string | null>(null);

  const isEditing = !!initialData?.id;
  const modalTitle = isEditing ? 'Chỉnh sửa loại phụ cấp' : 'Thêm mới loại phụ cấp';

  // --- Reset state khi mở modal ---
  useEffect(() => {
    if (isVisible) {
      const dataToLoad = initialData ?? DEFAULT_STATE;
      setName(dataToLoad.name);
      setAllowanceType(dataToLoad.allowanceType);
      setAmount(dataToLoad.amount ?? '0'); // Đảm bảo amount là string
      setBenefitFormat(dataToLoad.benefitFormat);
      setNameError(null);
      setAmountError(null);
    }
  }, [isVisible, initialData]);

  // --- Xử lý lưu ---
  const handleSave = () => {
     setNameError(null);
     setAmountError(null);
     let isValid = true;

     if (!name.trim()) {
       setNameError('Tên phụ cấp không được để trống.');
       isValid = false;
     }
     // Kiểm tra amount có phải là số hợp lệ không
     const parsedAmount = parseFloat(amount.replace(/,/g, '')); // Loại bỏ dấu phẩy nếu có
     if (isNaN(parsedAmount) || parsedAmount < 0) {
       setAmountError('Số tiền không hợp lệ.');
       isValid = false;
     }

     if (!isValid) return;

    const saveData: AllowanceTypeData = {
      id: initialData?.id,
      name: name.trim(),
      allowanceType: allowanceType,
      amount: amount, // Lưu dạng string
      benefitFormat: benefitFormat,
    };
    onSave(saveData);
  };

  // --- Hàm hiển thị thông tin khi nhấn icon (i) ---
  const showInfo = (type: AllowanceTypeCode) => {
    let message = '';
    switch (type) {
        case 'daily_fixed': message = 'Phụ cấp được tính cố định cho mỗi ngày làm việc thực tế.'; break;
        case 'monthly_fixed': message = 'Phụ cấp được trả cố định hàng tháng, không phụ thuộc vào số ngày làm việc.'; break;
        case 'monthly_workday': message = 'Phụ cấp hàng tháng được tính dựa trên số ngày công chuẩn của tháng đó.'; break;
        default: message = 'Thông tin chi tiết về loại phụ cấp này.';
    }
    Alert.alert("Thông tin", message);
  };


  // --- Component Radio Button nội bộ (có thêm icon info) ---
  const RadioButton = ({ label, value, selectedValue, onSelect, infoValue, disabled = false }: any) => (
    <TouchableOpacity
      className="flex-row items-center mr-4"
      onPress={() => !disabled && onSelect(value)}
      activeOpacity={0.7}
      disabled={disabled}
    >
      {/* Radio Icon */}
      <MaterialCommunityIcons
        name={value === selectedValue ? 'radiobox-marked' : 'radiobox-blank'}
        size={22}
        color={disabled ? colors.gray[400] : (value === selectedValue ? colors.blue[500] : colors.gray[600])}
        style={styles.radioIcon}
      />
      {/* Label */}
      <Text className={`text-sm mr-1 ${disabled ? 'text-gray-400' : 'text-gray-700'}`}>{label}</Text>
      {/* Info Icon (nếu có infoValue) */}
      {infoValue && (
          <TouchableOpacity onPress={() => showInfo(infoValue)} hitSlop={styles.infoIconHitSlop}>
              <MaterialCommunityIcons name="information-outline" size={16} color={colors.gray[500]} />
          </TouchableOpacity>
      )}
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
          {/* --- Điều chỉnh max-w để khớp chiều rộng ảnh --- */}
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
                {/* Tên phụ cấp */}
                <Block className="mb-5">
                  <Text type="medium14" className="mb-1 text-gray-600">Tên phụ cấp</Text>
                   <TextField
                      value={name}
                      onChangeText={setName}
                      placeholder="Nhập tên phụ cấp"
                      autoFocus={!isEditing}
                      // Style gạch chân xanh dương/đỏ
                      containerClassName={`border-b ${nameError ? 'border-red-500' : 'border-blue-500'} px-0 h-9 justify-center`}
                      className="bg-transparent px-0 text-sm text-gray-800"
                  />
                  {nameError && <Text className="text-xs text-red-500 mt-1">{nameError}</Text>}
                </Block>

                {/* Loại phụ cấp */}
                <Block className="mb-5">
                  <Text type="medium14" className="mb-2 text-gray-600">Loại phụ cấp</Text>
                   <Block className="mb-2">
                      <RadioButton label="Phụ cấp cố định theo ngày" value="daily_fixed" selectedValue={allowanceType} onSelect={setAllowanceType} infoValue="daily_fixed"/>
                   </Block>
                   <Block className="mb-2">
                      <RadioButton label="Phụ cấp hàng tháng cố định" value="monthly_fixed" selectedValue={allowanceType} onSelect={setAllowanceType} infoValue="monthly_fixed"/>
                   </Block>
                   <Block>
                      <RadioButton label="Phụ cấp hàng tháng tính trên số ngày công chuẩn" value="monthly_workday" selectedValue={allowanceType} onSelect={setAllowanceType} infoValue="monthly_workday"/>
                   </Block>
                </Block>

                {/* Phụ cấp thụ hưởng & Hình thức */}
                <Block className="flex-row gap-x-6 items-start">
                    {/* Cột Phụ cấp thụ hưởng */}
                    <Block className="flex-1">
                        <Text type="medium14" className="mb-1 text-gray-600">Phụ cấp thụ hưởng</Text>
                        <TextField
                            value={amount}
                            onChangeText={setAmount}
                            placeholder="0"
                            keyboardType="numeric"
                            // Style gạch chân xám/đỏ
                            containerClassName={`border-b ${amountError ? 'border-red-500' : 'border-gray-400'} px-0 h-9 justify-center`}
                            className="bg-transparent px-0 text-sm text-gray-800"
                        />
                        {amountError && <Text className="text-xs text-red-500 mt-1">{amountError}</Text>}
                    </Block>
                    {/* Cột Hình thức thụ hưởng */}
                    <Block className="flex-1 pt-1"> 
                         <Text type="medium14" className="mb-2 text-gray-600">Hình thức thụ hưởng</Text>
                         <Block className="flex-row items-center"> 
                             <RadioButton label="VND" value="vnd" selectedValue={benefitFormat} onSelect={setBenefitFormat} />
                             <RadioButton label="% Lương chính" value="percent_salary" selectedValue={benefitFormat} onSelect={setBenefitFormat} />
                         </Block>
                    </Block>
                </Block>
             </ScrollView>

            {/* --- Footer với TouchableOpacity --- */}
            <Block className="flex-row justify-end p-4 border-t border-gray-100 bg-gray-50">
               <TouchableOpacity
                 style={[styles.buttonBase, styles.footerCancelButton]} // Style nút Bỏ qua
                 onPress={onClose}
                 activeOpacity={0.8}
               >
                 <Text style={[styles.buttonTextBase, styles.footerCancelButtonText]}>Bỏ qua</Text>
               </TouchableOpacity>

               <TouchableOpacity
                 style={[styles.buttonBase, styles.footerSaveButton]} // Style nút Lưu
                 onPress={handleSave}
                 activeOpacity={0.8}
               >
                 <Text style={[styles.buttonTextBase, styles.footerSaveButtonText]}>Lưu</Text>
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
  scrollView: { maxHeight: '75%', flexGrow: 0 }, // Tăng chiều cao tối đa một chút
  scrollContent: { paddingHorizontal: spacing.iv, paddingTop: spacing.iv, paddingBottom: spacing.iv }, // Tăng padding dưới
  radioIcon: { marginRight: spacing.iv }, // Giảm khoảng cách icon radio
  infoIconHitSlop: { top: 5, bottom: 5, left: 5, right: 5 }, // Vùng bấm icon (i)
  closeHitSlop: { top: 15, bottom: 15, left: 15, right: 15 },

  // --- Styles cho các nút Footer ---
  buttonBase: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Platform.OS === 'ios' ? 10 : 9, // Điều chỉnh padding
    paddingHorizontal: 24, // Tăng padding ngang
    borderRadius: 6,
    minWidth: 90, // Giảm chiều rộng tối thiểu
    marginLeft: spacing.iv,
  },
  footerSaveButton: { // Nút Lưu màu xanh dương
    backgroundColor: colors.blue[500], // Hoặc màu xanh dương bạn dùng
  },
  footerCancelButton: { // Nút Bỏ qua viền xám
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.gray[300],
  },
  buttonTextBase: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  footerSaveButtonText: { // Chữ nút Lưu màu trắng
    color: colors.white,
  },
  footerCancelButtonText: { // Chữ nút Bỏ qua màu xám
   color: colors.gray[700],
  },
});