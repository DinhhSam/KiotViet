import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    TouchableOpacity,
    FlatList,
    TextInput,
    Keyboard,
    Platform,
} from 'react-native';
import { Text } from '@components';
import { AntDesign, Ionicons } from '@expo/vector-icons';
import { colors } from '@themes';
import clsx from 'clsx';

export interface DropdownItem {
    id: string;
    name: string;
}

interface SearchableDropdownProps {
    label?: string;
    labelClassName?: string;
    placeholder?: string;
    data: DropdownItem[];
    selectedItem?: DropdownItem | null;
    onSelectItem?: (item: DropdownItem | null) => void;
    selectedItems?: DropdownItem[];
    onSelectionChange?: (items: DropdownItem[]) => void;
    multiSelect?: boolean;
    renderListItem?: (item: DropdownItem, isSelected: boolean, onPress: () => void) => React.ReactElement | null;
    renderTag?: (item: DropdownItem, onRemove: () => void) => React.ReactNode;
    keyExtractor?: (item: DropdownItem) => string;
    disabled?: boolean;
    zIndex?: number;
    containerClassName?: string;
    inputContainerClassName?: string;
    textInputClassName?: string;
    dropdownClassName?: string;
    tagsContainerClassName?: string;
    listEmptyComponent?: React.ReactElement | React.ComponentType<any> | null;
}

export const SearchableDropdown: React.FC<SearchableDropdownProps> = ({
    label,
    labelClassName = "text-sm text-gray-700 mb-1", // Màu xám đậm, size nhỏ, margin dưới
    placeholder = "Chọn một mục...",
    data,
    selectedItem,
    onSelectItem,
    selectedItems = [],
    onSelectionChange,
    multiSelect = false,
    renderListItem,
    renderTag,
    keyExtractor = (item) => item.id,
    listEmptyComponent,
    disabled = false,
    zIndex = 1,
    containerClassName,
    inputContainerClassName,
    textInputClassName,
    dropdownClassName,
    tagsContainerClassName,
}) => {
    const [inputValue, setInputValue] = useState('');
    const [isDropdownVisible, setIsDropdownVisible] = useState(false);
    const [filteredData, setFilteredData] = useState<DropdownItem[]>(data);
    const inputRef = useRef<View>(null);

    useEffect(() => {
        if (!inputValue) {
            setFilteredData(data);
        } else {
            setFilteredData(
                data.filter(item =>
                    item.name.toLowerCase().includes(inputValue.toLowerCase())
                )
            );
        }
    }, [inputValue, data]);

    useEffect(() => {
        setFilteredData(data);
    }, [data]);

    const toggleDropdown = () => {
        if (disabled) return;
        if (!isDropdownVisible) {
            Keyboard.dismiss();
        }
        setIsDropdownVisible(!isDropdownVisible);
    };

    const handleItemPress = (item: DropdownItem) => {
        if (multiSelect && onSelectionChange) {
            const isCurrentlySelected = selectedItems.some(si => si.id === item.id);
            const newSelectedItems = isCurrentlySelected
                ? selectedItems.filter(si => si.id !== item.id)
                : [...selectedItems, item];
            onSelectionChange(newSelectedItems);
        } else if (!multiSelect && onSelectItem) {
            onSelectItem(item);
            setInputValue('');
            setIsDropdownVisible(false);
        }
    };

    const handleRemoveTag = (itemToRemove: DropdownItem) => {
        if (multiSelect && onSelectionChange) {
            onSelectionChange(selectedItems.filter(item => item.id !== itemToRemove.id));
        }
    };

    const defaultRenderListItem = (item: DropdownItem, isSelected: boolean, onPress: () => void) => (
        <TouchableOpacity
            className="py-3 px-3 border-b border-gray-100 flex-row justify-between items-center"
            onPress={onPress}
        >
            <Text type='bold12' className="text-sm text-gray-700">{item.name}</Text>
            {isSelected && <AntDesign name="check" size={16} color={colors.green[500]} />}
        </TouchableOpacity>
    );

    const defaultRenderTag = (item: DropdownItem, onRemove: () => void) => (
        <View
            key={item.id}
            className="flex-row items-center bg-blue-500 rounded-full py-1 px-2.5 mr-1.5 mb-1.5"
        >
            <Text type='bold12' className="text-white text-xs mr-1">{item.name}</Text>
            <TouchableOpacity onPress={onRemove}>
                <Ionicons name="close" size={14} color={colors.white} />
            </TouchableOpacity>
        </View>
    );

    return (
        <View className={clsx("relative", containerClassName)} style={{ zIndex }}>
            {label && <Text type='bold12' className={labelClassName}>{label}</Text>}

            {multiSelect && selectedItems.length > 0 && (
                <View className={clsx("flex-row flex-wrap mb-2", tagsContainerClassName)}>
                    {selectedItems.map(item =>
                        renderTag
                            ? renderTag(item, () => handleRemoveTag(item))
                            : defaultRenderTag(item, () => handleRemoveTag(item))
                    )}
                </View>
            )}

            <View ref={inputRef}>
                <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={toggleDropdown}
                    disabled={disabled}
                    className={clsx(
                        "flex-row items-center border border-gray-300 rounded-md bg-white px-3 min-h-[42px]",
                        disabled && "bg-gray-100 opacity-70",
                        inputContainerClassName
                    )}
                >
                    {(!multiSelect && selectedItem && !isDropdownVisible && !inputValue) ? (
                        <Text type='bold12' className={clsx("flex-1 text-sm text-gray-800 py-2.5", textInputClassName)}>
                            {selectedItem.name}
                        </Text>
                    ) : (
                        <TextInput
                            className={clsx(
                                "flex-1 text-sm text-gray-800 h-[40px]",
                                Platform.OS === 'ios' ? "py-0" : "py-0",
                                disabled && "text-gray-400",
                                textInputClassName
                            )}
                            placeholder={(!multiSelect && selectedItem && !inputValue) ? selectedItem.name : placeholder}
                            placeholderTextColor={colors.gray[400]}
                            value={inputValue}
                            onChangeText={setInputValue}
                            onFocus={() => {
                                if (!isDropdownVisible) {
                                    setIsDropdownVisible(true);
                                }
                            }}
                            editable={!disabled}
                        />
                    )}
                    <AntDesign
                        name={isDropdownVisible ? "caretup" : "caretdown"}
                        size={14}
                        color={disabled ? colors.gray[300] : colors.gray[600]}
                        className="ml-2"
                    />
                </TouchableOpacity>
            </View>

            {isDropdownVisible && (
                <View
                    className={clsx(
                        "absolute top-full left-0 right-0 bg-white border border-gray-300 border-t-0 rounded-b-md shadow-lg",
                        dropdownClassName
                    )}
                >
                    <FlatList
                        data={filteredData}
                        keyExtractor={keyExtractor}
                        renderItem={({ item }) => {
                            const isSelected = multiSelect
                                ? selectedItems.some(si => si.id === item.id)
                                : selectedItem?.id === item.id;
                            return renderListItem
                                ? renderListItem(item, isSelected, () => handleItemPress(item))
                                : defaultRenderListItem(item, isSelected, () => handleItemPress(item));
                        }}
                        ListEmptyComponent={listEmptyComponent || (
                            <View className="p-3 items-center">
                                <Text type='bold12' className="text-sm text-gray-500">Không tìm thấy kết quả</Text>
                            </View>
                        )}
                        nestedScrollEnabled={true}
                        keyboardShouldPersistTaps="handled"
                        style={{ maxHeight: 200 }}
                    />
                </View>
            )}
        </View>
    );
};