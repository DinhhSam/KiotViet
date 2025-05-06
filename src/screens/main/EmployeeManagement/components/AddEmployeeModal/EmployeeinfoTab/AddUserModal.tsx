import React, { useState, useEffect } from 'react';
import {
    Modal as RNModal,
    View,
    StyleSheet,
    TouchableOpacity,
    Platform,
    KeyboardAvoidingView,
    TouchableWithoutFeedback,
    Keyboard,
    ScrollView
} from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import Ionicons from '@expo/vector-icons/Ionicons';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Block, Text, TextField, Button, CheckBox } from '@components';

// --- Định nghĩa kiểu dữ liệu cho form User ---
export interface UserFormData {
    fullName: string;
    username: string;
    password?: string;
    confirmPassword?: string; 
    roleName: string;
    branch: string;
    isSystemWide: boolean; 
    phoneNumber: string;
    email?: string;
    address?: string;
    region: string;
    ward: string;
    birthday?: string | null;
    notes?: string;
}

// --- Định nghĩa Props cho Modal ---
interface AddUserModalProps {
    isVisible: boolean;
    onClose: () => void;
    onSave: (userData: Omit<UserFormData, 'confirmPassword'>) => void;
}

export const AddUserModal: React.FC<AddUserModalProps> = ({
    isVisible,
    onClose,
    onSave,
}) => {
    // --- State cho Form ---
    const [formData, setFormData] = useState<UserFormData>({
        fullName: '',
        username: '',
        password: '',
        confirmPassword: '',
        roleName: '',
        branch: '',
        isSystemWide: false, 
        phoneNumber: '',
        email: '',
        address: '',
        region: '',
        ward: '',
        birthday: null,
        notes: '',
    });

    // --- State cho UI Controls ---
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [showBirthDatePicker, setShowBirthDatePicker] = useState(false);

    // --- Reset form khi modal mở ---
    useEffect(() => {
        if (isVisible) {
            setFormData({
                fullName: '',
                username: '',
                password: '',
                confirmPassword: '',
                roleName: '',
                branch: '',
                isSystemWide: false,
                phoneNumber: '',
                email: '',
                address: '',
                region: '',
                ward: '',
                birthday: null,
                notes: '',
            });
            setShowPassword(false);
            setShowConfirmPassword(false);
            setShowBirthDatePicker(false);
        }
    }, [isVisible]);

    // --- Handlers ---
    const handleInputChange = (field: keyof UserFormData, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleInternalClose = () => {
        Keyboard.dismiss();
        onClose();
    };

    const handleSave = () => {
        Keyboard.dismiss();
        if (!formData.fullName.trim()) {
            return alert('Vui lòng nhập Tên người dùng.');
        }
        if (!formData.username.trim()) {
            return alert('Vui lòng nhập Tên đăng nhập.');
        }
        if (!formData.password) {
            return alert('Vui lòng nhập Mật khẩu.');
        }
        if (formData.password !== formData.confirmPassword) {
            return alert('Mật khẩu nhập lại không khớp.');
        }
        if (!formData.roleName.trim()) {
            return alert('Vui lòng nhập Vai trò.');
        }
        if (!formData.phoneNumber.trim()) {
            return alert('Vui lòng nhập Điện thoại.');
        }
        // Thêm validation khác nếu cần...

        // Loại bỏ confirmPassword trước khi lưu
        const { confirmPassword, ...dataToSave } = formData;
        onSave(dataToSave);
    };

    // --- Xử lý Date Picker ---
    const onChangeBirthDate = (event: DateTimePickerEvent, date?: Date) => {
        const isIOS = Platform.OS === 'ios';
        if (!isIOS) {
            setShowBirthDatePicker(false);
        }
        if (date && event.type === "set") {
            const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
            handleInputChange('birthday', formattedDate);
        } else {
            if (isIOS) {
                setShowBirthDatePicker(false);
            }
        }
    };

    // --- Helper định dạng ngày hiển thị DD/MM/YYYY ---
    const formatDateForDisplay = (dateString: string | undefined | null): string => {
        if (!dateString) {
            return 'Chọn ngày'; 
        }
        try {
            // Tạo Date object từ YYYY-MM-DD
            const date = new Date(dateString + 'T00:00:00'); 
            if (isNaN(date.getTime())) {
                console.error("Invalid date string provided:", dateString);
                return 'Ngày lỗi';
            }
            const day = String(date.getDate()).padStart(2, '0');
            const month = String(date.getMonth() + 1).padStart(2, '0'); 
            const year = date.getFullYear();
            return `${day}/${month}/${year}`;
        } catch (e) {
            console.error("Error formatting date:", e);
            return 'Ngày lỗi';
        }
    };

    return (
        <RNModal
            transparent={true}
            visible={isVisible}
            onRequestClose={handleInternalClose}
            animationType="fade"
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                style={styles.keyboardAvoidingContainer}
            >
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <View style={styles.modalContent}>

                        {/* === Header === */}
                        <Block className="flex-row items-center justify-between border-b border-gray-200 p-4">
                            <Text type="semiBold18" className="text-lg text-gray-800">
                                Thêm người dùng
                            </Text>
                            <TouchableOpacity onPress={handleInternalClose}>
                                <AntDesign name="close" size={20} color="#6B7280" />
                            </TouchableOpacity>
                        </Block>
                        <ScrollView
                            contentContainerStyle={styles.scrollViewContent}
                            keyboardShouldPersistTaps="handled"
                            showsVerticalScrollIndicator={false}
                        >
                            {/* Layout 2 cột */}
                            <Block className="flex-row gap-x-6">

                                {/* --- Cột Trái --- */}
                                <Block className="flex-1 gap-y-4">
                                    <TextField
                                        label="Tên người dùng *"
                                        value={formData.fullName || ''}
                                        onChangeText={v => handleInputChange('fullName', v)}
                                        placeholder="Nhập tên "
                                        containerClassName="border-b border-blue-500" 
                                        className="input-text"
                                        autoFocus
                                    />
                                    <TextField
                                        label="Tên đăng nhập *"
                                        value={formData.username || ''}
                                        onChangeText={v => handleInputChange('username', v)}
                                        placeholder="Nhập tên "
                                        containerClassName="input-container"
                                        className="input-text"
                                    />
                                    <TextField
                                        label="Mật khẩu *"
                                        value={formData.password || ''}
                                        onChangeText={v => handleInputChange('password', v)}
                                        placeholder="Nhập ..."
                                        secureTextEntry={!showPassword}
                                        containerClassName="input-container"
                                        className="input-text"
                                        renderRightIcon={() => (
                                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                                <Ionicons
                                                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                                                    size={20}
                                                    color="gray"
                                                />
                                            </TouchableOpacity>
                                        )}
                                    />
                                    <TextField
                                        label="Nhập lại mật khẩu *"
                                        value={formData.confirmPassword || ''}
                                        onChangeText={v => handleInputChange('confirmPassword', v)}
                                        placeholder="Nhập ..."
                                        secureTextEntry={!showConfirmPassword}
                                        containerClassName="input-container"
                                        className="input-text"
                                        renderRightIcon={() => (
                                            <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                                                <Ionicons
                                                    name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
                                                    size={20}
                                                    color="gray"
                                                />
                                            </TouchableOpacity>
                                        )}
                                    />
                                    <TextField
                                        label="Vai trò *"
                                        value={formData.roleName || ''}
                                        onChangeText={v => handleInputChange('roleName', v)}
                                        placeholder="Nhập vai trò"
                                        containerClassName="input-container"
                                        className="input-text"
                                    />
                                    <TextField
                                        label="Chi nhánh"
                                        value={formData.branch || ''}
                                        onChangeText={v => handleInputChange('branch', v)}
                                        placeholder="Nhập chi nhánh"
                                        containerClassName="input-container"
                                        className="input-text"
                                    />
                                    <CheckBox
                                        label="Toàn hệ thống"
                                        value={formData.isSystemWide}
                                        onValueChange={() => handleInputChange('isSystemWide', !formData.isSystemWide)}

                                    />

                                    <TextField
                                        label="Điện thoại *"
                                        value={formData.phoneNumber || ''}
                                        onChangeText={v => handleInputChange('phoneNumber', v)}
                                        placeholder="Nhập số điện thoại"
                                        keyboardType="phone-pad"
                                        containerClassName="input-container"
                                        className="input-text"
                                    />
                                </Block>

                                {/* --- Cột Phải --- */}
                                <Block className="flex-1 gap-y-4">
                                    <TextField
                                        label="Email"
                                        value={formData.email || ''}
                                        onChangeText={v => handleInputChange('email', v)}
                                        placeholder="Nhập email"
                                        keyboardType="email-address"
                                        containerClassName="input-container"
                                        className="input-text"
                                    />
                                    <TextField
                                        label="Địa chỉ"
                                        value={formData.address || ''}
                                        onChangeText={v => handleInputChange('address', v)}
                                        placeholder="Nhập địa chỉ"
                                        containerClassName="input-container"
                                        className="input-text"
                                    />
                                    <TextField
                                        label="Khu vực"
                                        value={formData.region || ''}
                                        onChangeText={v => handleInputChange('region', v)}
                                        placeholder="Nhập Tỉnh/TP - Quận/Huyện"
                                        containerClassName="input-container"
                                        className="input-text"
                                    />
                                    <TextField
                                        label="Phường xã"
                                        value={formData.ward || ''}
                                        onChangeText={v => handleInputChange('ward', v)}
                                        placeholder="Nhập Phường/Xã"
                                        containerClassName="input-container"
                                        className="input-text"
                                    />

                                    {/* --- Ngày sinh --- */}
                                    <Block>
                                        {/* Dùng Text component của bạn nếu nó có prop 'type' */}
                                        <Text type='bold12' className="label-text">Ngày sinh</Text>
                                        {/* Hoặc dùng Text chuẩn nếu không có 'type' */}
                                        {/* <Text style={[styles.labelText, {fontWeight: 'bold'}]}>Ngày sinh</Text> */}
                                        <TouchableOpacity
                                            onPress={() => setShowBirthDatePicker(true)}
                                            style={styles.dropdownTrigger}
                                        >
                                            {/* Dùng Text component của bạn */}
                                            <Text
                                                type='bold12'
                                                className={`flex-1 ${formData.birthday ? 'input-text' : 'placeholder-text'}`}
                                            >
                                                {formatDateForDisplay(formData.birthday)}
                                            </Text>
                                            {/* Hoặc Text chuẩn */}
                                            {/* <Text style={[styles.datePickerText, !formData.birthday && styles.placeholderText]}>
                                                {formatDateForDisplay(formData.birthday)}
                                            </Text> */}
                                            <AntDesign name="calendar" size={16} color="#6B7280" />
                                        </TouchableOpacity>
                                    </Block>

                                    {/* --- Ghi chú --- */}
                                    <TextField
                                        label="Ghi chú"
                                        value={formData.notes || ''}
                                        onChangeText={v => handleInputChange('notes', v)}
                                        placeholder="Nhập ghi chú"
                                        multiline
                                        numberOfLines={3} // Gợi ý số dòng hiển thị
                                        containerClassName="input-container"
                                        className="input-text"
                                        style={styles.notesInput} // Style riêng cho textarea
                                    />
                                </Block>
                            </Block>
                        </ScrollView>

                        {/* === Footer === */}
                        <Block className="flex-row justify-end gap-x-3 border-t border-gray-200 p-4">
                            <Button
                                title="Bỏ qua"
                                onTap={handleInternalClose}
                                mode="outlined"
                                buttonClassName="button-secondary" 
                                textClassName="button-secondary-text" 
                            />
                            <Button
                                title="Lưu (F9)"
                                onTap={handleSave}
                                mode="contained"
                                buttonClassName="button-primary" 
                                textClassName="button-primary-text" 
                            />
                        </Block>
                    </View>
                </TouchableWithoutFeedback>
            </KeyboardAvoidingView>

            {showBirthDatePicker && (
                <DateTimePicker
                    testID="birthDatePicker"
                    value={formData.birthday ? new Date(formData.birthday + 'T00:00:00') : new Date()}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onChangeBirthDate}
                />
            )}
        </RNModal>
    );
};

