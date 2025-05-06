import React from 'react';
import { TouchableOpacity, StyleSheet, View, Platform } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Block, Text, TextField } from '@components';
// Đảm bảo đường dẫn đúng
import { EmployeeFormData } from '@screens/main/EmployeeManagement/types/EmployeeTypes';

// --- Component Radio Button (Giữ nguyên hoặc import) ---
interface RadioButtonProps {
    label: string;
    selected: boolean;
    onSelect: () => void;
}
const RadioButton: React.FC<RadioButtonProps> = ({ label, selected, onSelect }) => (
    <TouchableOpacity
        onPress={onSelect}
        style={styles.radioButtonContainer} // Dùng style object
        activeOpacity={0.7}
    >
        <View style={[styles.radioButton, selected && styles.radioButtonSelected]}>
            {selected && <View style={styles.radioButtonInner} />}
        </View>
        {/* Có thể dùng className cho Text nếu component Text hỗ trợ */}
        <Text type='bold12' style={styles.radioLabel}>{label}</Text>
    </TouchableOpacity>
);
// --- Hết RadioButton ---

// --- Helper function to format date (Giữ nguyên) ---
const formatDateForDisplay = (dateString: string | undefined | null) => {
   if (!dateString) return 'Chọn ngày';
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'Ngày không hợp lệ';
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    } catch (e) {
        return 'Ngày lỗi';
    }
};
// --- Hết formatDateForDisplay ---

interface PersonalInfoSectionProps {
    formData: EmployeeFormData;
    handleInputChange: (field: keyof EmployeeFormData, value: any) => void;
    onOpenBirthDatePicker: () => void;
}

export const PersonalInfoSection: React.FC<PersonalInfoSectionProps> = ({
    formData,
    handleInputChange,
    onOpenBirthDatePicker,
}) => {
    return (
        <Block className="mt-6 border-t border-gray-200 pt-4">
             <Text type="semiBold16" className="mb-3 text-gray-700">
                Thông tin cá nhân
            </Text>
            {/* Hàng 1 */}
            <Block className="flex-row gap-4 mb-4">
                {/* Số CMND/CCCD */}
                <Block className="flex-1">
                    <TextField
                        label="Số CMND/CCCD"
                        value={formData.idCard || ''} // <<< SỬA Ở ĐÂY
                        onChangeText={(text) => handleInputChange('idCard', text)}
                        keyboardType="number-pad"
                        placeholder="Nhập số CMND/CCCD"
                        // Sử dụng className nếu TextField hỗ trợ
                        labelProps={{ className: "text-xs mb-1 text-gray-600" }}
                        containerClassName="border-b border-gray-300 mb-4 px-0" // Đã bỏ mb-4 vì đây là field cuối cùng trong block cha này? Kiểm tra lại.
                        className="bg-transparent px-0 pb-1 text-sm text-gray-800"
                        style={styles.textFieldMinHeight} // Dùng style object cho minHeight
                    />
                </Block>
                {/* Ngày sinh (DatePicker, không cần sửa value) */}
                <Block className="flex-1">
                    <Text type="medium14" className="text-xs mb-1 text-gray-600"> 
                        Ngày sinh
                    </Text>
                    <TouchableOpacity onPress={onOpenBirthDatePicker} activeOpacity={0.7}>
                        {/* Dùng style object cho View */}
                        <View style={styles.lineInputContainer}>
                            <Text
                                type='medium14'
                                className={`flex-1 text-sm mr-2 ${formData.birthday ? 'text-gray-800' : 'text-gray-400'}`}
                                numberOfLines={1}
                            >
                                {formatDateForDisplay(formData.birthday)}
                            </Text>
                            <AntDesign name="calendar" size={16} color="#6B7280" />
                        </View>
                    </TouchableOpacity>
                </Block>
            </Block>
             {/* Hàng 2 - Giới tính */}
            <Block className="mb-4">
                 <Text type="medium14" className="text-xs mb-1 text-gray-600"> 
                    Giới tính
                </Text>
                 <View style={styles.radioGroupContainer}>
                     {/* RadioButton đã dùng style object */}
                     <RadioButton label="Nam" selected={formData.gender === 'Nam'} onSelect={() => handleInputChange('gender', 'Nam')} />
                     <RadioButton label="Nữ" selected={formData.gender === 'Nữ'} onSelect={() => handleInputChange('gender', 'Nữ')} />
                 </View>
            </Block>
        </Block>
    );
};

// Styles riêng cho Section này - Giữ lại các style object cần thiết
const styles = StyleSheet.create({
     textFieldMinHeight: {
         minHeight: 35
     },
     lineInputContainer: { // Style cho DatePicker Touchable
        height: 40,
        borderBottomWidth: 1,
        borderColor: '#D1D5DB',
        justifyContent: 'center',
        paddingHorizontal: 2,
        flexDirection: 'row',
        alignItems: 'center',
    },
    // dropdownPlaceholderView: {}, // Bỏ nếu không dùng

    // --- Styles cho RadioButton (Giữ nguyên) ---
     radioGroupContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        minHeight: 40,
    },
     radioButtonContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 24,
    },
    radioButton: {
        height: 20,
        width: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#6B7280',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
    },
    radioButtonSelected: {
        borderColor: '#3B82F6',
    },
    radioButtonInner: {
        height: 10,
        width: 10,
        borderRadius: 5,
        backgroundColor: '#3B82F6',
    },
    radioLabel: {
        fontSize: 14,
        color: '#374151',
    },
    // --- Hết Styles RadioButton ---

    // Bỏ các style đã chuyển sang className
    // labelStyle: "...",
    // inputContainerStyle: "...",
    // inputTextStyle: "...",
});