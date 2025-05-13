import React from 'react';
import { StyleSheet } from 'react-native'; 
import { Block, Text, TextField } from '@components';
import { EmployeeFormData } from '@screens/main/EmployeeManagement/types/EmployeeTypes';

interface ContactInfoSectionProps {
    formData: EmployeeFormData;
    handleInputChange: (field: keyof EmployeeFormData, value: any) => void;
}

export const ContactInfoSection: React.FC<ContactInfoSectionProps> = ({
    formData,
    handleInputChange,
}) => {
    return (
        <Block className="mt-6 border-t border-gray-200 pt-4">
            <Text type="semiBold16" className="mb-3 text-gray-700">
                Thông tin liên hệ
            </Text>
            {/* Hàng 1: Địa chỉ & Khu vực */}
            <Block className="flex-row gap-4 mb-4">
                {/* Địa chỉ */}
                <Block className="flex-1">
                    <TextField
                        label="Địa Chỉ"
                        value={formData.address || ''} 
                        onChangeText={(text) => handleInputChange('address', text)}
                        placeholder="Nhập địa chỉ"
                        labelProps={{ className: "text-xs mb-1 text-gray-600" }}
                        containerClassName="border-b border-gray-300 mb-4 px-0"
                        className="bg-transparent px-0 pb-1 text-sm text-gray-800"
                        style={styles.textFieldMinHeight} 
                    />
                </Block>
                {/* Khu vực */}
                <Block className="flex-1">
                     <TextField
                        label="Khu vực"
                        value={formData.area || ''} 
                        onChangeText={(text) => handleInputChange('area', text)}
                        placeholder="Nhập Tỉnh/TP - Quận/Huyện"
                        labelProps={{ className: "text-xs mb-1 text-gray-600" }}
                        containerClassName="border-b border-gray-300 mb-4 px-0"
                        className="bg-transparent px-0 pb-1 text-sm text-gray-800"
                        style={styles.textFieldMinHeight} 
                    />
                </Block>
            </Block>

            {/* Hàng 2: Email & Phường xã */}
            <Block className="flex-row gap-4 mb-4">
                {/* Email */}
                <Block className="flex-1">
                    <TextField
                        label="Email"
                        value={formData.email || ''} 
                        onChangeText={(text) => handleInputChange('email', text)}
                        keyboardType="email-address"
                        placeholder="Nhập email"
                        labelProps={{ className: "text-xs mb-1 text-gray-600" }}
                        containerClassName="border-b border-gray-300 mb-4 px-0"
                        className="bg-transparent px-0 pb-1 text-sm text-gray-800"
                        style={styles.textFieldMinHeight} 
                    />
                </Block>
                {/* Phường xã */}
                <Block className="flex-1">
                    <TextField
                        label="Phường xã"
                        value={formData.ward || ''} 
                        onChangeText={(text) => handleInputChange('ward', text)}
                        placeholder="Nhập Phường/Xã"
                        labelProps={{ className: "text-xs mb-1 text-gray-600" }}
                        containerClassName="border-b border-gray-300 mb-4 px-0"
                        className="bg-transparent px-0 pb-1 text-sm text-gray-800"
                        style={styles.textFieldMinHeight} 
                    />
                </Block>
            </Block>

            {/* Hàng 3: Facebook */}
            <Block className="mb-4">
                <TextField
                    label="Facebook"
                    value={formData.facebook || ''} 
                    onChangeText={(text) => handleInputChange('facebook', text)}
                    placeholder="Nhập link facebook"
                    labelProps={{ className: "text-xs mb-1 text-gray-600" }}
                    containerClassName="border-b border-gray-300 mb-4 px-0" 
                    className="bg-transparent px-0 pb-1 text-sm text-gray-800"
                    style={styles.textFieldMinHeight} 
                />
            </Block>
        </Block>
    );
};

const styles = StyleSheet.create({
     textFieldMinHeight: {
         minHeight: 35
     },
});