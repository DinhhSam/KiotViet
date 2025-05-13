import React, { useState, useEffect } from 'react';
import {
    Modal,
    View,
    StyleSheet,
    TouchableOpacity,
    Platform,
    KeyboardAvoidingView,
    ScrollView,
    TouchableWithoutFeedback, // Thêm để đóng keyboard
    Keyboard // Thêm để đóng keyboard
} from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
// import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'; // Bỏ nếu không dùng icon nút
import { Block, Text, TextField, Button } from '@components';

// --- RadioButton Component (Giữ nguyên) ---
interface RadioButtonProps { /* ... */ }
const RadioButton: React.FC<RadioButtonProps> = ({ label, selected, onSelect }) => (
    <TouchableOpacity
        onPress={onSelect}
        style={styles.radioButtonContainer}
        activeOpacity={0.7}
    >
        <View style={[styles.radioButton, selected && styles.radioButtonSelected]}>
            {selected && <View style={styles.radioButtonInner} />}
        </View>
        <Text type='bold12' style={styles.radioLabel}>{label}</Text>
    </TouchableOpacity>
);
// --- End RadioButton ---

// --- Định nghĩa kiểu dữ liệu chung cho item lưu ---
export interface GenericItemData {
    name: string;
    description: string;
    status: 'active' | 'inactive';
}

// --- Định nghĩa Props cho Modal chung ---
interface AddGenericItemModalProps {
    visible: boolean;
    itemType: 'position' | 'department'; // Prop mới để xác định loại item
    onClose: () => void;
    onSave: (data: GenericItemData) => void; // Callback với dữ liệu chung
}

