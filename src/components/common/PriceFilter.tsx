import React, { useState } from 'react';
import { TouchableOpacity } from 'react-native';
import { Block, Text, Modal } from '@components';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing } from '@themes';

interface PriceFilterProps {
  onFilterChange: (filter: { operator: string; compareValue: string }) => void;
}

export const PriceFilter = ({ onFilterChange }: PriceFilterProps) => {
  const [isOperatorModalVisible, setIsOperatorModalVisible] = useState(false);
  const [isCompareValueModalVisible, setIsCompareValueModalVisible] = useState(false);
  const [selectedOperator, setSelectedOperator] = useState('— Giá so sánh —');
  const [selectedCompareValue, setSelectedCompareValue] = useState('— Giá so sánh —');

  // Danh sách toán tử so sánh
  const operators = ['<', '<=', '=', '>', '>='];

  // Danh sách giá trị so sánh
  const compareValues = ['Giá vốn', 'Giá nhập lần cuối'];

  // Xử lý chọn toán tử
  const handleOperatorSelect = (operator: string) => {
    setSelectedOperator(operator);
    setIsOperatorModalVisible(false);
    // Gọi callback để cập nhật bộ lọc
    if (selectedCompareValue !== '— Giá so sánh —') {
      onFilterChange({ operator, compareValue: selectedCompareValue });
    }
  };

  // Xử lý chọn giá trị so sánh
  const handleCompareValueSelect = (value: string) => {
    setSelectedCompareValue(value);
    setIsCompareValueModalVisible(false);
    // Gọi callback để cập nhật bộ lọc
    if (selectedOperator !== '— Giá so sánh —') {
      onFilterChange({ operator: selectedOperator, compareValue: value });
    }
  };

  return (
    <Block className="bg-white p-4 rounded-lg shadow-md">
      {/* Tiêu đề và mũi tên điều hướng */}
      <Block className="flex-row items-center justify-between mb-4">
        <TouchableOpacity>
          <MaterialCommunityIcons name="chevron-left" size={24} color={colors.gray[600]} />
        </TouchableOpacity>
        <Text type="bold16" className="text-gray-800">
          Giá bán
        </Text>
        <TouchableOpacity>
          <MaterialCommunityIcons name="chevron-right" size={24} color={colors.gray[600]} />
        </TouchableOpacity>
      </Block>

      {/* Dropdown chọn toán tử */}
      <Block className="flex-row items-center justify-between mb-2">
        <TouchableOpacity
          onPress={() => setIsOperatorModalVisible(true)}
          className="flex-1 border-b border-green-500 py-2"
        >
          <Text type="regular14" className="text-gray-800">
            {selectedOperator}
          </Text>
        </TouchableOpacity>
      </Block>

      {/* Dropdown chọn giá trị so sánh */}
      <TouchableOpacity
        onPress={() => setIsCompareValueModalVisible(true)}
        className="flex-1 border-b border-gray-300 py-2"
      >
        <Text type="regular14" className="text-gray-800">
          {selectedCompareValue}
        </Text>
      </TouchableOpacity>

      {/* Modal chọn toán tử */}
      <Modal
        isVisible={isOperatorModalVisible}
        setIsVisible={setIsOperatorModalVisible}
        position="center"
        containerClassName="bg-white rounded-lg p-4 w-64"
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
        position="center"
        containerClassName="bg-white rounded-lg p-4 w-64"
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
    </Block>
  );
};