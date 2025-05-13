import React, { useState, useEffect } from 'react';
import { TouchableOpacity, View, Alert, Linking, StyleSheet } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import * as ImagePicker from 'expo-image-picker';
import { Modal, Block, Text } from '@components';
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
    if (isVisible) {
      console.log('Modal opened, resetting formData');
      if (!initialData) {
        console.log('No initialData, resetting to defaultFormData');
        setFormData(defaultFormData);
        // Tạo mã nhân viên tự động khi mở modal cho nhân viên mới
        if (branchId) {
          EmployeeService.generateEmployeeCode(branchId).then((code) => {
            setFormData((prev) => ({ ...prev, employeeCode: code }));
          }).catch((error) => {
            console.error('Error generating employee code:', error);
            Alert.alert('Lỗi', 'Không thể tạo mã nhân viên tự động.');
          });
        }
      } else {
        console.log('Using initialData:', initialData);
        setFormData({ ...initialData, avatarUri: initialData.avatarUri || null });
      }
    }
  }, [isVisible, initialData, branchId]);

  useEffect(() => {
    if (initialData && JSON.stringify(initialData) !== JSON.stringify(formData)) {
      console.log('Updating formData with initialData:', initialData);
      setFormData({ ...initialData, avatarUri: initialData.avatarUri || null });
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
    if (!avatarUri) {
      console.log('No avatarUri provided');
      return '';
    }
    if (!avatarUri.startsWith('file://') && !avatarUri.startsWith('content://')) {
      console.log('Non-local URI, returning as-is:', avatarUri);
      return avatarUri;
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
      console.error('Failed to upload avatar:', {
        message: error.message,
        stack: error.stack,
        response: error.response?.data ? JSON.stringify(error.response.data) : 'No response',
      });
      Alert.alert('Lỗi Upload Ảnh', 'Không thể tải lên ảnh đại diện, nhưng thông tin nhân viên vẫn sẽ được lưu.');
      return '';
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
      console.log('Is new employee:', isNew, 'Employee code:', initialData?.employeeCode);

      let employeeCode = formData.employeeCode;
      if (isNew && !employeeCode) {
        // Tạo mã nhân viên tự động nếu chưa có
        employeeCode = await EmployeeService.generateEmployeeCode(branchId);
        console.log('Generated employee code:', employeeCode);
        setFormData((prev) => ({ ...prev, employeeCode }));
      }

      const employeeData: Employee = {
        id: employeeCode || '',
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

      let finalAvatarUrl = employeeData.avatarUrl;
      if (formData.avatarUri && formData.avatarUri !== initialData?.avatarUrl) {
        console.log('Processing avatar upload for URI:', formData.avatarUri);
        finalAvatarUrl = await uploadAvatar(formData.avatarUri);
        console.log('Final avatar URL:', finalAvatarUrl);
      } else {
        console.log('No new avatar to upload, using default:', finalAvatarUrl);
      }
      employeeData.avatarUrl = finalAvatarUrl;

      let savedEmployeeId = employeeCode;

      if (isNew) {
        console.log('Creating new employee:', employeeData);
        const result = await EmployeeService.createEmployeeOnFirestore(employeeData, formData.avatarUri);
        if (result && 'success' in result && result.success) {
          savedEmployeeId = result.employeeId;
        } else {
          let errorMessage = 'Không thể thêm nhân viên. Vui lòng kiểm tra lại dữ liệu.';
          if (result && 'code' in result) {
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
        if (!employeeCode) {
          Alert.alert('Lỗi', 'Không tìm thấy mã nhân viên để cập nhật.');
          return;
        }
        console.log('Updating employee:', employeeData);
        await EmployeeService.updateEmployeeOnFirestore(
          employeeCode,
          employeeData,
          updatedBy,
          branchId
        );
      }

      const savedEmployeeResult: Employee & { id: string } = {
        ...employeeData,
        id: savedEmployeeId || '',
        createdAt: isNew ? new Date().toISOString() : initialData?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      console.log('Saved employee result for onSuccess:', savedEmployeeResult);
      onSuccess?.(savedEmployeeResult);
      Alert.alert('Thành công', `Đã ${isNew ? 'thêm' : 'cập nhật'} nhân viên ${formData.fullName}`);
      onClose();
    } catch (error: any) {
      console.error('Unhandled Error in handleSavePress:', {
        message: error.message,
        stack: error.stack,
      });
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
            className={`px-5 py-2.5 border border-gray-300 rounded min-h-[40px] justify-center items-center z-20 ${isUploading ? 'opacity-50' : ''}`}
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
            <Text type='bold12' className="text-white text-sm text-center">
              {isUploading ? 'Đang lưu...' : 'Lưu'}</Text>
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
});

export default AddEmployeeModal;