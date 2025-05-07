import React, { useState, useEffect } from 'react';
import { TouchableOpacity, StyleSheet, View, Alert, Linking } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import * as ImagePicker from 'expo-image-picker';
import { Modal, Block, Text, Button } from '@components';
import { colors } from '@themes';
import {
  EmployeeFormData,
  BonusTier,
  CommissionTier,
  AllowanceItem,
  DeductionItem,
} from '../../types/EmployeeTypes';
import { EmployeeInfoTab } from './EmployeeinfoTab';
import { EmployeeSalaryTab } from './EmployeeSalaryTab';
import EmployeeService from 'firebase/service/employeeService';
import { useAppSelector } from '@hooks';
import { Employee } from 'firebase/types/employee';
import { ErrorCode } from 'firebase/exceptions/errorCode';

interface AddEmployeeModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSuccess?: (employee: Employee & { id: string }) => void;
  initialData?: EmployeeFormData;
  isUploading?: boolean;
}

export const AddEmployeeModal: React.FC<AddEmployeeModalProps> = ({
  isVisible,
  onClose,
  onSuccess,
  initialData,
  isUploading,
}) => {
  const defaultFormData: EmployeeFormData = {
    avatarUri: null,
    employeeCode: '',
    phoneNumber: '',
    fullName: '',
    salaryLevel: null,
    email: '',
    facebook: '',
    address: '',
    area: null,
    ward: null,
    birthday: null,
    gender: null,
    idCard: '',
    payingBranch: 'THANH TRUNG',
    workingBranches: '',
    startDate: null,
    department: null,
    position: null,
    loginAccount: null,
    mobileDevice: '',
    note: '',
    salaryType: null,
    salaryTemplate: null,
    enableBonus: true,
    enableCommission: true,
    enableAllowances: true,
    enableDeductions: true,
    bonusType: null,
    bonusCalculationMethod: null,
    bonusTiers: [],
    commissionTiers: [],
    allowances: [],
    deductions: [],
    applyPersonalIncomeTax: false,
    bankName: null,
    bankBranch: null,
    accountHolderName: null,
    accountNumber: null,
    debt: 0,
  };

  const [activeTab, setActiveTab] = useState<'info' | 'salary'>('info');
  const [formData, setFormData] = useState<EmployeeFormData>(initialData || defaultFormData);

  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch;
  const updatedBy = user?.id || user?.name || 'admin';

  // Reset formData khi modal mở ở chế độ thêm mới
  useEffect(() => {
    if (isVisible && !initialData) {
      console.log('Resetting formData for new employee');
      setFormData(defaultFormData);
      setActiveTab('info');
    }
  }, [isVisible]);

  // Cập nhật formData khi initialData thay đổi (chế độ chỉnh sửa)
  useEffect(() => {
    if (initialData) {
      console.log('Updating formData with initialData:', initialData);
      setFormData(initialData);
      setActiveTab('info');
    }
  }, [initialData]);

  const handleInputChange = (field: keyof EmployeeFormData, value: any) => {
    console.log(`Changing ${field} to:`, value);
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleChoosePhoto = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert(
        'Quyền truy cập',
        'Bạn cần cấp quyền truy cập thư viện ảnh! Vui lòng vào cài đặt để cấp quyền.',
        [
          { text: 'Hủy', style: 'cancel' },
          { text: 'Mở cài đặt', onPress: () => Linking.openSettings() },
        ]
      );
      return;
    }
    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!pickerResult.canceled && pickerResult.assets && pickerResult.assets.length > 0) {
      const newUri = pickerResult.assets[0].uri;
      console.log('Selected image URI:', newUri);
      setFormData((prev) => ({ ...prev, avatarUri: newUri }));
    }
  };

  // Hàm xử lý upload ảnh
  const uploadAvatar = async (avatarUri: string): Promise<string> => {
    if (!avatarUri || (!avatarUri.startsWith('file://') && !avatarUri.startsWith('content://'))) {
      return avatarUri; // Không cần upload nếu là URL hoặc rỗng
    }
    try {
      console.log('Uploading avatar to Cloudinary:', avatarUri);
      const avatarUrl = await EmployeeService.uploadFileToCloudinary(avatarUri);
      if (!avatarUrl || !avatarUrl.startsWith('http')) {
        throw new Error('Invalid avatar URL returned from Cloudinary');
      }
      console.log('Avatar uploaded successfully:', avatarUrl);
      return avatarUrl;
    } catch (error) {
      console.error('Failed to upload avatar:', error);
      throw error; // Ném lỗi để xử lý ở caller
    }
  };
  const handleSavePress = async () => {
    console.log('Save button pressed, formData:', formData);
    try {
      // Validation
      if (!formData.fullName?.trim()) {
        Alert.alert('Thiếu thông tin', 'Vui lòng nhập Tên nhân viên.');
        setActiveTab('info');
        return;
      }
      if (!formData.phoneNumber?.trim()) {
        Alert.alert('Thiếu thông tin', 'Vui lòng nhập Số điện thoại.');
        setActiveTab('info');
        return;
      }
      if (!formData.workingBranches) {
        Alert.alert('Thiếu thông tin', 'Vui lòng chọn Chi nhánh làm việc.');
        setActiveTab('info');
        return;
      }
      if (!formData.payingBranch) {
        Alert.alert('Thiếu thông tin', 'Vui lòng chọn Chi nhánh trả lương.');
        setActiveTab('info');
        return;
      }
      if (!branchId) {
        Alert.alert('Lỗi', 'Không tìm thấy thông tin chi nhánh.');
        return;
      }
  
      const isNew = !initialData?.employeeCode;
  
      // Chuẩn bị dữ liệu nhân viên
      const employeeData: Employee = {
        id: formData.employeeCode || '',
        name: formData.fullName,
        phone: formData.phoneNumber,
        email: formData.email || '',
        department: formData.department || '',
        position: formData.position || '',
        address: formData.address || '',
        facebook: formData.facebook || '',
        mobileDevice: formData.mobileDevice || '',
        idCard: formData.idCard || '',
        birthday: formData.birthday || '',
        gender: formData.gender || '',
        note: formData.note || '',
        workingBranches: formData.workingBranches ? [formData.workingBranches] : [],
        salaryBranch: formData.payingBranch || '',
        startDate: formData.startDate || '',
        avatarUrl: '',
        status: true,
        branchId,
      };
  
      // Xử lý upload ảnh
      let avatarUrl = '';
      if (formData.avatarUri) {
        try {
          console.log('Uploading avatar:', formData.avatarUri);
          avatarUrl = await uploadAvatar(formData.avatarUri);
          employeeData.avatarUrl = avatarUrl;
        } catch (error: any) {
          console.error('Avatar upload failed:', error);
          employeeData.avatarUrl = '';
        }
      }
  
      // Lưu nhân viên
      console.log('Saving employeeData:', employeeData);
      let savedEmployeeId = formData.employeeCode;
  
      if (isNew) {
        // Thêm mới nhân viên
        const result = await EmployeeService.createEmployeeOnFirestore(employeeData);
        console.log('Result from createEmployeeOnFirestore:', result, typeof result);
  
        if (result && typeof result === 'object' && 'success' in result && result.success) {
          savedEmployeeId = result.employeeId;
        } else {
          let errorMessage = 'Không thể thêm nhân viên. Vui lòng kiểm tra lại dữ liệu.';
          if (result && typeof result === 'object' && 'code' in result) {
            switch (result.code) {
              case ErrorCode.MISSING_REQUIRED_FIELD:
                errorMessage = 'Thiếu các trường bắt buộc (tên, chi nhánh trả lương, chi nhánh làm việc).';
                break;
              case ErrorCode.BRANCH_NOT_EXIST:
                errorMessage = 'Chi nhánh không tồn tại.';
                break;
              case ErrorCode.ID_EXISTED:
                errorMessage = 'Mã nhân viên đã tồn tại.';
                break;
              case ErrorCode.UNKNOWN_ERROR:
                errorMessage = 'Lỗi không xác định. Vui lòng thử lại.';
                break;
            }
          }
          Alert.alert('Lỗi', errorMessage);
          return;
        }
      } else {
        // Cập nhật nhân viên
        await EmployeeService.updateEmployeeOnFirestore(
          formData.employeeCode,
          employeeData,
          updatedBy,
          branchId
        );
        console.log('updateEmployeeOnFirestore completed successfully');
        // Giả định cập nhật thành công nếu không có lỗi ném ra
      }
  
      // Tạo đối tượng nhân viên đã lưu
      const savedEmployee: Employee & { id: string } = {
        ...employeeData,
        id: savedEmployeeId,
        avatarUrl,
        createdAt: isNew ? new Date().toISOString() : employeeData.createdAt || '',
        updatedAt: new Date().toISOString(),
      };
      console.log('Employee saved successfully:', savedEmployee);
  
      // Gọi callback onSuccess và đóng modal
      onSuccess?.(savedEmployee);
      Alert.alert('Thành công', `Đã ${isNew ? 'thêm' : 'cập nhật'} nhân viên ${formData.fullName}`);
      onClose();
    } catch (error: any) {
      console.error('Error in handleSavePress:', error, error.code, error.message);
      let errorMessage = 'Không thể lưu nhân viên. Vui lòng thử lại.';
      if (error.code) {
        switch (error.code) {
          case ErrorCode.MISSING_REQUIRED_FIELD:
            errorMessage = 'Thiếu các trường bắt buộc (tên, chi nhánh trả lương, chi nhánh làm việc).';
            break;
          case ErrorCode.BRANCH_NOT_EXIST:
            errorMessage = 'Chi nhánh không tồn tại.';
            break;
          case ErrorCode.ID_EXISTED:
            errorMessage = 'Mã nhân viên đã tồn tại.';
            break;
          case ErrorCode.UNKNOWN_ERROR:
            errorMessage = 'Lỗi không xác định. Vui lòng thử lại.';
            break;
          case 'not-found':
            errorMessage = 'Nhân viên không tồn tại.';
            break;
          case 'permission-denied':
            errorMessage = 'Bạn không có quyền cập nhật nhân viên này.';
            break;
        }
      }
      Alert.alert('Lỗi', errorMessage);
    }
  };

  const handleAddBonusTier = () => {
    setFormData((prev) => {
      const newTierId = Date.now().toString() + `_bonus_${(prev.bonusTiers || []).length}`;
      const newTier: BonusTier = { id: newTierId, type: null, revenueThreshold: '', bonusRate: '' };
      return { ...prev, bonusTiers: [...(prev.bonusTiers || []), newTier] };
    });
  };

  const handleRemoveBonusTier = (idToRemove: string) => {
    setFormData((prev) => ({ ...prev, bonusTiers: (prev.bonusTiers || []).filter((tier) => tier.id !== idToRemove) }));
  };

  const handleBonusTierChange = (index: number, field: keyof BonusTier, value: string) => {
    setFormData((prev) => ({
      ...prev,
      bonusTiers: (prev.bonusTiers || []).map((tier, i) => {
        if (i === index) {
          return { ...tier, [field]: value };
        }
        return tier;
      }),
    }));
  };

  const handleAddCommissionTier = () => {
    setFormData((prev) => {
      const newTierId = Date.now().toString() + `_comm_${(prev.commissionTiers || []).length}`;
      const newTier: CommissionTier = { id: newTierId, type: null, revenueThreshold: '', commissionTableId: null };
      return { ...prev, commissionTiers: [...(prev.commissionTiers || []), newTier] };
    });
  };

  const handleRemoveCommissionTier = (idToRemove: string) => {
    setFormData((prev) => ({ ...prev, commissionTiers: (prev.commissionTiers || []).filter((tier) => tier.id !== idToRemove) }));
  };

  const handleCommissionTierChange = (index: number, field: keyof CommissionTier, value: string) => {
    setFormData((prev) => ({
      ...prev,
      commissionTiers: (prev.commissionTiers || []).map((tier, i) => {
        if (i === index) {
          return { ...tier, [field]: value };
        }
        return tier;
      }),
    }));
  };

  const handleAddAllowance = () => {
    setFormData((prev) => {
      const newItemId = Date.now().toString() + `_allow_${(prev.allowances || []).length}`;
      const newItem: AllowanceItem = { id: newItemId, name: '', amount: '' };
      return { ...prev, allowances: [...(prev.allowances || []), newItem] };
    });
  };

  const handleRemoveAllowance = (idToRemove: string) => {
    setFormData((prev) => ({ ...prev, allowances: (prev.allowances || []).filter((item) => item.id !== idToRemove) }));
  };

  const handleAllowanceChange = (index: number, field: keyof AllowanceItem, value: string) => {
    setFormData((prev) => ({
      ...prev,
      allowances: (prev.allowances || []).map((item, i) => {
        if (i === index) {
          return { ...item, [field]: value };
        }
        return item;
      }),
    }));
  };

  const handleAddDeduction = () => {
    setFormData((prev) => {
      const newItemId = Date.now().toString() + `_deduct_${(prev.deductions || []).length}`;
      const newItem: DeductionItem = { id: newItemId, name: '', amount: '' };
      return { ...prev, deductions: [...(prev.deductions || []), newItem] };
    });
  };

  const handleRemoveDeduction = (idToRemove: string) => {
    setFormData((prev) => ({ ...prev, deductions: (prev.deductions || []).filter((item) => item.id !== idToRemove) }));
  };

  const handleDeductionChange = (index: number, field: keyof DeductionItem, value: string) => {
    setFormData((prev) => ({
      ...prev,
      deductions: (prev.deductions || []).map((item, i) => {
        if (i === index) {
          return { ...item, [field]: value };
        }
        return item;
      }),
    }));
  };

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      position="top"
      containerStyle={styles.modalContainerStyle}
    >
      <Block className="flex flex-col overflow-hidden rounded-lg bg-white shadow-lg" style={styles.modalContent}>
        <Block className="flex-row items-center justify-between border-b border-gray-200 p-4">
          <Text type="semiBold16" className="text-lg text-gray-800">
            {initialData ? 'Chỉnh sửa nhân viên' : 'Thêm mới nhân viên'}
          </Text>
          <TouchableOpacity onPress={onClose}>
            <AntDesign name="close" size={20} color="#6B7280" />
          </TouchableOpacity>
        </Block>
        <Block className="flex-row border-b border-gray-200">
          <TouchableOpacity
            onPress={() => setActiveTab('info')}
            style={[styles.tabButton, activeTab === 'info' && styles.activeTabIndicator]}
          >
            <Text
              type={activeTab === 'info' ? 'semiBold14' : 'medium14'}
              style={[styles.tabText, activeTab === 'info' && styles.activeTabText]}
            >
              Thông tin
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('salary')}
            style={[styles.tabButton, activeTab === 'salary' && styles.activeTabIndicator]}
          >
            <Text
              type={activeTab === 'salary' ? 'semiBold14' : 'medium14'}
              style={[styles.tabText, activeTab === 'salary' && styles.activeTabText]}
            >
              Thiết lập lương
            </Text>
          </TouchableOpacity>
        </Block>
        <Block className="flex-1">
          {activeTab === 'info' ? (
            <EmployeeInfoTab
              formData={formData}
              handleInputChange={handleInputChange}
              avatarUri={formData.avatarUri}
              handleChoosePhoto={handleChoosePhoto}
            />
          ) : (
            <EmployeeSalaryTab
              formData={formData}
              handleInputChange={handleInputChange}
              onAddBonusTier={handleAddBonusTier}
              onRemoveBonusTier={handleRemoveBonusTier}
              onBonusTierChange={handleBonusTierChange}
              onAddCommissionTier={handleAddCommissionTier}
              onRemoveCommissionTier={handleRemoveCommissionTier}
              onCommissionTierChange={handleCommissionTierChange}
              onAddAllowance={handleAddAllowance}
              onRemoveAllowance={handleRemoveAllowance}
              onAllowanceChange={handleAllowanceChange}
              onAddDeduction={handleAddDeduction}
              onRemoveDeduction={handleRemoveDeduction}
              onDeductionChange={handleDeductionChange}
            />
          )}
        </Block>
        <Block className="flex-row justify-end gap-x-3 border-t border-gray-200 p-4" style={{ zIndex: 1000 }}>
          <TouchableOpacity
            style={{
              paddingHorizontal: 20,
              paddingVertical: 10,
              borderWidth: 1,
              borderColor: '#D1D5DB',
              borderRadius: 5,
              minHeight: 40,
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 10003,
              opacity: isUploading ? 0.5 : 1,
            }}
            onPress={() => {
              console.log('Cancel button clicked, isUploading:', isUploading);
              onClose();
            }}
            disabled={isUploading}
          >
            <Text style={{ color: '#374151', fontSize: 14, textAlign: 'center' }}>Bỏ qua</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={{
              paddingHorizontal: 20,
              paddingVertical: 10,
              backgroundColor: isUploading ? '#9CA3AF' : '#2563EB',
              borderRadius: 5,
              minHeight: 40,
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 1000,
            }}
            onPress={() => {
              console.log('Save button clicked, isUploading:', isUploading);
              handleSavePress();
            }}
            disabled={isUploading}
          >
            <Text style={{ color: '#FFFFFF', fontSize: 14, textAlign: 'center' }}>
              {isUploading ? 'Đang lưu...' : 'Lưu'}
            </Text>
          </TouchableOpacity>
        </Block>
      </Block>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainerStyle: {
    justifyContent: 'flex-start',
    paddingTop: 50,
    alignItems: 'center',
  },
  modalContent: {
    width: '95%',
    maxHeight: '90%',
    backgroundColor: 'white',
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
  activeTabText: {
    color: colors.blue[500],
  },
});

export default AddEmployeeModal;