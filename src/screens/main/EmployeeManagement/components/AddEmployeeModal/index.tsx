import React, { useState } from 'react';
import { TouchableOpacity, StyleSheet, Platform, KeyboardAvoidingView, TouchableWithoutFeedback, Keyboard } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import * as ImagePicker from 'expo-image-picker';
import { Modal, Block, Text, Button } from '@components';
import { colors } from '@themes';
import { EmployeeFormData } from '../../types/EmployeeTypes';
import { EmployeeInfoTab } from './EmployeeinfoTab';
import { EmployeeSalaryTab } from './EmployeeSalaryTab';

interface AddEmployeeModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSave: (employeeData: EmployeeFormData) => void;
}

export const AddEmployeeModal: React.FC<AddEmployeeModalProps> = ({
  isVisible,
  onClose,
  onSave,
}) => {
  const [activeTab, setActiveTab] = useState<'info' | 'salary'>('info');
  const [formData, setFormData] = useState<EmployeeFormData>({
    employeeCode: '', // Thêm nếu chưa có
    phoneNumber: '',
    fullName: '',
    payingBranch: 'THANH TRUNG', // Hoặc '' nếu muốn trống ban đầu
    startDate: '',
    department: '', // Dùng chuỗi rỗng thay vì null cho TextField
    position: '',   // Dùng chuỗi rỗng thay vì null cho TextField
    loginAccount: '', // Dùng chuỗi rỗng thay vì null cho TextField
    note: '',
    idCard: '',
    birthday: '',
    gender: null, // Giữ null hoặc dùng giá trị mặc định như 'Nam', 'Nữ'
    address: '', // Thêm nếu chưa có (dựa trên TextField trong code UI)
    email: '', // Thêm nếu chưa có (dựa trên TextField trong code UI)
    facebook: '', // Thêm nếu chưa có (dựa trên TextField trong code UI)

    // --- Bổ sung các trường còn thiếu ---
    area: '',      // Thêm trường Khu vực
    ward: '',      // Thêm trường Phường xã
  });
  const [showMoreInfo, setShowMoreInfo] = useState(false);
  const [avatarUri, setAvatarUri] = useState<string | null>(null);

  const handleInputChange = (field: keyof EmployeeFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleChoosePhoto = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      alert('Bạn cần cấp quyền truy cập thư viện ảnh!');
      return;
    }

    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!pickerResult.canceled && pickerResult.assets && pickerResult.assets.length > 0) {
      setAvatarUri(pickerResult.assets[0].uri);
    }
  };

  const handleSavePress = () => {
    if (!formData.fullName.trim()) {
      alert('Vui lòng nhập Tên nhân viên.');
      return;
    }
    if (!formData.phoneNumber.trim()) {
      alert('Vui lòng nhập Số điện thoại.');
      return;
    }

    const finalData: EmployeeFormData = {
      ...formData,
      avatarUri: avatarUri,
    };
    onSave(finalData);
  };

  const handleRemoveWorkingBranch = (branchToRemove: string) => {
    handleInputChange(
      'workingBranches',
      formData.workingBranches?.filter((branch) => branch !== branchToRemove)
    );
  };

  const onOpenSalaryTypePicker = () => {
    console.log("Mở picker chọn loại lương");

  };

  const onOpenSalaryTemplatePicker = () => {
    console.log("Mở picker chọn mẫu lương");
  };

  // thiết lập lương
  const handleAddBonusTier = () => {
    setFormData((prev) => ({
      ...prev,
      bonusTiers: [
        ...(prev.bonusTiers || []),
        { id: Date.now().toString(), type: '', revenueThreshold: '', bonusRate: '' },
      ],
    }));
  };

  const handleRemoveBonusTier = (idToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      bonusTiers: (prev.bonusTiers || []).filter((tier) => tier.id !== idToRemove),
    }));
  };

  const handleBonusTierChange = (
    index: number,
    field: keyof import('../../types/EmployeeTypes').BonusTier, 
    value: string
  ) => {
    setFormData((prev) => {
      const newTiers = [...(prev.bonusTiers || [])];
      if (newTiers[index]) {
        (newTiers[index] as any)[field] = value;
      }
      return { ...prev, bonusTiers: newTiers };
    });
  };

  // Hàm mock cho việc mở picker (thay thế bằng logic thực tế)
  const onOpenBonusTypePicker = () => console.log("Open Bonus Type Picker");
  const onOpenBonusCalcMethodPicker = () => console.log("Open Bonus Calc Method Picker");

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      position="top"
      containerStyle={styles.modalContainerStyle}
    >
      <Block className="flex flex-col overflow-hidden rounded-lg bg-white shadow-lg" style={styles.modalContent}>
        {/* Header */}
        <Block className="flex-row items-center justify-between border-b border-gray-200 p-4">
          <Text type="semiBold16" className="text-lg text-gray-800">
            Thêm mới nhân viên
          </Text>
          <TouchableOpacity onPress={onClose}>
            <AntDesign name="close" size={20} color="#6B7280" />
          </TouchableOpacity>
        </Block>

        {/* Thanh Tabs */}
        <Block className="flex-row border-b border-gray-200">
          <TouchableOpacity
            onPress={() => setActiveTab('info')}
            style={[
              styles.tabButton,
              activeTab === 'info' && styles.activeTabIndicator,
            ]}>
            <Text
              type={activeTab === 'info' ? 'semiBold14' : 'medium14'}
              style={[
                styles.tabText,
                activeTab === 'info' && { color: colors.blue[500] },
              ]}>
              Thông tin
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveTab('salary')}
            style={[
              styles.tabButton,
              activeTab === 'salary' && styles.activeTabIndicator,
            ]}>
            <Text
              type={activeTab === 'salary' ? 'semiBold14' : 'medium14'}
              style={[
                styles.tabText,
                activeTab === 'salary' && { color: colors.blue[500] },
              ]}>
              Thiết lập lương
            </Text>
          </TouchableOpacity>
        </Block>

        {/* Nội dung Tab */}
        <Block className="flex-1">
          {activeTab === 'info' ? (
            <EmployeeInfoTab
              formData={formData}
              handleInputChange={handleInputChange}
              avatarUri={avatarUri}
              handleChoosePhoto={handleChoosePhoto}
            />
          ) : (
            <EmployeeSalaryTab
              formData={formData}
              handleInputChange={handleInputChange}
              onOpenSalaryTypePicker={onOpenSalaryTypePicker}
              onOpenSalaryTemplatePicker={onOpenSalaryTemplatePicker} 
              onOpenBonusTypePicker={onOpenBonusTypePicker}
              onOpenBonusCalcMethodPicker={onOpenBonusCalcMethodPicker}
              onAddBonusTier={handleAddBonusTier}
              onRemoveBonusTier={handleRemoveBonusTier}
              onBonusTierChange={handleBonusTierChange}
              />
          )}
        </Block>

        {/* Footer */}
        <Block className="justify-end gap-3 border-t border-gray-200 p-4">
          <Button
            mode="outlined"
            title="Bỏ qua"
            onTap={onClose}
            buttonClassName="px-5 border-gray-400 h-10"
            textClassName="text-sm text-gray-700"
          />
          <Button
            mode="contained"
            title="Lưu"
            onTap={handleSavePress}
            buttonClassName="px-5 bg-blue-600 h-10"
            textClassName="text-sm"
          />
        </Block>
      </Block>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainerStyle: {
    marginTop: 35,
    alignItems: 'center',
  },
  modalContent: {
    width: '95%',
    maxHeight: '90%',
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTabIndicator: {
    borderBottomWidth: 2,
    borderBottomColor: colors.blue[500],
  },
  tabText: {
    color: '#6B7280',
    fontSize: 14,
  },
});
export default AddEmployeeModal;