import React, { useState, useEffect } from 'react';
import { TouchableOpacity, ScrollView, StyleSheet, Keyboard } from 'react-native';
import { AntDesign, MaterialCommunityIcons } from '@expo/vector-icons';
import clsx from 'clsx';

import { Block, Text, TextField, Modal } from '@components';
import { colors, spacing, metrics } from '@themes';

// Định nghĩa các giá trị trạng thái
export type BranchStatusFilter = 'all' | 'active' | 'inactive';

interface BranchFilterModalProps {
  isVisible: boolean;
  onClose: () => void;
  onApply: (status: BranchStatusFilter, pageSize: number) => void;
  initialStatus: BranchStatusFilter;
  initialPageSize: number;
}

// Component Radio Button
const RadioButton: React.FC<{
  label: string;
  selected: boolean;
  onPress: () => void;
}> = ({ label, selected, onPress }) => (
  <TouchableOpacity onPress={onPress} className="flex-row items-center py-2 mb-1">
    <MaterialCommunityIcons
      name={selected ? 'radiobox-marked' : 'radiobox-blank'}
      size={spacing.xxiv}
      color={selected ? colors.primary : colors.black}
      className="mr-3"
    />
    <Text type="regular14" className="text-gray-800">{label}</Text>
  </TouchableOpacity>
);

export const BranchFilterModal: React.FC<BranchFilterModalProps> = ({
  isVisible,
  onClose,
  onApply,
  initialStatus,
  initialPageSize,
}) => {
  const [selectedStatus, setSelectedStatus] = useState<BranchStatusFilter>(initialStatus);
  const [pageSizeInput, setPageSizeInput] = useState<string>(initialPageSize.toString());

  useEffect(() => {
    if (isVisible) {
      setSelectedStatus(initialStatus);
      setPageSizeInput(initialPageSize.toString());
    }
  }, [isVisible, initialStatus, initialPageSize]);

  const handleApplyFilters = () => {
    Keyboard.dismiss();
    const newPageSize = parseInt(pageSizeInput, 10);
    if (isNaN(newPageSize) || newPageSize <= 0) {
      alert('Số bản ghi phải là một số dương.');
      return;
    }
    //console.log('Applying filters - Status:', selectedStatus, 'Page Size:', newPageSize);
    onApply(selectedStatus, newPageSize);
    onClose();
  };

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      position="top"
      containerStyle={styles.modalContainer}
    >
      {/* Container chính của nội dung modal */}
      <Block className="bg-white rounded-lg overflow-hidden shadow-lg w-full">
        {/* Header Modal */}
        <Block className="flex-row justify-between items-center p-4 border-b border-gray-200">
          <Text type="semiBold16" className="text-gray-800">Lọc Chi nhánh</Text>
          <TouchableOpacity onPress={onClose} className="p-1">
            <AntDesign name="close" size={spacing.xx} color={colors.black} />
          </TouchableOpacity>
        </Block>

        {/* Phần nội dung có thể cuộn */}
        <ScrollView contentContainerStyle={{ padding: spacing.xvi }}>
          {/* Phần lọc Trạng thái */}
          <Block className="mb-5">
            <Text type="medium14" className="text-gray-500 mb-2">Trạng thái</Text>
            <RadioButton
              label="Tất cả"
              selected={selectedStatus === 'all'}
              onPress={() => setSelectedStatus('all')}
            />
            <RadioButton
              label="Đang hoạt động"
              selected={selectedStatus === 'active'}
              onPress={() => setSelectedStatus('active')}
            />
            <RadioButton
              label="Ngừng hoạt động"
              selected={selectedStatus === 'inactive'}
              onPress={() => setSelectedStatus('inactive')}
            />
          </Block>

          <Block className="h-px bg-gray-200 my-4" />

          {/* Phần Số bản ghi */}
          <Block className="mb-4">
            <Text type="medium14" className="text-gray-500 mb-2">Số bản ghi:</Text>
            <TextField
              value={pageSizeInput}
              onChangeText={setPageSizeInput}
              placeholder="Nhập số bản ghi mỗi trang"
              keyboardType="number-pad"
              containerClassName="border border-gray-300 rounded-md h-10"
              className="text-sm"
            />
          </Block>
        </ScrollView>

        {/* Footer Modal */}
        <Block className="p-4 border-t border-gray-200 bg-gray-50">
          <TouchableOpacity
            onPress={handleApplyFilters}
            style={styles.applyButton}
          >
            <Text type="medium14" className="text-white">Hoàn tất</Text>
          </TouchableOpacity>
        </Block>
      </Block>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    position: 'absolute',
    top: 60,
    zIndex: 20,
    marginHorizontal: 10,
    alignItems: 'flex-end',
    margin: 0,
  },
  applyButton: {
    backgroundColor: colors.green[500],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    paddingVertical: 10,
  },
});