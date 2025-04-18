// src/screens/main/PriceSettingsScreen/ColumnVisibilityMenu.tsx
import React from 'react';
import { TouchableOpacity, ScrollView } from 'react-native';
import { Block, Text, CheckBox } from '@components';
import { ColumnDefinition, ColumnKey } from './columns';
import { colors } from '@themes';
import { spacing } from '@themes'; // Import spacing

interface ColumnVisibilityMenuProps {
    allColumns: ColumnDefinition[];
    visibleColumns: Record<ColumnKey, boolean>;
    onToggleColumn: (key: ColumnKey) => void;
    menuStyle?: object;
    itemStyle?: object;
    checkboxStyle?: object; // Prop này giờ không dùng cho CheckBox nhưng có thể dùng cho mục đích khác nếu cần
    textStyle?: object;
}

export const ColumnVisibilityMenu: React.FC<ColumnVisibilityMenuProps> = ({
    allColumns,
    visibleColumns,
    onToggleColumn,
    menuStyle,
    itemStyle,
    checkboxStyle, // Giữ lại prop nếu bạn có thể cần nó cho việc khác, nhưng sẽ không truyền vào CheckBox
    textStyle,
}) => {
    return (
        <Block
            className="absolute right-2 top-10 bg-white rounded-md shadow-lg border border-gray-200 z-10"
            style={[{ maxHeight: 300 }, menuStyle]}
        >
            <ScrollView>
                {allColumns.map((col) => (
                    <TouchableOpacity
                        key={col.key}
                        onPress={() => onToggleColumn(col.key)}
                        style={itemStyle}
                        className="flex-row items-center px-4 py-2 border-b border-gray-100"
                    >
                        <Block className="mr-3">
                            <CheckBox
                                value={visibleColumns[col.key]}
                                onValueChange={() => onToggleColumn(col.key)}
                            />
                        </Block>
                        <Text
                            type="regular14"
                            style={textStyle}
                            className="text-gray-800"
                        >
                            {col.title}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </Block>
    );
};