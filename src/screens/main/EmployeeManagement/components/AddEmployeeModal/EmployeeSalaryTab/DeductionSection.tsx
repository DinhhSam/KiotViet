// src/screens/.../components/DeductionSection.tsx
import React from 'react';
// --- THÊM StyleSheet ---
import { TouchableOpacity, View, StyleSheet, Platform } from 'react-native'; // Thêm Platform
import { Block, Text, TextField } from '@components';
import { colors, spacing } from '@themes'; // Thêm spacing nếu cần
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
// --- THÊM AntDesign ---
import AntDesign from '@expo/vector-icons/AntDesign';
import { EmployeeFormData, DeductionItem } from '@screens/main/EmployeeManagement/types/EmployeeTypes';
import { ConfigSection } from './ConfigSection';
// Bỏ import TextFieldWithButton

interface DeductionSectionProps {
  formData: Pick<EmployeeFormData, 'enableDeductions' | 'deductions'>;
  handleInputChange: (field: keyof EmployeeFormData, value: any) => void;
  onAddDeduction: () => void;
  onRemoveDeduction: (id: string) => void;
  onDeductionChange: (index: number, field: keyof DeductionItem, value: string) => void;
  // Bỏ styles prop nếu không dùng nữa, hoặc giữ lại nếu style .addButton vẫn cần
  styles?: any;
  onAddNewDeductionType?: () => void;
}

export const DeductionSection: React.FC<DeductionSectionProps> = ({
  formData,
  handleInputChange,
  onAddDeduction,
  onRemoveDeduction,
  onDeductionChange,
  styles: externalStyles, // Đổi tên
  onAddNewDeductionType,
}) => {
  return (
    <ConfigSection
      title="Giảm trừ"
      description="Thiết lập khoản giảm trừ như đi muộn, về sớm, vi phạm nội quy, ..."
      switchValue={!!formData.enableDeductions}
      switchFieldName='enableDeductions'
      handleSwitchChange={handleInputChange}
      onSwitchToggle={(value) => {
        if (value && (!formData.deductions || formData.deductions.length === 0)) {
          onAddDeduction();
        }
      }}
    >
      <Block className="gap-y-4">
         <Block className="mt-2 rounded-md border border-gray-200 bg-gray-50">
           {/* Header */}
           <Block className="min-h-10 flex-row items-center rounded-t-md border-b border-gray-200 bg-gray-100 px-3 py-2">
             <Text type="semiBold12" className="flex-[1.5] text-left text-gray-600">Tên giảm trừ</Text>
             <Text type="semiBold12" className="flex-1 text-center text-gray-600 mx-2">Loại giảm trừ</Text>
             <Text type="semiBold12" className="flex-1 text-center text-gray-600">Khoản giảm trừ</Text>
             <View className="w-8" />
           </Block>

           {/* Các dòng giảm trừ */}
           {(formData.deductions || []).map((item, index) => (
             <Block key={item.id} className="min-h-11 flex-row items-center border-b border-gray-200 px-3 py-1 last:border-b-0">
               {/* --- Cột Tên giảm trừ (ÁP DỤNG STYLE MỚI) --- */}
               <Block className='mr-2 flex-[1.5]'>
                   {/* Container chính cho Input và Icon */}
                   <Block className="flex-row items-end">
                       {/* Wrapper cho TextField */}
                       <Block className="flex-1 mr-1">
                           <TextField
                               value={item.name || ''}
                               onChangeText={(text) => onDeductionChange(index, 'name', text)}
                               placeholder="Nhập..."
                               // Style giống WorkInfoSection
                               containerClassName="border-b border-gray-300 px-0"
                               className="bg-transparent px-0 pb-1 text-xs text-gray-800"
                               style={styles.textFieldStyle}
                           />
                       </Block>
                       {/* Nút "+" - Chỉ hiển thị nếu có handler */}
                       {onAddNewDeductionType && (
                           <TouchableOpacity
                               onPress={onAddNewDeductionType}
                               style={[styles.iconWrapper, styles.plusIconAdjust]}
                           >
                               <AntDesign name="plus" size={18} color="#6B7280" />
                           </TouchableOpacity>
                       )}
                   </Block>
               </Block>

               {/* --- Cột Loại giảm trừ (Giữ nguyên TextField thường) --- */}
               <Block className="mr-2 flex-1">
                 <TextField
                      placeholder="Loại..."
                      value={item.type || ''}
                      onChangeText={(text) => onDeductionChange(index, 'type', text)}
                      containerClassName="h-9 border border-gray-300 rounded" // Style viền bao quanh
                      className="px-2 text-xs"
                  />
               </Block>

               {/* --- Cột Khoản giảm trừ (Giữ nguyên TextField thường) --- */}
               <Block className="mr-1 flex-1">
                 <TextField
                   placeholder="0"
                   value={item.amount || ''}
                   onChangeText={(text) => onDeductionChange(index, 'amount', text)}
                   keyboardType="numeric"
                   containerClassName="h-9 border border-gray-300 rounded" // Style viền bao quanh
                   className="px-1 text-xs"
                 />
               </Block>

               {/* --- Nút xóa (Giữ nguyên) --- */}
               <TouchableOpacity onPress={() => onRemoveDeduction(item.id)} className="w-8 items-center justify-center">
                 <MaterialCommunityIcons name="delete-outline" size={18} color={colors.red[500]} />
               </TouchableOpacity>
             </Block>
           ))}
           {/* Nút Thêm dòng giảm trừ */}
           <TouchableOpacity onPress={onAddDeduction} style={[externalStyles?.addButton, styles.localAddButton]}>
            <Text type='bold12' style={[externalStyles?.addButtonText, styles.localAddButtonText]}>+ Thêm giảm trừ</Text>
           </TouchableOpacity>
         </Block>
      </Block>
    </ConfigSection>
  );
};

// --- THÊM StyleSheet NỘI BỘ CHO SECTION NÀY ---
const styles = StyleSheet.create({
    // Style cho TextField có border dưới
    textFieldStyle: {
       minHeight: 35,
    },
    // Style cơ bản cho khu vực chứa icon
    iconWrapper: {
        paddingHorizontal: 4,
    },
    // Style căn chỉnh vị trí icon "+"
    plusIconAdjust: {
        height: 36, // Nên giống với AllowanceSection
        justifyContent: 'flex-end',
        paddingBottom: Platform.OS === 'ios' ? 6 : 7, // Nên giống với AllowanceSection
    },
     // Style cho nút "+ Thêm giảm trừ" (nếu không dùng style từ props)
    localAddButton: {
        borderWidth: 1,
        borderColor: colors.blue[500],
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 5,
        margin: 8,
        alignItems: 'center',
        borderStyle: 'dashed',
    },
    localAddButtonText: {
        color: colors.blue[500],
        fontSize: 13,
        fontWeight: '500',
    }
});