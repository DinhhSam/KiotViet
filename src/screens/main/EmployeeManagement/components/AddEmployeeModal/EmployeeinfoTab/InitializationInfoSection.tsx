import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Block, Text, Button, TextField, Image } from '@components';
import { EmployeeFormData } from '@screens/main/EmployeeManagement/types/EmployeeTypes';

interface InitializationInfoSectionProps {
    formData: EmployeeFormData;
    handleInputChange: (field: keyof EmployeeFormData, value: any) => void;
    avatarUri: string | null;
    handleChoosePhoto: () => void;
}

export const InitializationInfoSection: React.FC<InitializationInfoSectionProps> = ({
    formData,
    handleInputChange,
    avatarUri,
    handleChoosePhoto,
}) => {
    return (
        <Block className="flex-row gap-5 mb-5">
            {/* --- Phần Ảnh đại diện --- */}
            <Block className="items-center" style={{ width: 120 }}>
                <TouchableOpacity
                    onPress={handleChoosePhoto}
                    style={styles.avatarPlaceholder}
                >
                    {avatarUri ? (
                        <Image source={{ uri: avatarUri }} style={styles.avatarImage} resizeMode="cover" />
                    ) : (
                        <AntDesign name="camerao" size={30} color="#9CA3AF" />
                    )}
                </TouchableOpacity>
                <Button
                    mode="outlined"
                    title="Chọn ảnh"
                    onTap={handleChoosePhoto}
                    buttonClassName="p-2 mt-2 border-gray-400 w-full h-9"
                    textClassName="text-xs text-gray-700"
                />
            </Block>
            <Block className="flex-1">
                <Text type="semiBold16" className="mb-3 text-gray-700">
                    Thông tin khởi tạo
                </Text>

                {/* Mã nhân viên */}
                <TextField
                    label="Mã nhân viên"
                    value={formData.employeeCode}
                    onChangeText={(text) => handleInputChange('employeeCode', text)}
                    placeholder="Nhập mã hoặc bỏ trống"
                    // Truyền trực tiếp chuỗi className
                    labelProps={{ className: "text-xs mb-1 text-gray-600" }}
                    containerClassName="border-b border-gray-300 mb-4 px-0" // Bỏ border-0, rounded-none nếu không cần
                    className="bg-transparent px-0 pb-1 text-sm text-gray-800" // className cho input bên trong
                    // Vẫn có thể dùng prop `style` cho các style RN không có trong Tailwind hoặc để override
                    style={styles.textFieldMinHeight} // Đổi tên style để rõ ràng hơn
                />

                {/* Số điện thoại */}
                <TextField
                    label="Số điện thoại *"
                    value={formData.phoneNumber}
                    onChangeText={(text) => handleInputChange('phoneNumber', text)}
                    keyboardType="phone-pad"
                    placeholder="Nhập số điện thoại"
                    labelProps={{ className: "text-xs mb-1 text-gray-600" }}
                    containerClassName="border-b border-gray-300 mb-4 px-0"
                    className="bg-transparent px-0 pb-1 text-sm text-gray-800"
                    style={styles.textFieldMinHeight}
                />

                {/* Tên nhân viên */}
                <TextField
                    label="Tên nhân viên *"
                    value={formData.fullName}
                    onChangeText={(text) => handleInputChange('fullName', text)}
                    placeholder="Nhập tên nhân viên"
                    labelProps={{ className: "text-xs mb-1 text-gray-600" }}
                    containerClassName="border-b border-gray-300 mb-4 px-0"
                    className="bg-transparent px-0 pb-1 text-sm text-gray-800"
                    style={styles.textFieldMinHeight}
                />

                {/* Chi nhánh trả lương */}
                <TextField
                    label="Chi nhánh trả lương"
                    value={formData.payingBranch || ''}
                    onChangeText={(text) => handleInputChange('payingBranch', text)}
                    placeholder="Nhập chi nhánh trả lương"
                    labelProps={{ className: "text-xs mb-1 text-gray-600" }}
                    containerClassName="border-b border-gray-300 mb-4 px-0"
                    className="bg-transparent px-0 pb-1 text-sm text-gray-800"
                    style={styles.textFieldMinHeight}
                />

                {/* Chi nhánh làm việc */}
                <TextField
                    label="Chi nhánh làm việc"
                    value={formData.workingBranches as string || ''}
                    onChangeText={(text) => handleInputChange('workingBranches', text)}
                    placeholder="Nhập chi nhánh làm việc"
                    labelProps={{ className: "text-xs mb-1 text-gray-600" }}
                    containerClassName="border-b border-gray-300 mb-4 px-0" // Giữ mb-4 nếu đây không phải là field cuối cùng
                    className="bg-transparent px-0 pb-1 text-sm text-gray-800"
                    style={styles.textFieldMinHeight}
                />
            </Block>
        </Block>
    );
};

// Styles riêng cho Section này - Giữ lại các style dùng cho component RN gốc (TouchableOpacity, Image)
// Hoặc các style phức tạp/không có trong Tailwind được dùng qua prop `style`
const styles = StyleSheet.create({
    avatarPlaceholder: {
        width: 100,
        height: 100,
        borderRadius: 8,
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: '#D1D5DB',
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    avatarImage: {
        width: '100%',
        height: '100%',
        borderRadius: 8,
    },
    // Style này vẫn dùng cho prop `style` của TextField (nếu cần)
    textFieldMinHeight: {
        minHeight: 35,
    },
    // Đã loại bỏ labelStyle, inputContainerStyle, inputTextStyle vì dùng className
});