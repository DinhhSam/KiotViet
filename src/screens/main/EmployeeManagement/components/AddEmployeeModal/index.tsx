import React, { useState, useEffect } from 'react';
import { TouchableOpacity, View, Alert, Linking, StyleSheet } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import * as ImagePicker from 'expo-image-picker';
import { Modal, Block, Text, Button } from '@components';
import { EmployeeFormData } from '../../types/EmployeeTypes';
import { EmployeeInfoTab } from './EmployeeinfoTab';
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
    email: '',
    facebook: '',
    address: '',
    area: null,
    ward: null,
    birthday: null,
    gender: null,
    idCard: '',
    payingBranch: '',
    workingBranches: '',
    startDate: null,
    department: null,
    position: null,
    loginAccount: null,
    mobileDevice: '',
    note: '',
  };

  const [activeTab, setActiveTab] = useState<'info'>('info');
  const [formData, setFormData] = useState<EmployeeFormData>(initialData || defaultFormData);

  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch;
  const updatedBy = user?.id || user?.name || 'admin';

  useEffect(() => {
    if (isVisible && !initialData) {
      console.log('Resetting formData for new employee');
      setFormData(defaultFormData);
    }
  }, [isVisible, initialData]);

  useEffect(() => {
    if (initialData) {
      console.log('Updating formData with initialData:', initialData);
      const cleanedInitialData = { ...initialData };
      setFormData(cleanedInitialData);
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

  const uploadAvatar = async (avatarUri: string): Promise<string> => {
    if (!avatarUri || (!avatarUri.startsWith('file://') && !avatarUri.startsWith('content://'))) {
      return avatarUri; // Không cần tải lên nếu đây không phải ảnh local.
    }

    try {
      console.log('Uploading avatar to Cloudinary:', avatarUri);
      const avatarUrl = await EmployeeService.uploadFileToCloudinary(avatarUri);

      if (!avatarUrl || !avatarUrl.startsWith('http')) {
        throw new Error('Invalid avatar URL returned from Cloudinary');
      }

      console.log('Avatar uploaded successfully:', avatarUrl);
      return avatarUrl;
    } catch (error: any) {
      console.error('Failed to upload avatar:', error);
      Alert.alert('Lỗi Upload Ảnh', 'Không thể tải lên ảnh đại diện, nhưng thông tin nhân viên vẫn sẽ được lưu.');
      return '';  // trả về giá trị mặc định nếu lỗi
    }
  };

  const handleSavePress = async () => {
    console.log('Save button pressed, formData:', formData);
    try {
      if (!formData.fullName?.trim()) {
        Alert.alert('Thiếu thông tin', 'Vui lòng nhập Tên nhân viên.');
        return;
      }
      if (!formData.phoneNumber?.trim()) {
        Alert.alert('Thiếu thông tin', 'Vui lòng nhập Số điện thoại.');
        return;
      }
      if (!formData.workingBranches) {
        Alert.alert('Thiếu thông tin', 'Vui lòng chọn Chi nhánh làm việc.');
        return;
      }
      if (!formData.payingBranch) {
        Alert.alert('Thiếu thông tin', 'Vui lòng chọn Chi nhánh trả lương.');
        return;
      }
      if (!branchId) {
        Alert.alert('Lỗi', 'Không tìm thấy thông tin chi nhánh.');
        return;
      }

      const isNew = !initialData?.employeeCode;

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
        status: initialData?.status ?? true,
        branchId,
      };

      // Xử lý upload ảnh
      let finalAvatarUrl = employeeData.avatarUrl;
      if (formData.avatarUri && formData.avatarUri !== initialData?.avatarUrl) {
        try {
          console.log('Uploading avatar:', formData.avatarUri);
          finalAvatarUrl = await uploadAvatar(formData.avatarUri);
        } catch (error: any) {
          console.error('Avatar upload failed:', error);
          Alert.alert('Lỗi Upload Ảnh', 'Không thể tải lên ảnh đại diện, nhưng thông tin nhân viên vẫn sẽ được lưu.');
          finalAvatarUrl = initialData?.avatarUrl || '';
        }
      }
      employeeData.avatarUrl = finalAvatarUrl; // Cập nhật avatarUrl cuối cùng

      // Lưu nhân viên
      let savedEmployeeId = formData.employeeCode;

      if (isNew) {
        const result = await EmployeeService.createEmployeeOnFirestore(employeeData);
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
                errorMessage = 'Mã nhân viên đã tồn tại (Lỗi hệ thống).';
                break;
              case ErrorCode.UNKNOWN_ERROR:
                errorMessage = 'Lỗi không xác định khi thêm. Vui lòng thử lại.';
                break;
            }
          }
          Alert.alert('Lỗi Thêm Mới', errorMessage);
          return;
        }
      } else {
        if (!formData.employeeCode) {
          Alert.alert('Lỗi', 'Không tìm thấy mã nhân viên để cập nhật.');
          return;
        }
        try {
          await EmployeeService.updateEmployeeOnFirestore(
            formData.employeeCode,
            employeeData,
            updatedBy,
            branchId
          );
        } catch (updateError: any) {
          let errorMessage = 'Không thể cập nhật nhân viên.';
          if (updateError.code) {
            switch (updateError.code) {
              case 'not-found':
                errorMessage = 'Nhân viên không tồn tại để cập nhật.';
                break;
              case 'permission-denied':
                errorMessage = 'Bạn không có quyền cập nhật nhân viên này.';
                break;
              case ErrorCode.BRANCH_NOT_EXIST:
                errorMessage = 'Chi nhánh không tồn tại.';
                break;
              default:
                errorMessage = `Lỗi cập nhật (${updateError.code}): ${updateError.message}`;
            }
          }
          Alert.alert('Lỗi Cập Nhật', errorMessage);
          return;
        }
      }

      const savedEmployeeResult: Employee & { id: string } = {
        ...employeeData,
        id: savedEmployeeId,
        createdAt: isNew ? new Date().toISOString() : initialData?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      onSuccess?.(savedEmployeeResult);
      Alert.alert('Thành công', `Đã ${isNew ? 'thêm' : 'cập nhật'} nhân viên ${formData.fullName}`);
      onClose();
    } catch (error: any) {
      console.error('Unhandled Error in handleSavePress:', error);
      Alert.alert('Lỗi Hệ Thống', 'Đã xảy ra lỗi không mong muốn khi lưu nhân viên.');
    }
  };

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      position="top"
      containerStyle={styles.modalContainerStyle}
    >
      <Block className="flex flex-col overflow-hidden rounded-lg bg-white shadow-lg w-[95%] max-h-[90%]">
        <Block className="flex-row items-center justify-between border-b border-gray-200 p-4">
          <Text type="semiBold16" className="text-lg text-gray-800">
            {initialData ? 'Chỉnh sửa nhân viên' : 'Thêm mới nhân viên'}
          </Text>
          <TouchableOpacity onPress={onClose}>
            <AntDesign name="close" size={20} color="#6B7280" />
          </TouchableOpacity>
        </Block>

        <Block className="flex-1">
          <EmployeeInfoTab
            formData={formData}
            handleInputChange={handleInputChange}
            avatarUri={formData.avatarUri}
            handleChoosePhoto={handleChoosePhoto}
          />
        </Block>

        <Block className="flex-row justify-end gap-x-3 border-t border-gray-200 p-4 z-10">
          <TouchableOpacity
            className={`px-5 py-2.5 border border-gray-300 rounded min-h-[40px] justify-center items-center z-20 ${isUploading ? 'opacity-50' : ''
              }`}
            onPress={() => {
              console.log('Cancel button clicked, isUploading:', isUploading);
              onClose();
            }}
            disabled={isUploading}
          >
            <Text className="text-gray-700 text-sm text-center">Bỏ qua</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className={`px-5 py-2.5 rounded min-h-[40px] justify-center items-center z-10 ${isUploading ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'}`}
            onPress={() => {
              console.log('Save button clicked, isUploading:', isUploading);
              handleSavePress();
            }}
            disabled={isUploading}
          >
            <Text className="text-white text-sm text-center">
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
})

export default AddEmployeeModal;
