import React from 'react';
import { TouchableOpacity, StyleSheet, View, Platform } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Block, Text, TextField } from '@components';
// Đảm bảo đường dẫn đúng
import { EmployeeFormData } from '@screens/main/EmployeeManagement/types/EmployeeTypes';

interface WorkInfoSectionProps {
    formData: EmployeeFormData;
    handleInputChange: (field: keyof EmployeeFormData, value: any) => void;
    onOpenStartDatePicker: () => void;
    onOpenDepartmentModal: () => void;
    onOpenPositionModal: () => void;
    onOpenLoginAccountModal: () => void;
}

// Helper function to format date (Giữ nguyên)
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

export const WorkInfoSection: React.FC<WorkInfoSectionProps> = ({
    formData,
    handleInputChange,
    onOpenStartDatePicker,
    onOpenDepartmentModal,
    onOpenPositionModal,
    onOpenLoginAccountModal,
}) => {
    return (
        <Block className="mt-6 border-t border-gray-200 pt-4">
            <Text type="semiBold16" className="mb-3 text-gray-700">
                Thông tin công việc
            </Text>

            {/* Hàng 1 */}
            <Block className="flex-row gap-4 mb-4">
                {/* Ngày bắt đầu làm việc (DatePicker, không cần sửa value) */}
                <Block className="flex-1">
                    <Text type="medium14" className="text-xs mb-1 text-gray-600"> 
                        Ngày bắt đầu làm việc
                    </Text>
                    <TouchableOpacity onPress={onOpenStartDatePicker} activeOpacity={0.7}>
                         <View style={styles.lineInputContainer}> 
                             <Text type='medium14' className={`flex-1 text-sm mr-2 ${formData.startDate ? 'text-gray-800' : 'text-gray-400'}`} numberOfLines={1}>
                                 {formatDateForDisplay(formData.startDate)}
                             </Text>
                             <AntDesign name="calendar" size={16} color="#6B7280" />
                         </View>
                     </TouchableOpacity>
                </Block>
                {/* Phòng ban */}
                <Block className="flex-1">
                    <Text type="medium14" className="text-xs mb-1 text-gray-600"> 
                        Phòng ban
                    </Text>
                    <Block className="flex-row items-end">
                        <Block className="flex-1 mr-2">
                            <TextField
                                value={formData.department || ''} // <<< SỬA Ở ĐÂY
                                onChangeText={(text) => handleInputChange('department', text)}
                                placeholder="Nhập phòng ban"
                                // Sử dụng className cho styling nếu TextField hỗ trợ
                                containerClassName="border-b border-gray-300 px-0" // Bỏ mb-4 nếu không cần, bỏ border-0, rounded-none
                                className="bg-transparent px-0 pb-1 text-sm text-gray-800"
                                style={styles.textFieldMinHeight} // Dùng style object cho minHeight
                            />
                        </Block>
                        <TouchableOpacity onPress={onOpenDepartmentModal} style={[styles.iconWrapper, styles.plusIconAdjust]}>
                            <AntDesign name="plus" size={18} color="#6B7280" />
                        </TouchableOpacity>
                    </Block>
                </Block>
            </Block>

            {/* Hàng 2 */}
            <Block className="flex-row gap-4 mb-4">
                {/* Chức danh */}
                 <Block className="flex-1">
                    <Text type="medium14" className="text-xs mb-1 text-gray-600">
                        Chức danh
                    </Text>
                     <Block className="flex-row items-end">
                        <Block className="flex-1 mr-2">
                            <TextField
                                value={formData.position || ''} // <<< SỬA Ở ĐÂY
                                onChangeText={(text) => handleInputChange('position', text)}
                                placeholder="Nhập chức danh"
                                containerClassName="border-b border-gray-300 px-0"
                                className="bg-transparent px-0 pb-1 text-sm text-gray-800"
                                style={styles.textFieldMinHeight}
                            />
                        </Block>
                        <TouchableOpacity onPress={onOpenPositionModal} style={[styles.iconWrapper, styles.plusIconAdjust]}>
                            <AntDesign name="plus" size={18} color="#6B7280" />
                        </TouchableOpacity>
                     </Block>
                 </Block>
                 {/* Tài khoản đăng nhập */}
                 <Block className="flex-1">
                    <Text type="medium14" className="text-xs mb-1 text-gray-600"> 
                        Tài khoản đăng nhập
                    </Text>
                    <Block className="flex-row items-end">
                         <Block className="flex-1 mr-2">
                            <TextField
                                value={formData.loginAccount || ''} // <<< SỬA Ở ĐÂY
                                onChangeText={(text) => handleInputChange('loginAccount', text)}
                                placeholder="Nhập tài khoản"
                                containerClassName="border-b border-gray-300 px-0"
                                className="bg-transparent px-0 pb-1 text-sm text-gray-800"
                                style={styles.textFieldMinHeight}
                            />
                        </Block>
                        <TouchableOpacity onPress={onOpenLoginAccountModal} style={[styles.iconWrapper, styles.plusIconAdjust]}>
                            <AntDesign name="plus" size={18} color="#6B7280" />
                        </TouchableOpacity>
                     </Block>
                 </Block>
            </Block>

            {/* Hàng 3 - Ghi chú */}
            <Block className="mb-4">
                <TextField
                    label="Ghi chú"
                    value={formData.note || ''} // <<< SỬA Ở ĐÂY (An toàn)
                    onChangeText={(text) => handleInputChange('note', text)}
                    multiline
                    placeholder="Nhập ghi chú..."
                    labelProps={{ className: "text-xs mb-1 text-gray-600" }} // Dùng className cho label
                    containerClassName="border-b border-gray-300 px-0" // Style cho container
                    className="bg-transparent px-0 pb-1 text-sm text-gray-800" // Style cho input
                    style={styles.textAreaStyle} // Dùng style object riêng cho textarea
                />
            </Block>
        </Block>
    );
};

// Styles riêng cho Section này - Chỉ giữ lại các style object cần thiết
const styles = StyleSheet.create({
     textFieldMinHeight: {
         minHeight: 35
     },
     textAreaStyle: { // Style riêng cho multiline input
         minHeight: 60,
         textAlignVertical: 'top', // Căn text lên trên trong Android
         // Thêm các style khác nếu cần, ví dụ:
         // paddingTop: 8,
         // paddingBottom: 8,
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
     iconWrapper: {
        padding: 4,
        justifyContent: 'center',
        alignItems: 'center',
    },
    plusIconAdjust: {
        height: 40, // Căn chỉnh icon '+'
        justifyContent: 'flex-end', // Đẩy icon xuống dưới cùng của không gian
        paddingBottom: 8, // Điều chỉnh thêm nếu cần để thẳng hàng với gạch chân input
    },
    // Bỏ các style đã chuyển sang className
    // labelStyle: "...",
    // inputContainerStyle: "...",
    // inputContainerStyleNoMargin: "...",
    // inputTextStyle: "...",
});