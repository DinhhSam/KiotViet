
import React, { ReactNode } from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { Block, Text, Switch, TextField, Button } from '@components';
import { colors, spacing } from '@themes';
import { EmployeeFormData, BonusTier } from '../../types/EmployeeTypes';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';



interface EmployeeSalaryTabProps {
  formData: EmployeeFormData;
  handleInputChange: (field: keyof EmployeeFormData, value: any) => void;
  onOpenSalaryTypePicker: () => void;
  onOpenSalaryTemplatePicker: () => void;
  onOpenBonusTypePicker: () => void;
  onOpenBonusCalcMethodPicker: () => void;
  onAddBonusTier: () => void;
  onRemoveBonusTier: (id: string) => void;
  onBonusTierChange: (index: number, field: keyof BonusTier, value: string) => void;
}

export const EmployeeSalaryTab: React.FC<EmployeeSalaryTabProps> = ({
  formData,
  handleInputChange,
  onOpenSalaryTypePicker,
  onOpenSalaryTemplatePicker,
  onOpenBonusTypePicker,
  onOpenBonusCalcMethodPicker,
  onAddBonusTier,
  onRemoveBonusTier,
  onBonusTierChange,
}) => {

  // --- Component Card chung cho các mục có Switch ---
  const ConfigSection: React.FC<{
    title: string;
    description: string;
    switchValue: boolean;
    switchFieldName: keyof EmployeeFormData;
    children?: React.ReactNode;
  }> = ({ title, description, switchValue, switchFieldName, children }) => (
    <Block className="bg-white rounded-lg shadow-sm overflow-hidden">
      {/* Phần Header của Card */}
      <Block className="p-4 flex-row items-center justify-between border-b border-gray-100">
        <Block className="flex-1 mr-4">
          <Text type="semiBold14" className="text-gray-800 mb-1">{title}</Text>
          <Text type="regular12" className="text-gray-500">{description}</Text>
        </Block>
        <Switch
          mode="withoutText"
          value={switchValue}
          onValueChange={(value) => handleInputChange(switchFieldName, value)}
          trackColor={{ false: '#E5E7EB', true: colors.blue[500] }}
          thumbColor={switchValue ? '#f4f3f4' : '#f4f3f4'}
          ios_backgroundColor="#E5E7EB"
        />
      </Block>
      {/* Phần nội dung chi tiết (chỉ hiển thị khi switch bật) */}
      {switchValue && children && (
        <Block className="p-4 border-t border-gray-100">
          {children}
        </Block>
      )}
    </Block>
  );

  // --- Component Giả lập Dropdown ---
  const DropdownPlaceholder: React.FC<{
    label?: string;
    value: string | null | undefined;
    placeholder: string;
    onPress: () => void;
    infoIcon?: boolean;
    containerClassName?: string;
    labelClassName?: string;
    inputClassName?: string;
    layout?: 'row' | 'column';
    inputContainerClassName?: string;
  }> = ({ label, value, placeholder, onPress, infoIcon, containerClassName = "", labelClassName = "", inputClassName = "",
    layout = 'row',
    inputContainerClassName = ""
  }) => (
      <Block className={`${layout === 'column' ? 'flex-col items-start' : 'flex-row items-center'} ${containerClassName}`}>
        {label && (
          <Block className={`flex-row items-center ${layout === 'column' ? 'mb-1' : 'mr-1'} ${labelClassName}`}>
            <Text type="medium14" className="text-gray-700">{label}</Text>
            {infoIcon && (
              <MaterialCommunityIcons name="information-outline" size={spacing.xvi} color={colors.gray[500]} className="ml-1" />
            )}
          </Block>
        )}
        <TouchableOpacity
          onPress={onPress}
          className={`flex-1 border border-gray-300 rounded-md p-3 flex-row justify-between items-center h-11 ${layout === 'column' ? 'self-stretch' : ''} ${inputClassName} ${inputContainerClassName}`}
          activeOpacity={0.7}
        >
          <Text type="regular14" className={value ? "text-gray-900" : "text-gray-400"}>
            {value || placeholder}
          </Text>
          <AntDesign name="down" size={14} color="#6B7280" />
        </TouchableOpacity>
      </Block>
    );

  return (
    <ScrollView
      className="flex-1 bg-gray-100 px-4 pt-4"
      contentContainerClassName="pb-4"
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Block className="gap-y-4">
        {/* 1. Lương chính */}
        <Block className="bg-white rounded-lg shadow-sm p-4">
          <Text type="semiBold16" className="text-gray-800 mb-4">Lương chính</Text>
          <Block className="gap-y-4">
            <DropdownPlaceholder
              label="Loại lương"
              value={formData.salaryType}
              placeholder="-- Chọn loại lương --"
              onPress={onOpenSalaryTypePicker}
            />
            <DropdownPlaceholder
              label="Mẫu lương"
              value={formData.salaryTemplate}
              placeholder="Chọn mẫu lương có sẵn"
              onPress={onOpenSalaryTemplatePicker}
              infoIcon={true}
            />
          </Block>
        </Block>

        {/* 2. Thưởng */}
        <ConfigSection
          title="Thưởng"
          description="Thiết lập thưởng theo doanh thu cho nhân viên"
          switchValue={!!formData.enableBonus}
          switchFieldName='enableBonus'
        >
          {/* Nội dung chi tiết của Thưởng */}
          <Block className="gap-y-4">
            <Block className="flex-row gap-x-4">
              <DropdownPlaceholder
                label="Loại thưởng"
                value={formData.bonusType}
                placeholder="Chọn loại"
                onPress={onOpenBonusTypePicker}
                containerClassName="flex-1"
                layout="column"
              />
              <DropdownPlaceholder
                label="Hình thức"
                value={formData.bonusCalculationMethod}
                placeholder="Chọn hình thức"
                onPress={onOpenBonusCalcMethodPicker}
                infoIcon
                containerClassName="flex-1"
                layout="column"
              />
            </Block>

            {/* Bảng/Danh sách bậc thưởng */}
            <Block className="bg-gray-50 rounded-md border border-gray-200 mt-2">
              <Block className="flex-row items-center px-3 py-2 border-b border-gray-200 bg-gray-100 rounded-t-md min-h-10">
                <Text type="semiBold12" className="flex-1 text-gray-600 text-center">Loại hình</Text>
                <Block className="flex-1 mr-2 flex-row items-center justify-center">
                  <Text type='bold12' className="text-gray-600 mr-1">Doanh thu thuần</Text>
                  <MaterialCommunityIcons name="information-outline" size={spacing.xiv} color={colors.gray[500]} />
                </Block>
                <Text type="semiBold12" className="flex-1 text-gray-600 text-center">Thưởng</Text>
                <View className="w-8" />
              </Block>

              {/* Các dòng bậc thưởng */}
              {formData.bonusTiers?.map((tier, index) => (
                <Block key={tier.id} className="flex-row items-center px-3 py-2 border-b border-gray-200 last:border-b-0 min-h-11">
                  <Block className='flex-1 mr-2 justify-center'>
                    <Text type="regular12">{tier.type || 'Chọn loại hình...'}</Text>
                  </Block>
                  <Block className="flex-1 mr-2 flex-row items-center border border-gray-300 rounded-md h-9 px-2">
                    <TextField
                      placeholder="Nhập "
                      value={tier.revenueThreshold}
                      onChangeText={(text) => onBonusTierChange(index, 'revenueThreshold', text)}
                      keyboardType="number-pad"
                      containerClassName="flex-1 p-0 m-0 h-auto border-0"
                      className='text-sm '
                    />
                  </Block>
                  <Block className="flex-1 mr-2 flex-row items-center border border-gray-300 rounded-md h-9 px-2">
                    <TextField
                      placeholder="Nhập"
                      value={tier.bonusRate}
                      onChangeText={(text) => onBonusTierChange(index, 'bonusRate', text)}
                      keyboardType="number-pad"
                      containerClassName="flex-1 p-0 m-0 h-auto border-0"
                      className='text-sm '
                    />
                  </Block>
                  <TouchableOpacity onPress={() => onRemoveBonusTier(tier.id)} className="w-8 items-center justify-center">
                    <MaterialCommunityIcons name="delete-outline" size={20} color={colors.red[500]} />
                  </TouchableOpacity>
                </Block>
              ))}

              {/* Nút Thêm thưởng */}
              <TouchableOpacity onPress={onAddBonusTier} className="p-3 border-t border-gray-200">
                <Text type="medium14" className="text-blue-600 text-center">+ Thêm thưởng</Text>
              </TouchableOpacity>
            </Block>
          </Block>
        </ConfigSection>

        {/* 3. Hoa hồng */}
        <ConfigSection
          title="Hoa hồng"
          description="Thiết lập mức hoa hồng theo sản phẩm hoặc dịch vụ"
          switchValue={!!formData.enableCommission}
          switchFieldName='enableCommission'
        >
        </ConfigSection>

        {/* 4. Phụ cấp */}
        <ConfigSection
          title="Phụ cấp"
          description="Thiết lập khoản hỗ trợ làm việc như ăn trưa, đi lại, điện thoại, ..."
          switchValue={!!formData.enableAllowances}
          switchFieldName='enableAllowances'
        >
          <Text type="regular14" className='text-center text-gray-400 italic'>Cấu hình phụ cấp...</Text>
        </ConfigSection>

        {/* { 5. Giảm trừ } */}
        <ConfigSection
          title="Giảm trừ"
          description="Thiết lập khoản giảm trừ như đi muộn, về sớm, vi phạm nội quy, ..."
          switchValue={!!formData.enableDeductions}
          switchFieldName='enableDeductions'
        >
          <Text type="regular14" className='text-center text-gray-400 italic'>Cấu hình giảm trừ...</Text>
        </ConfigSection>

      </Block>
    </ScrollView>
  );
};