import React, { useState } from 'react';
import { ScrollView, StyleSheet, View, Platform } from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useAppSelector } from '@hooks';
import { Block } from '@components';
import { EmployeeFormData } from '@screens/main/EmployeeManagement/types/EmployeeTypes';
import { AddGenericItemModal, GenericItemData } from './AddGenericItemModal';
import { AddUserModal, UserFormData } from './AddUserModal';
import EmployeeService from 'firebase/service/employeeService';
import { InitializationInfoSection } from './InitializationInfoSection';
import { WorkInfoSection } from './WorkInfoSection';
import { PersonalInfoSection } from './PersonalInfoSection';
import { ContactInfoSection } from './ContactInfoSection';

// Định nghĩa kiểu cho user từ Redux state
interface AuthUser {
  id?: string;
  name?: string;
  branch?: string;
}

type SavedUserData = Omit<UserFormData, 'confirmPassword'>;

// Định nghĩa kiểu Department
interface Department {
  name: string;
  description: string;
  status: 'active' | 'inactive';
  updatedBy?: string;
}

interface EmployeeInfoTabProps {
  formData: EmployeeFormData;
  handleInputChange: (field: keyof EmployeeFormData, value: any) => void;
  avatarUri: string | null;
  handleChoosePhoto: () => void;
}

export const EmployeeInfoTab: React.FC<EmployeeInfoTabProps> = ({
  formData,
  handleInputChange,
  avatarUri,
  handleChoosePhoto,
}) => {
  // State cho Date Pickers
  const [showBirthDatePicker, setShowBirthDatePicker] = useState(false);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);

  // State cho Modal Chung (Position/Department)
  const [modalItemType, setModalItemType] = useState<'position' | 'department' | null>(null);

  // State cho Modal Thêm Người dùng
  const [isUserModalVisible, setIsUserModalVisible] = useState(false);

  // Lấy branchId và updatedBy từ Redux state
  const authState = useAppSelector((state) => state.root?.auth);
  const user: AuthUser | undefined = authState?.user;
  const branchId = user?.branch;
  const updatedBy = user?.id || user?.name || 'admin';

  // Hàm xử lý Date Pickers
  const onChangeBirthDate = (event: DateTimePickerEvent, date?: Date) => {
    const isIOS = Platform.OS === 'ios';
    if (!isIOS) setShowBirthDatePicker(false);
    if (date && event.type === 'set') {
      const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      handleInputChange('birthday', formattedDate);
    } else {
      if (isIOS) setShowBirthDatePicker(false);
    }
  };

  const onChangeStartDate = (event: DateTimePickerEvent, date?: Date) => {
    const isIOS = Platform.OS === 'ios';
    if (!isIOS) setShowStartDatePicker(false);
    if (date && event.type === 'set') {
      const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      handleInputChange('startDate', formattedDate);
    } else {
      if (isIOS) setShowStartDatePicker(false);
    }
  };

  // Hàm xử lý Modal Chung (Position/Department)
  const handleOpenModal = (type: 'position' | 'department') => {
    setModalItemType(type);
  };

  const handleCloseModal = () => {
    setModalItemType(null);
  };

  const handleSaveItem = async (data: GenericItemData) => {
    console.log(`Đang lưu ${modalItemType}:`, data);
    try {
      if (modalItemType === 'position') {
        handleInputChange('position', data.name || '');
      } else if (modalItemType === 'department') {
        if (!branchId) {
          alert('Không tìm thấy ID chi nhánh. Vui lòng đăng nhập lại.');
          return;
        }
        const department: Department = {
          name: data.name,
          description: data.description,
          status: data.status,
          updatedBy, // Bỏ nếu Department không hỗ trợ
        };
        const result = await EmployeeService.addDepartment(branchId, department);
        if (result.success) {
          handleInputChange('department', data.name || '');
          alert(`Thêm phòng ban thành công với ID: ${result.departmentId}`);
        } else {
          alert('Thêm phòng ban thất bại. Vui lòng thử lại.');
        }
      }
      handleCloseModal();
    } catch (error) {
      console.error('Lỗi khi lưu item:', error);
      alert('Đã xảy ra lỗi không mong muốn.');
    }
  };

  // Hàm xử lý Modal Thêm Người dùng
  const handleOpenUserModal = () => {
    setIsUserModalVisible(true);
  };

  const handleCloseUserModal = () => {
    setIsUserModalVisible(false);
  };

  const handleSaveUser = (userData: SavedUserData) => {
    console.log('Đang lưu người dùng mới:', userData);
    handleInputChange('loginAccount', userData.username || '');
    handleCloseUserModal();
  };

  // Render giao diện
  return (
    <View className="flex-1">
      <ScrollView
        className="px-4 pt-4"
        contentContainerClassName="pb-12"
        keyboardShouldPersistTaps="handled"
      >
        <InitializationInfoSection
          formData={formData}
          handleInputChange={handleInputChange}
          avatarUri={avatarUri}
          handleChoosePhoto={handleChoosePhoto}
        />
        <WorkInfoSection
          formData={formData}
          handleInputChange={handleInputChange}
          onOpenStartDatePicker={() => setShowStartDatePicker(true)}
          onOpenDepartmentModal={() => handleOpenModal('department')}
          onOpenPositionModal={() => handleOpenModal('position')}
          onOpenLoginAccountModal={handleOpenUserModal}
        />
        <PersonalInfoSection
          formData={formData}
          handleInputChange={handleInputChange}
          onOpenBirthDatePicker={() => setShowBirthDatePicker(true)}
        />
        <ContactInfoSection
          formData={formData}
          handleInputChange={handleInputChange}
        />
        {showBirthDatePicker && (
          <DateTimePicker
            testID="birthDatePicker"
            value={formData.birthday ? new Date(formData.birthday) : new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onChangeBirthDate}
          />
        )}
        {showStartDatePicker && (
          <DateTimePicker
            testID="startDatePicker"
            value={formData.startDate ? new Date(formData.startDate) : new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onChangeStartDate}
          />
        )}
      </ScrollView>
      {modalItemType && (
        <AddGenericItemModal
          visible={true}
          itemType={modalItemType}
          onClose={handleCloseModal}
          onSave={handleSaveItem}
        />
      )}
      <AddUserModal
        isVisible={isUserModalVisible}
        onClose={handleCloseUserModal}
        onSave={handleSaveUser}
      />
    </View>
  );
};

// StyleSheet
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollViewStyle: {},
  tabContentContainer: {
    padding: 16,
    flexGrow: 1,
    paddingBottom: 50,
  },
});