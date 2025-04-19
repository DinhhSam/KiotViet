import React from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { Block, Text } from '@components';
import { Ionicons } from '@expo/vector-icons'; 
import { colors } from '@themes';

export type InventoryStatusType = 'all' | 'below_min' | 'above_max' | 'in_stock' | 'out_of_stock' | null;

// Định nghĩa cấu trúc cho mỗi tùy chọn hiển thị
interface InventoryOption {
    label: string;
    value: InventoryStatusType;
}

// Danh sách các tùy chọn
const inventoryOptions: InventoryOption[] = [
    { label: 'Tất cả', value: 'all' },
    { label: 'Dưới định mức tồn', value: 'below_min' },
    { label: 'Vượt định mức tồn', value: 'above_max' },
    { label: 'Còn hàng trong kho', value: 'in_stock' },
    { label: 'Hết hàng trong kho', value: 'out_of_stock' },
];

// Props cho component
interface InventoryFilterProps {
    currentStatus: InventoryStatusType; 
    onSelectStatus: (status: InventoryStatusType) => void; 
    containerStyle?: ViewStyle;
}

export const InventoryFilter = ({
    currentStatus,
    onSelectStatus,
    containerStyle,
}: InventoryFilterProps) => {

    return (
        // Container chính
        <Block style={[styles.container, containerStyle]}>
            <Block className="px-4 pt-3 pb-1">
                <Text type="regular12" className="text-gray-600 mb-1">Tồn kho</Text>
            </Block>
            <Block style={styles.separator} />
            {inventoryOptions.map((option) => {
                const isSelected = currentStatus === option.value;
                return (
                    
                    <TouchableOpacity
                        key={option.value}
                        style={styles.optionItem}
                        onPress={() => onSelectStatus(option.value)}
                        activeOpacity={0.7}
                    >
                        <Text
                            type={isSelected ? "semiBold14" : "regular14"} 
                            className={`flex-1 ${isSelected ? 'text-gray-900' : 'text-gray-800'}`} 
                        >
                            {option.label}
                        </Text>
                        {isSelected && (
                            <Ionicons name="checkmark" size={20} color={colors.blue[500]} />
                        )}
                    </TouchableOpacity>
                );
            })}
          <Block style={styles.finalSeparator} />
        </Block>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: colors.black + '20', 
        borderRadius: 8, 
        overflow: 'hidden', 
    },
    optionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16, 
        borderBottomWidth: 1,
        borderBottomColor: colors.black + '10', 
    },
    separator: {
        height: 1,
        backgroundColor: colors.black + '20',
    },
    finalSeparator: {
        height: 1,
        backgroundColor: colors.black + '20',
        marginBottom: 10,
    },
});