export const AddGenericItemModal: React.FC<AddGenericItemModalProps> = ({
    visible,
    itemType, // Nhận prop itemType
    onClose,
    onSave
}) => {
    // Đổi tên state cho phù hợp
    const [itemName, setItemName] = useState('');
    const [description, setDescription] = useState('');
    const [status, setStatus] = useState<'active' | 'inactive'>('active');

    // --- Xác định Texts dựa trên itemType ---
    const modalTitle = itemType === 'position' ? 'Thêm mới Chức danh' : 'Thêm mới Phòng ban';
    const nameLabel = itemType === 'position' ? 'Tên chức danh *' : 'Tên phòng ban *';
    const namePlaceholder = itemType === 'position' ? 'Nhập tên chức danh' : 'Nhập tên phòng ban';
    const validationMessage = `Vui lòng nhập ${itemType === 'position' ? 'Tên chức danh' : 'Tên phòng ban'}.`;

    // Reset form khi modal hiển thị hoặc itemType thay đổi (phòng trường hợp dùng lại modal ngay)
    useEffect(() => {
        if (visible) {
            setItemName('');
            setDescription('');
            setStatus('active');
        }
    }, [visible, itemType]); // Thêm itemType vào dependency

    const handleInternalClose = () => {
        Keyboard.dismiss();
        onClose();
    }

    const handleSave = () => {
        Keyboard.dismiss();
        const trimmedName = itemName.trim();
        if (!trimmedName) {
            alert(validationMessage); // Sử dụng thông báo động
            return;
        }

        const dataToSave: GenericItemData = {
            name: trimmedName,
            description: description.trim(),
            status: status,
        };
        onSave(dataToSave);
        // onClose(); // Nên để component cha gọi onClose sau khi xử lý onSave thành công
    };

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={visible}
            onRequestClose={handleInternalClose}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                style={styles.keyboardAvoidingView}
            >
                {/* Thêm TouchableWithoutFeedback để đóng bàn phím */}
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <View style={styles.modalOverlay}>
                        {/* Dùng View thường thay vì ScrollView nếu nội dung luôn cố định và không dài */}
                        {/* Nếu nội dung có thể dài (ví dụ mô tả dài), giữ ScrollView */}
                        <View style={styles.modalContainer}>
                             {/* --- Header --- */}
                            <Block className="flex-row justify-between items-center pb-3 border-b border-gray-200 mb-5">
                                {/* Tiêu đề động */}
                                <Text type="semiBold18" className="text-gray-800">
                                    {modalTitle}
                                </Text>
                                <TouchableOpacity onPress={handleInternalClose} style={styles.closeButton}>
                                    <AntDesign name="close" size={22} color="#6B7280" />
                                </TouchableOpacity>
                            </Block>

                            {/* --- Form Fields --- */}
                            <Block className="mb-4">
                                <TextField
                                    label={nameLabel} // Nhãn động
                                    value={itemName}
                                    onChangeText={setItemName} // Cập nhật state itemName
                                    placeholder={namePlaceholder} // Placeholder động
                                    labelProps={{ className: "text-xs mb-1 text-gray-600" }}
                                    containerClassName="border-b border-blue-500 px-0" // Ví dụ border xanh khi focus (cần logic focus)
                                    className="bg-transparent px-0 pb-1 text-sm text-gray-800"
                                    style={styles.inputStyle}
                                    autoFocus={true} // Tự động focus vào trường tên khi mở modal
                                />
                            </Block>

                            <Block className="mb-4">
                                <TextField
                                    label="Mô tả" // Mô tả giữ nguyên
                                    value={description}
                                    onChangeText={setDescription}
                                    placeholder="Nhập mô tả (không bắt buộc)"
                                    labelProps={{ className: "text-xs mb-1 text-gray-600" }}
                                    containerClassName="border-b border-gray-300 px-0"
                                    className="bg-transparent px-0 pb-1 text-sm text-gray-800"
                                     style={styles.inputStyle}
                                />
                            </Block>

                            {/* --- Status Radio Buttons --- */}
                            <Block className="mb-6">
                                <Text type="medium14" className="text-xs mb-2 text-gray-600">
                                    Trạng thái
                                </Text>
                                <View style={styles.radioGroup}>
                                    <RadioButton
                                        label="Hoạt động"
                                        selected={status === 'active'}
                                        onSelect={() => setStatus('active')}
                                    />
                                    <RadioButton
                                        label="Ngừng hoạt động"
                                        selected={status === 'inactive'}
                                        onSelect={() => setStatus('inactive')}
                                    />
                                </View>
                            </Block>

                            {/* --- Action Buttons --- */}
                            <Block className="flex-row justify-end gap-x-3 pt-4 border-t border-gray-200">
                                 <TouchableOpacity
                                    onPress={handleInternalClose}
                                    className="px-4 py-2 bg-gray-100 border border-gray-300 rounded" 
                                    activeOpacity={0.7} 
                                >
                                    <Text type='bold12' className="text-gray-700 font-medium text-sm text-center">
                                        Bỏ qua
                                    </Text>
                                </TouchableOpacity>

                                {/* Nút Lưu */}
                                <TouchableOpacity
                                    onPress={handleSave}
                                    className="px-5 py-2 bg-green-600 border border-green-600 rounded" 
                                    activeOpacity={0.7} 
                                >
                                    <Text type='bold12' className="text-white font-medium text-sm text-center" >
                                        Lưu
                                    </Text>
                                </TouchableOpacity>
                            </Block>
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
        </Modal>
    );
};

// --- StyleSheet (Giữ các style cần thiết) ---
const styles = StyleSheet.create({
     keyboardAvoidingView: {
        flex: 1, // Quan trọng cho KAV
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    // Bỏ scrollViewContainer nếu không dùng ScrollView
    modalContainer: {
        width: Platform.OS === 'web' ? 500 : '90%',
        maxWidth: 500,
        backgroundColor: 'white',
        borderRadius: 8,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    closeButton: { padding: 5 },
    inputStyle: { /* ... Giữ nguyên ... */
        minHeight: 35,
        fontSize: 14,
        color: '#1F2937',
        paddingVertical: 0,
        paddingBottom: Platform.OS === 'android' ? 6 : 4,
        paddingTop: Platform.OS === 'android' ? 2 : 4,
    },
    radioGroup: { /* ... Giữ nguyên ... */
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
    },
    // --- Styles for RadioButton (Giữ nguyên) ---
    radioButtonContainer: { /* ... */
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 24,
    },
    radioButton: { /* ... */
        height: 20, width: 20, borderRadius: 10, borderWidth: 2, borderColor: '#6B7280',
        alignItems: 'center', justifyContent: 'center', marginRight: 8,
    },
    radioButtonSelected: { borderColor: '#3B82F6' },
    radioButtonInner: { height: 10, width: 10, borderRadius: 5, backgroundColor: '#3B82F6' },
    radioLabel: { fontSize: 14, color: '#374151' },
});