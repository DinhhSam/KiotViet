import React, { useState, ElementRef, useRef } from 'react';
import {
  TouchableOpacity,
  FlatList,
  ViewStyle,
  TextStyle,
  StyleSheet,
  Dimensions,
  Platform,
} from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Block, Text, Modal, Ripple } from '@components';
import { colors, spacing } from '@themes';
import clsx from 'clsx';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const screenWidth = Dimensions.get('window').width;

interface FilterDropdownProps {
  options: string[];
  selectedValue: string;
  onSelect: (value: string) => void;
  triggerContainerStyle?: ViewStyle;
  triggerTextStyle?: TextStyle;
  dropdownStyle?: ViewStyle;
  optionContainerStyle?: ViewStyle;
  optionTextStyle?: TextStyle;
  iconSize?: number;
  iconColor?: string;
  checkIconSize?: number;
  checkIconColor?: string;
}

export const FilterDropdown: React.FC<FilterDropdownProps> = ({
  options,
  selectedValue, 
  onSelect, 
  triggerContainerStyle,
  triggerTextStyle,
  dropdownStyle,
  optionContainerStyle,
  optionTextStyle,
  iconSize = 14,
  iconColor = colors.black || '#000000',
  checkIconSize = 18,
  checkIconColor = colors.blue[500] || '#3B82F6',
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const insets = useSafeAreaInsets();

  const handleSelectOption = (option: string) => {
    onSelect(option); 
    setIsModalVisible(false); 
  };

  return (
    <Block>
      {/* Nút bấm để mở filter */}
      <TouchableOpacity
        onPress={() => setIsModalVisible(true)}
        className='flex-row items-center p-1'
        style={triggerContainerStyle}
        activeOpacity={0.7}
      >
        {/* Hiển thị giá trị đang được chọn trên nút bấm */}
        <Text type="bold12" className="text-blue-600 mr-1" style={triggerTextStyle}>
          {selectedValue}
        </Text>
        <AntDesign name="down" size={iconSize} color={iconColor} />
      </TouchableOpacity>

      {/* Modal hiển thị danh sách lựa chọn */}
      <Modal
        isVisible={isModalVisible}
        onBackdropPress={() => setIsModalVisible(false)}
        position="top"
        backdropStyle={styles.clearBackdrop}
        containerStyle={[
          styles.dropdownContainerTop,
          { top: insets.top + spacing.vii }, 
          dropdownStyle,
        ]}
      >
        <FlatList
          pointerEvents="auto"
          data={options}
          keyExtractor={(item) => item}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => handleSelectOption(item)} 
              activeOpacity={0.7} 
              className={clsx(
                'h-11 flex-row items-center justify-between px-4',
                optionContainerStyle
              )}
            >
              {/* Text và Icon giữ nguyên */}
              <Text
                type="medium14"
                className={clsx(
                  'flex-1 text-left',
                  selectedValue === item ? 'text-blue-600 font-inter_semibold' : 'text-gray-700',
                  optionTextStyle
                )}
                numberOfLines={1}
              >
                {item}
              </Text>
              {selectedValue === item && (
                <AntDesign name="check" size={checkIconSize} color={checkIconColor} />
              )}
            </TouchableOpacity> 
          )}
          showsVerticalScrollIndicator={false}
          style={styles.flatlistStyle}
        />
      </Modal>
    </Block>
  );
};


const styles = StyleSheet.create({
  clearBackdrop: {
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  dropdownContainerTop: {
    backgroundColor: 'white',
    marginHorizontal: spacing.xvi,
    marginTop: spacing.viii,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 8,
    overflow: 'hidden',
  },
  flatlistStyle: {
    maxHeight: 250,
  }
});