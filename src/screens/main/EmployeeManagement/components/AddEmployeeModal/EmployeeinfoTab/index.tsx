// File: EmployeeInfoTab.tsx (Phiên bản hoàn chỉnh, tích hợp các Modals)

import React, { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    View, // View gốc rất quan trọng ở đây
    Platform
} from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Block } from '@components'; // Import Block nếu còn dùng trong layout này
// --- Import kiểu dữ liệu chính và các kiểu dữ liệu cho Modals ---
import { EmployeeFormData } from '@screens/main/EmployeeManagement/types/EmployeeTypes';
import { AddGenericItemModal, GenericItemData } from './AddGenericItemModal';
// Giả sử AddUserModal export UserFormData và chúng ta cần Omit confirmPassword khi lưu
import { AddUserModal, UserFormData } from './AddUserModal';
type SavedUserData = Omit<UserFormData, 'confirmPassword'>; // Tạo kiểu dữ liệu trả về khi lưu user

// Import các Section Components con
import { InitializationInfoSection } from './InitializationInfoSection';
import { WorkInfoSection } from './WorkInfoSection';
import { PersonalInfoSection } from './PersonalInfoSection';
import { ContactInfoSection } from './ContactInfoSection';

interface EmployeeInfoTabProps {
    formData: EmployeeFormData; // Dữ liệu form tổng
    handleInputChange: (field: keyof EmployeeFormData, value: any) => void; // Hàm cập nhật form
    avatarUri: string | null; // URI ảnh đại diện
    handleChoosePhoto: () => void; // Hàm xử lý chọn ảnh
    // Các props khác nếu cần (ví dụ: danh sách để chọn, hàm gọi API...)
}

export const EmployeeInfoTab: React.FC<EmployeeInfoTabProps> = ({
    formData,
    handleInputChange,
    avatarUri,
    handleChoosePhoto,
}) => {
    // --- State quản lý Date Pickers ---
    const [showBirthDatePicker, setShowBirthDatePicker] = useState(false);
    const [showStartDatePicker, setShowStartDatePicker] = useState(false);

    // --- State quản lý Modal Chung (Position/Department) ---
    const [modalItemType, setModalItemType] = useState<'position' | 'department' | null>(null);

    // --- State quản lý Modal Thêm Người dùng ---
    const [isUserModalVisible, setIsUserModalVisible] = useState(false);


    // --- Hàm xử lý Date Pickers ---
    const onChangeBirthDate = (event: DateTimePickerEvent, date?: Date) => {
        const isIOS = Platform.OS === 'ios';
        if (!isIOS) setShowBirthDatePicker(false); // Đóng ngay trên Android
        if (date && event.type === "set") {
            if (isIOS) { /* Có thể đóng nếu muốn: setShowBirthDatePicker(false); */ }
            const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
            handleInputChange('birthday', formattedDate);
        } else {
            // Xử lý hủy, đặc biệt trên iOS
            if (isIOS) setShowBirthDatePicker(false);
        }
    };

    const onChangeStartDate = (event: DateTimePickerEvent, date?: Date) => {
        const isIOS = Platform.OS === 'ios';
        if (!isIOS) setShowStartDatePicker(false);
        if (date && event.type === "set") {
            if (isIOS) { /* Có thể đóng nếu muốn: setShowStartDatePicker(false); */ }
            const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
            handleInputChange('startDate', formattedDate);
        } else {
            if (isIOS) setShowStartDatePicker(false);
        }
    };

    // --- Hàm xử lý Modal Chung (Position/Department) ---
    const handleOpenModal = (type: 'position' | 'department') => {
        setModalItemType(type);
    };
    const handleCloseModal = () => {
        setModalItemType(null);
    };
    const handleSaveItem = (data: GenericItemData) => {
        console.log(`Đang lưu ${modalItemType}:`, data);
        // Cập nhật trường tương ứng trong form data chính
        if (modalItemType === 'position') {
            handleInputChange('position', data.name || ''); // Cập nhật position
        } else if (modalItemType === 'department') {
            handleInputChange('department', data.name || ''); // Cập nhật department
        }
        // Thêm logic gọi API lưu item mới ở đây nếu cần
        handleCloseModal(); // Đóng modal sau khi xử lý
    };

    // --- Hàm xử lý Modal Thêm Người dùng ---
    const handleOpenUserModal = () => {
        setIsUserModalVisible(true);
    };
    const handleCloseUserModal = () => {
        setIsUserModalVisible(false);
    };
    // Hàm này nhận dữ liệu đã loại bỏ confirmPassword
    const handleSaveUser = (userData: SavedUserData) => {
        console.log('Đang lưu người dùng mới:', userData);
        // Cập nhật trường loginAccount trong form data chính với username mới
        handleInputChange('loginAccount', userData.username || '');
        // Thêm logic gọi API tạo user mới ở đây nếu cần
        handleCloseUserModal(); // Đóng modal sau khi xử lý
    };


    // --- Render giao diện ---
    return (
        <View className="flex-1">

            <ScrollView
                className="px-4 pt-4"
                contentContainerClassName="pb-12"
                keyboardShouldPersistTaps="handled"
            >
                {/* Render các Section Component con, truyền props */}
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
                    // Truyền các hàm mở modal tương ứng
                    onOpenDepartmentModal={() => handleOpenModal('department')}
                    onOpenPositionModal={() => handleOpenModal('position')}
                    onOpenLoginAccountModal={handleOpenUserModal} // Gọi hàm mở modal user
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
                {/* Có thể thêm Block test scroll ở đây nếu cần */}
                {/* <Block style={{ height: 300, backgroundColor: 'lightyellow' }} /> */}


                {/* --- Render các thành phần Overlay (DatePicker, Modals) --- */}
                {/* Đặt bên ngoài ScrollView để không bị cuộn và hiển thị đúng lớp */}

                {/* Date Pickers */}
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
            {/* Modal Chung (Position/Department) */}
            {modalItemType && ( // Chỉ render khi modalItemType có giá trị
                <AddGenericItemModal
                    visible={true} // Luôn true khi được render
                    itemType={modalItemType} // Truyền type hiện tại
                    onClose={handleCloseModal}
                    onSave={handleSaveItem}
                />
            )}

            {/* Modal Thêm Người dùng */}
            {/* Render dựa trên state isUserModalVisible */}
            <AddUserModal
                isVisible={isUserModalVisible}
                onClose={handleCloseUserModal}
                onSave={handleSaveUser}
            />
        </View>
    );
};

// --- StyleSheet ---
const styles = StyleSheet.create({
    container: { // Style cho View gốc bao ngoài cùng
        flex: 1, // Rất quan trọng để chiếm không gian dọc
        backgroundColor: '#fff', // Hoặc màu nền chung của tab
    },
    scrollViewStyle: { // Style có thể áp dụng trực tiếp cho ScrollView
        // Thường không cần flex: 1 ở đây vì View cha đã có
    },
    tabContentContainer: { // Style cho nội dung *bên trong* ScrollView
        padding: 16,        // Đệm xung quanh nội dung
        flexGrow: 1,        // Cho phép nội dung dài hơn và cuộn được
        paddingBottom: 50,  // Đệm dưới cùng để nội dung không bị che
    },
});