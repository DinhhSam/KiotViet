// src/screens/.../components/BonusSection.tsx (Ví dụ đường dẫn)
import React from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';
import { Block, Text, TextField } from '@components';
import { colors, spacing } from '@themes';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { EmployeeFormData, BonusTier } from '@screens/main/EmployeeManagement/types/EmployeeTypes';
import { ConfigSection } from './ConfigSection'; // Import ConfigSection

interface BonusSectionProps {
  formData: Pick<EmployeeFormData, 'enableBonus' | 'bonusType' | 'bonusCalculationMethod' | 'bonusTiers'>;
  handleInputChange: (field: keyof EmployeeFormData, value: any) => void;
  onAddBonusTier: () => void;
  onRemoveBonusTier: (id: string) => void;
  onBonusTierChange: (index: number, field: keyof BonusTier, value: string) => void;
  styles: any; // Truyền styles từ component cha hoặc định nghĩa lại ở đây
}

export const BonusSection: React.FC<BonusSectionProps> = ({
  formData,
  handleInputChange,
  onAddBonusTier,
  onRemoveBonusTier,
  onBonusTierChange,
  styles, // Nhận styles
}) => {
  return (
    <ConfigSection
      title="Thưởng"
      description="Thiết lập thưởng theo doanh thu cho nhân viên"
      switchValue={!!formData.enableBonus}
      switchFieldName='enableBonus'
      handleSwitchChange={handleInputChange} // Truyền hàm xử lý switch
      onSwitchToggle={(value) => {
        if (value && (!formData.bonusTiers || formData.bonusTiers.length === 0)) {
          onAddBonusTier();
        }
      }}
    >
      <Block className="gap-y-4">
        {/* Loại thưởng & Hình thức */}
        <Block className="flex-row gap-x-4">
          <Block className="flex-1">
            <Text type="medium14" className="mb-1 text-gray-600">Loại thưởng</Text>
            <TextField
              placeholder="Nhập loại thưởng"
              value={formData.bonusType || ''}
              onChangeText={(text) => handleInputChange('bonusType', text)}
              containerClassName="border-gray-300"
            />
          </Block>
          <Block className="flex-1">
            <Block className="mb-1 flex-row items-center">
              <Text type="medium14" className="mr-1 text-gray-600">Hình thức</Text>
              <TouchableOpacity className="p-0.5">
                <MaterialCommunityIcons name="information-outline" size={spacing.xvi} color={colors.black} />
              </TouchableOpacity>
            </Block>
            <TextField
              placeholder="Nhập hình thức tính"
              value={formData.bonusCalculationMethod || ''}
              onChangeText={(text) => handleInputChange('bonusCalculationMethod', text)}
              containerClassName="border-gray-300"
            />
          </Block>
        </Block>
        {/* Bảng bậc thưởng */}
        <Block className="mt-2 rounded-md border border-gray-200 bg-gray-50">
          <Block className="min-h-10 flex-row items-center rounded-t-md border-b border-gray-200 bg-gray-100 px-3 py-2">
            <Text type="semiBold12" className="flex-1 text-center text-gray-600">Loại hình</Text>
            <Block className="mx-2 flex-1 flex-row items-center justify-center">
              <Text type='bold12' className="mr-1 text-gray-600">Doanh thu thuần (Từ)</Text>
              <MaterialCommunityIcons name="information-outline" size={spacing.xiv} color={colors.black} />
            </Block>
            <Text type="semiBold12" className="flex-1 text-center text-gray-600">Thưởng</Text>
            <View className="w-8" />
          </Block>
          {(formData.bonusTiers || []).map((tier, index) => (
            <Block key={tier.id} className="min-h-11 flex-row items-center border-b border-gray-200 px-3 py-1 last:border-b-0">
              <Block className='mr-2 flex-1'>
                <TextField placeholder="Loại hình..." value={tier.type || ''} onChangeText={(text) => onBonusTierChange(index, 'type', text)} containerClassName="h-9 border-gray-300" className="px-2 text-xs" />
              </Block>
              <Block className="mr-2 flex-1">
                <TextField placeholder="Doanh thu" value={tier.revenueThreshold || ''} onChangeText={(text) => onBonusTierChange(index, 'revenueThreshold', text)} keyboardType="numeric" containerClassName="h-9 border-gray-300" className="px-2 text-xs" />
              </Block>
              <Block className="mr-1 flex-1">
                <TextField placeholder="Thưởng" value={tier.bonusRate || ''} onChangeText={(text) => onBonusTierChange(index, 'bonusRate', text)} keyboardType="default" containerClassName="h-9 border-gray-300" className="px-1 text-xs" />
              </Block>
              <TouchableOpacity onPress={() => onRemoveBonusTier(tier.id)} className="w-8 items-center justify-center">
                <MaterialCommunityIcons name="delete-outline" size={18} color={colors.red[500]} />
              </TouchableOpacity>
            </Block>
          ))}
          <TouchableOpacity onPress={onAddBonusTier} style={styles.addButton}>
            <Text type='bold12' style={styles.addButtonText}>+ Thêm mức thưởng</Text>
          </TouchableOpacity>
        </Block>
      </Block>
    </ConfigSection>
  );
};