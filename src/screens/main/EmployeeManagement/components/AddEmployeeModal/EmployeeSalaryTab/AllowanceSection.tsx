/**
 * Ví dụ Đường dẫn: src/screens/main/EmployeeManagement/tabs/components/AllowanceSection.tsx
 */
import React from 'react';
import { TouchableOpacity, View, StyleSheet, Platform  } from 'react-native';
import { Block, Text, TextField } from '@components';
import { colors, spacing } from '@themes';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import AntDesign from '@expo/vector-icons/AntDesign';
import {
    EmployeeFormData,
    AllowanceItem, // Dùng kiểu đã sửa (có allowanceTypeId)
    AllowanceTypeData // Import để lấy tên
} from '@screens/main/EmployeeManagement/types/EmployeeTypes';
import { ConfigSection } from './ConfigSection';

interface AllowanceSectionProps {
  formData: Pick<EmployeeFormData, 'enableAllowances' | 'allowances'>;
  handleInputChange: (field: keyof EmployeeFormData, value: any) => void;
  onAddAllowance: () => void;
  onRemoveAllowance: (id: string) => void;
  /** Hàm cập nhật state formData khi amount hoặc allowanceTypeId thay đổi */
  onAllowanceChange: (index: number, field: keyof AllowanceItem, value: string | null) => void;
  styles?: any;
  /** Hàm mở modal để chọn/tạo Loại Phụ Cấp */
  onAddNewAllowanceType?: (index: number) => void;
  /** Danh sách các Loại Phụ Cấp đã có */
  allowanceTypes?: AllowanceTypeData[];
  /** Thông tin Loại Phụ Cấp vừa lưu từ modal */
  lastSavedAllowanceType?: AllowanceTypeData | null;
}

export const AllowanceSection: React.FC<AllowanceSectionProps> = ({
  formData, handleInputChange, onAddAllowance, onRemoveAllowance, onAllowanceChange,
  styles: externalStyles,
  onAddNewAllowanceType,
  allowanceTypes = [],
  lastSavedAllowanceType,
}) => {

  // --- Hàm lấy tên Loại Phụ Cấp từ ID ---
  const getAllowanceTypeNameById = (id: string | null | undefined): string => {
    if (!id) return '';
    // Ưu tiên 1: Tên vừa lưu
    if (lastSavedAllowanceType && lastSavedAllowanceType.id === id) {
      return lastSavedAllowanceType.name;
    }
    // Ưu tiên 2: Tìm trong danh sách đầy đủ
    const foundType = allowanceTypes.find(type => type.id === id);
    return foundType?.name ?? `ID: ${id}`;
  };

  return (
    <ConfigSection
      title="Phụ cấp"
      description="Thiết lập khoản hỗ trợ làm việc như ăn trưa, đi lại, điện thoại, ..."
      switchValue={!!formData.enableAllowances}
      switchFieldName='enableAllowances'
      handleSwitchChange={handleInputChange}
      onSwitchToggle={(value) => { if (value && !formData.allowances?.length) { onAddAllowance(); } }}
    >
      <Block className="gap-y-4">
        <Block className="mt-2 rounded-md border border-gray-200 bg-gray-50">
          {/* Header */}
          <Block className="min-h-10 flex-row items-center rounded-t-md border-b border-gray-200 bg-gray-100 px-3 py-2">
             <Text type="semiBold12" className="flex-[2] text-left text-gray-600">Tên phụ cấp</Text>
             <Text type="semiBold12" className="flex-1 text-center text-gray-600 ml-2">Số tiền</Text>
             <View style={styles.headerActionSpacer} />
          </Block>

          {/* Các dòng phụ cấp */}
          {(formData.allowances || []).map((item, index) => (
            <Block key={item.id} className="min-h-11 flex-row items-center border-b border-gray-200 px-3 py-1 last:border-b-0">
              {/* --- Cột Tên phụ cấp (Hiển thị tên Loại phụ cấp + Nút "+") --- */}
              <Block className='mr-2 flex-[2]'>
                  <Block className="flex-row items-end">
                      <Block className="flex-1 mr-1">
                          <TextField
                              // Hiển thị tên dựa trên allowanceTypeId
                              value={getAllowanceTypeNameById(item.allowanceTypeId)}
                              placeholder="Chọn loại phụ cấp..."
                              containerClassName="border-b border-gray-300 px-0"
                              className="bg-transparent px-0 pb-1 text-xs text-gray-800"
                              style={styles.textFieldStyle}
                          />
                      </Block>
                      {/* Nút "+" mở modal */}
                      {onAddNewAllowanceType && (
                          <TouchableOpacity
                              onPress={() => onAddNewAllowanceType(index)} // Gọi hàm mở modal với index
                              style={[styles.iconWrapper, styles.plusIconAdjust]}
                              hitSlop={styles.iconHitSlop}
                          >
                              <AntDesign name="plus" size={18} color="#6B7280" />
                          </TouchableOpacity>
                      )}
                  </Block>
              </Block>

              {/* --- Cột Số tiền (Cho phép sửa trực tiếp) --- */}
              <Block className="mr-1 flex-1">
                 <TextField
                    placeholder="Nhập số tiền..."
                    value={item.amount || ''} // Hiển thị amount của dòng AllowanceItem này
                    // --- Quan trọng: Gọi onAllowanceChange để cập nhật amount ---
                    onChangeText={(text) => onAllowanceChange(index, 'amount', text)}
                    keyboardType="numeric"
                    containerClassName="h-9 border border-gray-300 rounded" // Style viền bao quanh
                    className="px-1 text-xs"
                    // editable={true} // Mặc định là true, cho phép nhập liệu
                 />
              </Block>

              {/* --- Nút xóa --- */}
              <TouchableOpacity onPress={() => onRemoveAllowance(item.id)} style={styles.deleteButton}>
                <MaterialCommunityIcons name="delete-outline" size={18} color={colors.red[500]} />
              </TouchableOpacity>
            </Block>
          ))}
          {/* Nút "+ Thêm phụ cấp" */}
           <TouchableOpacity onPress={onAddAllowance} style={[externalStyles?.addButton, styles.localAddButton]}>
            <Text type='bold12' style={[externalStyles?.addButtonText, styles.localAddButtonText]}>+ Thêm phụ cấp</Text>
          </TouchableOpacity>
        </Block>
      </Block>
    </ConfigSection>
  );
};

// --- StyleSheet NỘI BỘ ---
const styles = StyleSheet.create({
    textFieldStyle: { minHeight: 35 },
    iconWrapper: { paddingHorizontal: 4 },
    plusIconAdjust: { height: 36, justifyContent: 'flex-end', paddingBottom: Platform.OS === 'ios' ? 6 : 7 },
    iconHitSlop: { top: 10, bottom: 10, left: 5, right: 5 },
    deleteButton: { width: 32, height: 36, alignItems: 'center', justifyContent: 'center' },
    headerActionSpacer: { width: 32 },
    localAddButton: { borderWidth: 1, borderColor: colors.blue[500], paddingVertical: 8, paddingHorizontal: 12, borderRadius: 5, marginVertical: spacing.sm, marginHorizontal: spacing.sm, alignItems: 'center', borderStyle: 'dashed' },
    localAddButtonText: { color: colors.blue[500], fontSize: 13, fontWeight: '500' }
});