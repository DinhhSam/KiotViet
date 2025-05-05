import React, { useState, useEffect } from 'react';
import { TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native'; 
import { AntDesign, MaterialCommunityIcons } from '@expo/vector-icons';

import { Block, Text, TextField, Button, Modal } from '@components';
import { colors, spacing, metrics } from '@themes'; 


export interface BranchUser {
    userId: string;
    fullName: string;
    username: string;
    role: string;
  }
// Interface BranchData 
export interface BranchData {
    id?: string;
    branchName: string;
    phone1: string;
    phone2?: string;
    email?: string;
    address: string;
    area?: string;
    ward?: string;
    users?: BranchUser[];
}

interface AddEditBranchModalProps {
    isVisible: boolean;
    onClose: () => void;
    onSave: (data: BranchData) => void;
    initialData?: BranchData | null;
}

export const AddEditBranchModal: React.FC<AddEditBranchModalProps> = ({
    isVisible,
    onClose,
    onSave,
    initialData,
}) => {
    // State 
    const [branchName, setBranchName] = useState('');
    const [phone1, setPhone1] = useState('');
    const [phone2, setPhone2] = useState('');
    const [email, setEmail] = useState('');
    const [address, setAddress] = useState('');
    const [area, setArea] = useState('');
    const [ward, setWard] = useState('');
    const [phone1IsDefault, setPhone1IsDefault] = useState(true);
    const [phone2IsDefault, setPhone2IsDefault] = useState(false);

    // useEffect 
    useEffect(() => {
        if (initialData) {
            setBranchName(initialData.branchName || '');
            setPhone1(initialData.phone1 || '');
            setPhone2(initialData.phone2 || '');
            setEmail(initialData.email || '');
            setAddress(initialData.address || '');
            setArea(initialData.area || '');
            setWard(initialData.ward || '');
        } else {
            setBranchName('');
            setPhone1('');
            setPhone2('');
            setEmail('');
            setAddress('');
            setArea('');
            setWard('');
            setPhone1IsDefault(true);
            setPhone2IsDefault(false);
        }
    }, [initialData, isVisible]);

    // handleSavePress 
    const handleSavePress = () => {
        const dataToSave: BranchData = {
            id: initialData?.id,
            branchName, phone1, phone2, email, address, area, ward,
        };
        onSave(dataToSave);
        onClose();
    };

    // handleSetDefaultPhone
    const handleSetDefaultPhone = (phoneIndex: 1 | 2) => {
        if (phoneIndex === 1) {
            setPhone1IsDefault(true);
            setPhone2IsDefault(false);
        } else {
            setPhone1IsDefault(false);
            setPhone2IsDefault(true);
        }
    };

    // renderPhoneInput 
    const renderPhoneInput = (
        value: string, onChangeText: (text: string) => void, isDefault: boolean,
        onSetDefault: () => void, placeholder: string
    ) => (
        <Block className="flex-row items-center mb-3">
            <TouchableOpacity onPress={onSetDefault} className="p-1 mr-2">
                <MaterialCommunityIcons
                    name={isDefault ? "checkbox-marked" : "checkbox-blank-outline"}
                    size={spacing.xx}
                    color={isDefault ? colors.primary : colors.black}
                />
            </TouchableOpacity>
            <AntDesign name="down" size={spacing.xii} color={colors.black} className="mr-2" />
            <Block className="flex-1 border-b border-gray-300">
                <TextField
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    keyboardType="phone-pad"
                    className="text-sm py-1"
                    containerClassName="border-0 h-8"
                />
            </Block>
        </Block>
    );

    return (
        <Modal
            isVisible={isVisible}
            onBackdropPress={onClose}
            position="center"
            containerStyle={styles.modalContainer}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                style={styles.keyboardAvoidingView}
            >
                <Block className="bg-white rounded-lg overflow-hidden shadow-lg" style={styles.contentBlock}>
                    {/* Header Modal */}
                    <Block className="flex-row justify-between items-center p-4 border-b border-gray-200 bg-gray-50">
                        <Text type="semiBold16" className="text-gray-800">
                            {initialData ? 'Sửa Chi nhánh' : 'Thêm Chi nhánh'}
                        </Text>
                        <TouchableOpacity onPress={onClose} className="p-1">
                            <AntDesign name="close" size={spacing.xx} color={colors.black} />
                        </TouchableOpacity>
                    </Block>

                    {/* Nội dung form - cho phép cuộn*/}
                    <ScrollView
                        contentContainerStyle={{ padding: spacing.xvi }}
                        keyboardShouldPersistTaps="handled">
                        <Block className="mb-4">
                            <Text type="medium14" className="mb-1 text-gray-600">
                                Tên chi nhánh <Text type='bold12' className="text-red-500">*</Text>
                            </Text>
                            <TextField
                                value={branchName}
                                onChangeText={setBranchName}
                                placeholder="Nhập tên chi nhánh"
                                containerClassName="border border-gray-300 rounded-md h-10"
                                className="text-sm"
                            />
                        </Block>

                        {/* Điện thoại */}
                        <Block className="mb-4">
                            <Text type="medium14" className="mb-2 text-gray-600">Điện thoại</Text>
                            {renderPhoneInput(phone1, setPhone1, phone1IsDefault, () => handleSetDefaultPhone(1), "Số điện thoại 1")}
                            {renderPhoneInput(phone2, setPhone2, phone2IsDefault, () => handleSetDefaultPhone(2), "Số điện thoại 2 (nếu có)")}
                        </Block>

                        {/* Email */}
                        <Block className="mb-4">
                            <Block className="flex-row items-center mb-1">
                                <Text type="medium14" className="text-gray-600 mr-1">Email</Text>
                                <TouchableOpacity onPress={() => alert('Thông tin về Email')}>
                                    <AntDesign name="infocirlceo" size={spacing.xvi} color={colors.black} />
                                </TouchableOpacity>
                            </Block>
                            <TextField
                                value={email}
                                onChangeText={setEmail}
                                placeholder="Nhập email (không bắt buộc)"
                                keyboardType="email-address"
                                containerClassName="border border-gray-300 rounded-md h-10"
                                className="text-sm"
                            />
                        </Block>

                        {/* Đường phân cách */}
                        <Block className="border-t border-gray-200 my-4" />

                        {/* Địa chỉ */}
                        <Block className="mb-4">
                            <Block className="flex-row items-center mb-1">
                                <Text type="medium14" className="text-gray-600 mr-1">Địa chỉ</Text>
                                <TouchableOpacity onPress={() => alert('Thông tin về Địa chỉ')}>
                                    <AntDesign name="infocirlceo" size={spacing.xvi} color={colors.black} />
                                </TouchableOpacity>
                            </Block>
                            <TextField
                                value={address}
                                onChangeText={setAddress}
                                placeholder="Nhập địa chỉ chi nhánh"
                                containerClassName="border border-gray-300 rounded-md h-10"
                                className="text-sm"
                            />
                        </Block>

                        {/* Khu vực */}
                        <Block className="mb-4">
                            <Text type="medium14" className="mb-1 text-gray-600">Khu vực</Text>
                            <TextField
                                value={area}
                                onChangeText={setArea}
                                placeholder="Chọn Tỉnh/TP - Quận/Huyện"
                                containerClassName="border border-gray-300 rounded-md h-10"
                                className="text-sm"
                                leftIcon={<AntDesign name="search1" size={spacing.xvi} color={colors.black} />}
                            />
                        </Block>

                        {/* Phường xã */}
                        <Block className="mb-4">
                            <Text type="medium14" className="mb-1 text-gray-600">Phường xã</Text>
                            <TextField
                                value={ward}
                                onChangeText={setWard}
                                placeholder="Chọn Phường/Xã"
                                containerClassName="border border-gray-300 rounded-md h-10"
                                className="text-sm"
                                leftIcon={<AntDesign name="search1" size={spacing.xvi} color={colors.black} />}
                            />
                        </Block>

                    </ScrollView>

                    <Block className="p-4 border-t border-gray-200 gap-y-3 bg-gray-50">
                        {/* Nút Lưu */}
                        <Button
                            onTap={handleSavePress}
                            buttonClassName="bg-green-500 flex-col items-center justify-center rounded-md py-2"
                        >
                            <Text type="medium14" className="mt-1 text-white">
                                Lưu (F9)
                            </Text>
                        </Button>

                        {/* Nút Bỏ qua */}
                        <Button
                            onTap={onClose}
                            // Tương tự nút Lưu
                            buttonClassName="bg-gray-500 flex-col items-center justify-center rounded-md py-2"
                        >
                            <Text type="medium14" className="mt-1 text-white">
                                Bỏ qua
                            </Text>
                        </Button>
                    </Block>
                </Block>
            </KeyboardAvoidingView>
        </Modal>
    );
};

// --- THÊM STYLESHEET ---
const styles = StyleSheet.create({
    keyboardAvoidingView: {
        maxHeight: '85%', // Giới hạn chiều cao tối đa

    },
    contentBlock: {
        width: metrics.WIDTH * 0.9,
    },
    modalContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: spacing.xvi,
        paddingVertical: 30,
    },
});