// --- StyleSheet ---
const styles = StyleSheet.create({
    keyboardAvoidingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
        width: Platform.OS === 'web' ? '70%' : '95%',
        maxWidth: 900,
        maxHeight: '90%',
        backgroundColor: 'white',
        borderRadius: 8,
        overflow: 'hidden', 
        display: 'flex',
        flexDirection: 'column',
        elevation: 5, 
        shadowColor: '#000', 
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
    scrollViewContent: {
        padding: 16,
        paddingBottom: 32, 
    },
    'input-text': {
        fontSize: 14,
        color: '#1F2937',
        paddingVertical: Platform.OS === 'ios' ? 10 : 6,
    },
    'input-container': {
        borderBottomWidth: 1,
        borderColor: '#D1D5DB',
    },
    'label-text': {
        fontSize: 12,
        color: '#6B7280',
        marginBottom: 4,
    },
    'placeholder-text': {
        color: '#9CA3AF',
        fontSize: 14,
    },
    dropdownTrigger: {
        height: 40,
        borderBottomWidth: 1,
        borderColor: '#D1D5DB',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 0, 
        justifyContent: 'space-between',
        marginTop: 4, 
    },
    notesInput: {
        minHeight: 80, 
        textAlignVertical: 'top', 
        paddingTop: 8,
        paddingBottom: 8,
    },
});

export default AddUserModal;