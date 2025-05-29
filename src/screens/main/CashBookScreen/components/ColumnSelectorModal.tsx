import React from 'react';
import { TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Modal, Block, Text, CheckBox, Button } from '@components'; 
import { colors } from '@themes';
import { Column } from '../types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ColumnSelectorModalProps {
  isVisible: boolean;
  onClose: () => void;
  allPossibleColumns: Column[];
  currentVisibleKeys: string[];
  onVisibilityChange: (key: string, isVisible: boolean) => void;
}

export const ColumnSelectorModal: React.FC<ColumnSelectorModalProps> = ({
  isVisible,
  onClose,
  allPossibleColumns,
  currentVisibleKeys,
  onVisibilityChange,
}) => {
  const selectableColumns = allPossibleColumns.filter(col => col.key !== 'checkbox' && col.key !== 'star');
  const { top } = useSafeAreaInsets();

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      containerStyle={[
          styles.modalContainer,
          { top: top + 50 } 
      ]}
      backdropStyle={styles.backdrop}
    >
      <Block className="bg-white rounded-lg shadow-lg p-4 w-[90vw] max-w-sm">
        {/* Header Modal */}
        <Block className="flex-row justify-between items-center mb-4 pb-2 border-b border-gray-200">
          <Text type="semiBold16" className="text-gray-800">Tùy chọn hiển thị</Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color="#6B7280" />
          </TouchableOpacity>
        </Block>

        {/* Danh sách cột */}
        <ScrollView style={{ maxHeight: 300 }}>
          <Block className="flex-row flex-wrap">
            {selectableColumns.map((col) => (
              <Block key={col.key} className="w-1/2 p-2 flex-row items-center">
                <CheckBox
                  value={currentVisibleKeys.includes(col.key)}
                  onValueChange={(newValue) => {
                      //console.log(`Checkbox ${col.key} changed to:`, newValue); 
                      onVisibilityChange(col.key, newValue);
                  }}
                  color={currentVisibleKeys.includes(col.key) ? colors.primary : undefined}
                />
                 <TouchableOpacity
                    className="ml-2 flex-shrink"
                    onPress={() => onVisibilityChange(col.key, !currentVisibleKeys.includes(col.key))}
                 >
                    <Text type="regular14" numberOfLines={1}>
                      {typeof col.title === 'string' ? col.title : col.key}
                    </Text>
                 </TouchableOpacity>
              </Block>
            ))}
          </Block>
        </ScrollView>
      </Block>
    </Modal>
  );
};


const styles = StyleSheet.create({
  modalContainer: {
    position: 'absolute',
    right: 10,
    alignItems: 'flex-end',
  },
  backdrop: {
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  }
});