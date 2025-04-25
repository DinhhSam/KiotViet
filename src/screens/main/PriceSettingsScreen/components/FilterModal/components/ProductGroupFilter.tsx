import React, { useState, useMemo } from 'react';
import { ScrollView, TouchableOpacity, StyleSheet, TextInput, ViewStyle } from 'react-native';
import { Block, Text, TextField, CheckBox } from '@components'; 
import { AntDesign, Ionicons } from '@expo/vector-icons'; 
import { colors } from '@themes';

export interface ProductGroup {
    id: string;
    name: string;
}

export interface ProductGroupFilterProps {
    availableGroups: ProductGroup[];
    selectedGroupId: string | null;
    onSelectionChange: (selectedId: string | null) => void; // Callback trả về ID hoặc null
    containerStyle?: ViewStyle;
}

export const ProductGroupFilter = ({
    availableGroups,
    selectedGroupId, 
    onSelectionChange,
    containerStyle 
}: ProductGroupFilterProps) => {
    const [searchText, setSearchText] = useState('');
    const [isSearchFocused, setIsSearchFocused] = useState(false);

    // Trạng thái "Tất cả" được xác định bằng selectedGroupId === null
    const isAllSelected = selectedGroupId === null;

    const filteredGroups = useMemo(() => {
        const searchLower = searchText.toLowerCase().trim();
        if (!searchLower) {
            return availableGroups;
        }
        return availableGroups.filter(group =>
            (group.name ?? '').toLowerCase().includes(searchLower)
        );
    }, [availableGroups, searchText]);

    // Xử lý khi chọn "Tất cả" hoặc một nhóm cụ thể
    const handleSelectGroup = (groupId: string | null) => {
        onSelectionChange(groupId);
    };

    return (
        // *** Container với nền trắng ***
        <Block style={[styles.container, containerStyle]}>
            <Block className="px-4 pt-3 pb-1">
                 <Text type="regular12" className="text-gray-600 mb-1">Nhóm hàng</Text>
             </Block>
             <Block style={styles.separator} />
            <Block className="px-4 pt-2 pb-1">
                <Block className="flex-row items-center">
                    <AntDesign name="search1" size={18} color={colors.black + '60'} style={styles.searchIcon} />
                    <TextInput
                        style={[styles.searchInput, isSearchFocused && styles.searchInputFocused]}
                        placeholder="Tìm kiếm nhóm hàng"
                        placeholderTextColor={colors.black + '60'}
                        value={searchText}
                        onChangeText={setSearchText}
                        onFocus={() => setIsSearchFocused(true)}
                        onBlur={() => setIsSearchFocused(false)}
                    />
                </Block>
                <Block style={[styles.separator, isSearchFocused && styles.separatorFocused]} />
            </Block>

            {/* Danh sách nhóm hàng: Giới hạn chiều cao và cho phép cuộn */}
            <Block >
                <TouchableOpacity
                    style={[
                        styles.groupItem,
                        isAllSelected && styles.groupItemSelected 
                    ]}
                    onPress={() => handleSelectGroup(null)} 
                    activeOpacity={0.7}
                >
                    <Text
                        type={isAllSelected ? "semiBold14" : "regular14"} 
                        className={`flex-1 ${isAllSelected ? 'text-gray-900' : 'text-gray-800'}`} 
                    >
                        Tất cả
                    </Text>
                </TouchableOpacity>

                {/* Danh sách các nhóm hàng cụ thể */}
                {filteredGroups.map((group) => {
                    const isSelected = selectedGroupId === group.id;
                    return (
                        <TouchableOpacity
                            key={group.id}
                            style={[
                                styles.groupItem,
                                isSelected && styles.groupItemSelected 
                            ]}
                            onPress={() => handleSelectGroup(group.id)}
                            activeOpacity={0.7}
                        >
                            <Text
                                type={isSelected ? "semiBold14" : "regular14"} 
                                className={`flex-1 ${isSelected ? 'text-gray-900' : 'text-gray-800'}`} 
                            >
                                {group.name ?? 'N/A'}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
                {filteredGroups.length === 0 && searchText !== '' && (
                    <Block className="items-center py-4 px-4">
                        <Text type="regular14" className="text-gray-500">Không tìm thấy nhóm hàng</Text>
                    </Block>
                )}
            </Block>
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
    groupItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12, 
        paddingHorizontal: 16, 
        backgroundColor: 'white', 
    },
    groupItemSelected: {
        backgroundColor: colors.black + '10', 
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        height: 40,
        fontSize: 14,
        color: colors.black,
        paddingVertical: 0,
    },
    searchInputFocused: {
    },
    separator: {
        height: 1,
        backgroundColor: colors.black + '20',
    },
    separatorFocused: {
        backgroundColor: '#22c55e', 
    },
    finalSeparator: {
        height: 1,
        backgroundColor: colors.black + '20',
        marginBottom: 10,
    },
});