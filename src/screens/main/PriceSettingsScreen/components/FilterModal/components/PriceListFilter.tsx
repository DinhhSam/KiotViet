import React, { useState, useEffect } from 'react';
import { TouchableOpacity, ViewStyle, StyleSheet } from 'react-native';
import { Block, Text, TextField } from '@components';
import { AntDesign, Ionicons } from '@expo/vector-icons';
import { colors } from '@themes';

export interface PriceList {
    id: string;
    name: string;
}

interface PriceListSelectorProps {
    initialSelectedPriceList?: PriceList | null;
    availablePriceLists: PriceList[];
    onSelectPriceList: (priceList: PriceList | null) => void;
    containerStyle?: ViewStyle;
    labelStyle?: ViewStyle;
    onAddPress?: () => void;
}

export const PriceListSelector = ({
    initialSelectedPriceList = null,
    availablePriceLists,
    onSelectPriceList,
    containerStyle,
    labelStyle,
    onAddPress,
}: PriceListSelectorProps) => {
    const [selectedPriceList, setSelectedPriceList] = useState<PriceList | null>(initialSelectedPriceList);
    const [isFocused, setIsFocused] = useState(false);
    const [isDropdownVisible, setIsDropdownVisible] = useState(false);
    const [searchText, setSearchText] = useState('');
    const currentSelectionName = initialSelectedPriceList?.name || 'Chọn bảng giá';

    useEffect(() => {
    }, [selectedPriceList]);

    const filteredPriceLists = availablePriceLists.filter(pl =>
        pl.name.toLowerCase().includes(searchText.toLowerCase())
    );

    const handleSelect = (priceList: PriceList) => {
        setSelectedPriceList(priceList);
        onSelectPriceList(priceList);
        setIsDropdownVisible(false);
        setIsFocused(false);
        setSearchText('');
    };

    const handleRemoveSelection = () => {
        setSelectedPriceList(null);
        onSelectPriceList(null);
        setSearchText('');
        setIsFocused(false);
    };

    const handlePressInputArea = () => {
        setIsDropdownVisible(true);
        setIsFocused(true);
    };

    const handleBlurInput = () => {
        setIsFocused(false);
        setTimeout(() => {
            if (isDropdownVisible && !selectedPriceList) {
                setIsDropdownVisible(false);
            }
        }, 150);
    };

    return (
        // *** Container chính với nền trắng***
        <Block className="bg-white rounded-lg " style={containerStyle}>
            <Block className="flex-row items-center justify-between mb-1 px-4 px-4 pt-3 pb-1">
                <Text type="regular14" className="text-gray-600" >
                    Bảng giá
                </Text>
                <TouchableOpacity onPress={onAddPress} className="p-1">
                    <AntDesign name="pluscircleo" size={22} />
                </TouchableOpacity>

            </Block>

            <Block style={styles.separator} />

            {/* Khu vực hiển thị Tag hoặc Input */}
            <Block className="mt-2">
                {selectedPriceList ? (
                    // --- Hiển thị Tag khi đã chọn ---
                    <Block>
                        <TouchableOpacity
                            onPress={handleRemoveSelection}
                            style={styles.selectedTag}
                        >
                            <Text type="regular14" style={styles.selectedTagText}>
                                {selectedPriceList.name}
                            </Text>
                            <Ionicons name="close-outline" size={50} color={colors.black + '80'} style={styles.removeIcon} />
                        </TouchableOpacity>
                        {/* Border dưới Tag  */}
                        <Block style={styles.separator} />
                    </Block>
                ) : (
                    // --- Hiển thị Input khi chưa chọn ---
                    <Block>
                        <TouchableOpacity onPress={handlePressInputArea} activeOpacity={1}>
                            <Block className="px-4 pb-5">
                                <TextField
                                    placeholder="Chọn bảng giá..."
                                    value={searchText}
                                    onChangeText={(text) => {
                                        setSearchText(text);
                                        if (!isDropdownVisible) {
                                            setIsDropdownVisible(true);
                                            setIsFocused(true);
                                        }
                                    }}
                                    onFocus={handlePressInputArea}
                                    onBlur={handleBlurInput}
                                    editable={!selectedPriceList}
                                    pointerEvents={isDropdownVisible ? 'none' : 'auto'}
                                    containerClassName="border-0 p-0"
                                    className="h-10 text-sm"
                                />
                                <Block style={[styles.separator, isFocused && styles.separatorFocused]} />
                            </Block>

                        </TouchableOpacity>

                        {/* Dropdown danh sách bảng giá */}
                        {isDropdownVisible && (
                            <Block style={styles.dropdownContainer}>
                                {filteredPriceLists.length > 0 ? (
                                    filteredPriceLists.map((item) => (
                                        <TouchableOpacity
                                            key={item.id}
                                            style={styles.dropdownItem}
                                            onPress={() => handleSelect(item)}
                                        >
                                            <Text type="regular14">{item.name}</Text>
                                        </TouchableOpacity>
                                    ))
                                ) : (
                                    <Block style={styles.dropdownItem}>
                                        <Text type="regular14" className="text-gray-500">Không tìm thấy</Text>
                                    </Block>
                                )}
                                {/* Nút đóng dropdown nếu cần */}
                                <TouchableOpacity
                                    style={[styles.dropdownItem, { alignItems: 'center' }]}
                                    onPress={() => { setIsDropdownVisible(false); setIsFocused(false) }}
                                >
                                    <Text type="medium14" className="text-red-500">Đóng</Text>
                                </TouchableOpacity>
                            </Block>
                        )}
                    </Block>
                )}
            </Block>
            <Block style={[styles.separator, { backgroundColor: colors.black + '40', marginBottom: 10 }]} />
        </Block>
    );
};

const styles = StyleSheet.create({
    separator: {
        height: 1,
        backgroundColor: colors.black + '20',
    },
    separatorFocused: {
        backgroundColor: '#22c55e',
    },
    selectedTag: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.black + '10',
        borderRadius: 4,
        paddingVertical: 4,
        paddingHorizontal: 8,
        alignSelf: 'flex-start',
    },
    selectedTagText: {
        marginRight: 4,
        fontSize: 14,
    },
    removeIcon: {
        marginLeft: 4,
    },
    dropdownContainer: {
        left: 0,
        right: 0,
        maxHeight: 200,
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: colors.black + '20',
        borderRadius: 4,
        marginTop: 5,
        zIndex: 10,
    },
    dropdownItem: {
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.black + '10',
    },
});