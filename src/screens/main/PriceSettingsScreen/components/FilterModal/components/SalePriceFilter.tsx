import React, { useState, useRef } from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { Block, Text, Modal } from '@components';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '@themes';

interface SalePriceFilterProps {
    onFilterChange: (filter: { operator: string; compareValue: string }) => void;
    initialOperator?: string;
    initialCompareValue?: string;
}

export const SalePriceFilter = ({
    onFilterChange,
    initialOperator = '— Giá so sánh —',
    initialCompareValue = '— Giá so sánh —',
}: SalePriceFilterProps) => {
    const [isOperatorModalVisible, setIsOperatorModalVisible] = useState(false);
    const [isCompareValueModalVisible, setIsCompareValueModalVisible] = useState(false);
    const [selectedOperator, setSelectedOperator] = useState<string>(initialOperator || '— Giá so sánh —');
    const [selectedCompareValue, setSelectedCompareValue] = useState<string>(initialCompareValue || '— Giá so sánh —');
    const [operatorBorderColor, setOperatorBorderColor] = useState(colors.black);
    const [compareValueBorderColor, setCompareValueBorderColor] = useState(colors.black);

    const operatorRef = useRef<View>(null);
    const compareValueRef = useRef<View>(null);
    const [operatorPosition, setOperatorPosition] = useState({ x: 0, y: 0, width: 0, height: 0 });
    const [compareValuePosition, setCompareValuePosition] = useState({ x: 0, y: 0, width: 0, height: 0 });

    const operators = ['<', '<=', '=', '>', '>='];
    const compareValues = ['Giá vốn', 'Giá nhập lần cuối'];

    const handleOperatorSelect = (operator: string) => {
        setSelectedOperator(operator);
        setIsOperatorModalVisible(false);
        setOperatorBorderColor(colors.black);
        if (selectedCompareValue !== '— Giá so sánh —') {
            onFilterChange({ operator, compareValue: selectedCompareValue });
        }
    };

    const handleCompareValueSelect = (value: string) => {
        setSelectedCompareValue(value);
        setIsCompareValueModalVisible(false);
        setCompareValueBorderColor(colors.black);
        if (selectedOperator !== '— Giá so sánh —') {
            onFilterChange({ operator: selectedOperator, compareValue: value });
        }
    };

    const measurePosition = (ref: React.RefObject<View>, setPosition: (position: { x: number; y: number; width: number; height: number }) => void) => {
        ref.current?.measureInWindow((x, y, width, height) => {
            setPosition({ x, y, width, height });
        });
    };

    return (
        <Block className="bg-white rounded-lg shadow-md ">
            {/* Tiêu đề */}
            <Block className="px-4 pt-3 pb-1">
                <Text type="regular12" className="text-gray-600 mb-1">Giá bán</Text>
            </Block>
            <Block style={styles.separator} />

            {/* Hai dropdown trên cùng một dòng */}
            <Block className="flex-row items-center justify-between px-4 pb-2">
                {/* Dropdown toán tử */}
                <View ref={operatorRef} style={{ width: '33%' }}>
                    <TouchableOpacity
                        onPress={() => {
                            setIsOperatorModalVisible(true);
                            setOperatorBorderColor(colors.green[500]);
                            measurePosition(operatorRef, setOperatorPosition);
                        }}
                        style={[styles.dropdown, { borderColor: operatorBorderColor }]}
                    >
                        <Text type="regular14" className="text-gray-800">
                            {selectedOperator || '— Giá so sánh —'}
                        </Text>
                        <MaterialCommunityIcons name="chevron-down" size={20} color={colors.gray[600]} />
                    </TouchableOpacity>
                </View>

                {/* Dropdown giá trị so sánh */}
                <View ref={compareValueRef} style={{ width: '66%', marginLeft: 16 }}>
                    <TouchableOpacity
                        onPress={() => {
                            setIsCompareValueModalVisible(true);
                            setCompareValueBorderColor(colors.green[500]);
                            measurePosition(compareValueRef, setCompareValuePosition);
                        }}
                        style={[styles.dropdown, { borderColor: compareValueBorderColor }]}
                    >
                        <Text type="regular14" className="text-gray-800">
                            {selectedCompareValue || '— Giá so sánh —'}
                        </Text>
                        <MaterialCommunityIcons name="chevron-down" size={20} color={colors.gray[600]} />
                    </TouchableOpacity>
                </View>
            </Block>

            {/* Modal chọn toán tử */}
            <Modal
                isVisible={isOperatorModalVisible}
                setIsVisible={setIsOperatorModalVisible}
                position='bottom'
                containerClassName="bg-white rounded-lg p-4 shadow-md"
            >
                <Text type="regular14" className="text-gray-800 mb-2">
                    — Giá so sánh —
                </Text>
                {operators.map((operator) => (
                    <TouchableOpacity
                        key={operator}
                        onPress={() => handleOperatorSelect(operator)}
                        className="py-2 flex-row justify-between items-center"
                    >
                        <Text type="regular14" className="text-gray-800">
                            {operator}
                        </Text>
                        {selectedOperator === operator && (
                            <MaterialCommunityIcons name="check" size={20} color={colors.blue[500]} />
                        )}
                    </TouchableOpacity>
                ))}
            </Modal>

            {/* Modal chọn giá trị so sánh */}
            <Modal
                isVisible={isCompareValueModalVisible}
                setIsVisible={setIsCompareValueModalVisible}
                position='bottom'
                containerClassName="bg-white rounded-lg p-4 shadow-md"
            >
                <Text type="regular14" className="text-gray-800 mb-2">
                    — Giá so sánh —
                </Text>
                {compareValues.map((value) => (
                    <TouchableOpacity
                        key={value}
                        onPress={() => handleCompareValueSelect(value)}
                        className="py-2 flex-row justify-between items-center"
                    >
                        <Text type="regular14" className="text-gray-800">
                            {value}
                        </Text>
                        {selectedCompareValue === value && (
                            <MaterialCommunityIcons name="check" size={20} color={colors.blue[500]} />
                        )}
                    </TouchableOpacity>
                ))}
            </Modal>
            <Block style={[styles.separator, { backgroundColor: colors.black + '40', marginBottom: 20 }]} />
        </Block>
    );
};

const styles = StyleSheet.create({
    separator: {
        height: 1,
        backgroundColor: colors.black + '20',
    },
    dropdown: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 1,
        marginBottom: 15,
    },
});