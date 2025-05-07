/**
 * Ví dụ Đường dẫn: src/screens/main/EmployeeManagement/tabs/EmployeeSalaryTab.tsx
 */
import React, { useState, useEffect, useCallback } from 'react';
import { ScrollView, StyleSheet, Alert, Platform, View } from 'react-native';
import { Block, Text } from '@components';
import { colors, spacing } from '@themes'; // Thêm spacing nếu cần
import {
  EmployeeFormData,
  BonusTier,
  CommissionTier,
  AllowanceItem,
  DeductionItem,
  CommissionConditionData,
  AllowanceTypeData, // Import các types cần thiết
} from '@screens/main/EmployeeManagement/types/EmployeeTypes';

// Import components và modals
import { MainSalarySection } from './MainSalarySection';
import { BonusSection } from './BonusSection';
import { CommissionSection } from './CommissionSection';
import { AllowanceSection } from './AllowanceSection';
import { DeductionSection } from './DeductionSection';
import { AddCommissionConditionModal } from './AddCommissionConditionModal';
import { AddAllowanceTypeModal } from './AddAllowanceTypeModal';

// --- Props Interface ---
interface EmployeeSalaryTabProps {
  formData: EmployeeFormData;
  handleInputChange: (field: keyof EmployeeFormData, value: any) => void;

  // Bonus Callbacks
  onAddBonusTier: () => void;
  onRemoveBonusTier: (id: string) => void;
  onBonusTierChange: (index: number, field: keyof BonusTier, value: string | null) => void;

  // Commission Callbacks & Data
  onAddCommissionTier: () => void;
  onRemoveCommissionTier: (id: string) => void;
  onCommissionTierChange: (index: number, field: keyof CommissionTier, value: string | null) => void;
  availableCommissionConditions?: CommissionConditionData[];
  onRequestRefreshCommissionConditions?: () => void;

  // Allowance Callbacks & Data
  onAddAllowance: () => void;
  onRemoveAllowance: (id: string) => void;
  onAllowanceChange: (index: number, field: keyof AllowanceItem, value: string | null) => void;
  availableAllowanceTypes?: AllowanceTypeData[];
  onRequestRefreshAllowanceTypes?: () => void;

  // Deduction Callbacks & Data
  onAddDeduction: () => void;
  onRemoveDeduction: (id: string) => void;
  onDeductionChange: (index: number, field: keyof DeductionItem, value: string | null) => void;
  onAddNewDeductionTypeRequest?: () => void; // Optional: Nút "+" cho Deduction
}

// --- Component ---
export const EmployeeSalaryTab: React.FC<EmployeeSalaryTabProps> = ({
  // Core data and handler
  formData,
  handleInputChange,

  // Bonus props
  onAddBonusTier,
  onRemoveBonusTier,
  onBonusTierChange,

  // Commission props
  onAddCommissionTier,
  onRemoveCommissionTier,
  onCommissionTierChange,
  availableCommissionConditions = [],
  onRequestRefreshCommissionConditions,

  // Allowance props
  onAddAllowance,
  onRemoveAllowance,
  onAllowanceChange,
  availableAllowanceTypes = [],
  onRequestRefreshAllowanceTypes,

  // Deduction props
  onAddDeduction,
  onRemoveDeduction,
  onDeductionChange,
  onAddNewDeductionTypeRequest,
}) => {

  // --- States ---
  // States cho modal Hoa hồng
  const [isCommissionModalVisible, setCommissionModalVisible] = useState(false);
  const [editingCommissionTierIndex, setEditingCommissionTierIndex] = useState<number | null>(null);
  const [justSavedCommissionInfo, setJustSavedCommissionInfo] = useState<{ id: string; name: string } | null>(null);

  // States cho modal Phụ cấp
  const [isAllowanceModalVisible, setAllowanceModalVisible] = useState(false);
  const [editingAllowanceItemIndex, setEditingAllowanceItemIndex] = useState<number | null>(null);
  const [justSavedAllowanceType, setJustSavedAllowanceType] = useState<AllowanceTypeData | null>(null);

  // --- Callbacks cho Modal Hoa hồng ---
  const handleOpenCommissionModal = useCallback((rowIndex: number) => {
    setEditingCommissionTierIndex(rowIndex);
    setCommissionModalVisible(true);
  }, []);

  const handleCloseCommissionModal = useCallback(() => {
    setCommissionModalVisible(false);
    setEditingCommissionTierIndex(null);
    setJustSavedCommissionInfo(null); // Reset thông tin tạm
  }, []);

  const handleSaveCommissionCondition = useCallback(async (savedData: CommissionConditionData) => {
    // ...(logic lưu commission condition không đổi)...
    let finalId: string | null = null;
    try { /* ... (Giả lập/Gọi API lưu Commission Condition) ... */
      finalId = savedData.id ?? `cond_${Date.now()}`;
      if (editingCommissionTierIndex !== null) {
        setJustSavedCommissionInfo({ id: finalId, name: savedData.name });
        onCommissionTierChange(editingCommissionTierIndex, 'commissionTableId', finalId);
      }
      if (onRequestRefreshCommissionConditions) {
        onRequestRefreshCommissionConditions();
      }
      handleCloseCommissionModal();
    } catch (error: any) {
      Alert.alert("Lỗi", "Lưu điều kiện HH thất bại");
    }
  }, [editingCommissionTierIndex, onCommissionTierChange, handleCloseCommissionModal, onRequestRefreshCommissionConditions]);

  // --- Callbacks cho Modal Phụ cấp ---
  const handleOpenAllowanceModal = useCallback((rowIndex: number) => {
    setEditingAllowanceItemIndex(rowIndex);
    setAllowanceModalVisible(true);
  }, []);

  const handleCloseAllowanceModal = useCallback(() => {
    setAllowanceModalVisible(false);
    setEditingAllowanceItemIndex(null);
    setJustSavedAllowanceType(null); // Reset thông tin tạm
  }, []);

  const handleSaveAllowanceType = useCallback(async (savedData: AllowanceTypeData) => {
    // ...(logic lưu allowance type không đổi)...
    let finalId: string | null = null;
    try { /* ... (Giả lập/Gọi API lưu Allowance Type) ... */
      finalId = savedData.id ?? `allow_type_${Date.now()}`;
      const completeSavedData = { ...savedData, id: finalId };
      setJustSavedAllowanceType(completeSavedData);

      if (editingAllowanceItemIndex !== null) {
        onAllowanceChange(editingAllowanceItemIndex, 'allowanceTypeId', finalId);
        // Không tự động cập nhật amount
      }
      if (onRequestRefreshAllowanceTypes) {
        onRequestRefreshAllowanceTypes();
      }
      handleCloseAllowanceModal();
    } catch (error: any) {
      Alert.alert("Lỗi", "Lưu loại phụ cấp thất bại");
    }
  }, [editingAllowanceItemIndex, onAllowanceChange, handleCloseAllowanceModal, onRequestRefreshAllowanceTypes]);

  // --- Effects để xóa thông tin tạm khi list đã cập nhật ---
  useEffect(() => {
    if (justSavedCommissionInfo?.id && availableCommissionConditions.some(c => c.id === justSavedCommissionInfo.id)) {
      setJustSavedCommissionInfo(null);
    }
  }, [availableCommissionConditions, justSavedCommissionInfo]);

  useEffect(() => {
    if (justSavedAllowanceType?.id && availableAllowanceTypes.some(a => a.id === justSavedAllowanceType.id)) {
      setJustSavedAllowanceType(null);
    }
  }, [availableAllowanceTypes, justSavedAllowanceType]);

  // --- Handler cho nút "+" Giảm trừ ---
  const handleRequestNewDeductionType = useCallback(() => {
    if (onAddNewDeductionTypeRequest) {
      onAddNewDeductionTypeRequest();
    } else {
      Alert.alert('Chưa hỗ trợ', 'Chức năng thêm loại giảm trừ mới chưa được cài đặt.');
    }
  }, [onAddNewDeductionTypeRequest]);

  // --- Render ---
  return (
    <View className="flex-1">

      <ScrollView
        className="px-4 pt-4"
        contentContainerClassName="pb-12"
        keyboardShouldPersistTaps="handled"
      >
        <Block className="gap-y-4 px-4 pt-4">
          {/* --- Phần Lương Chính --- */}
          <MainSalarySection
            formData={formData}
            handleInputChange={handleInputChange}
          />

          {/* --- Phần Thưởng --- */}
          <BonusSection
            formData={formData}
            handleInputChange={handleInputChange}
            onAddBonusTier={onAddBonusTier}
            onRemoveBonusTier={onRemoveBonusTier}
            onBonusTierChange={onBonusTierChange}
            styles={styles} // Truyền styles nếu BonusSection cần
          />

          {/* --- Phần Hoa Hồng --- */}
          <CommissionSection
            formData={formData}
            handleInputChange={handleInputChange}
            onAddCommissionTier={onAddCommissionTier}
            onRemoveCommissionTier={onRemoveCommissionTier}
            onCommissionTierChange={onCommissionTierChange}
            styles={styles}
            onSelectCommissionTable={handleOpenCommissionModal}
            commissionConditions={availableCommissionConditions}
          />

          {/* --- Phần Phụ Cấp --- */}
          <AllowanceSection
            formData={formData}
            handleInputChange={handleInputChange}
            onAddAllowance={onAddAllowance}
            onRemoveAllowance={onRemoveAllowance}
            onAllowanceChange={onAllowanceChange}
            styles={styles}
            onAddNewAllowanceType={handleOpenAllowanceModal}
            allowanceTypes={availableAllowanceTypes}
            lastSavedAllowanceType={justSavedAllowanceType}
          />

          {/* --- Phần Giảm Trừ --- */}
          <DeductionSection
            formData={formData}
            handleInputChange={handleInputChange}
            onAddDeduction={onAddDeduction}
            onRemoveDeduction={onRemoveDeduction}
            onDeductionChange={onDeductionChange}
            styles={styles} // Truyền styles nếu DeductionSection cần
            onAddNewDeductionType={handleRequestNewDeductionType} // Xử lý nút "+" (nếu có)
          />
        </Block>

        {/* --- Modals --- */}
        <AddCommissionConditionModal
          isVisible={isCommissionModalVisible}
          onClose={handleCloseCommissionModal}
          onSave={handleSaveCommissionCondition}
        />

        <AddAllowanceTypeModal
          isVisible={isAllowanceModalVisible}
          onClose={handleCloseAllowanceModal}
          onSave={handleSaveAllowanceType}
        />
      </ScrollView>
    </View>
  );
};

// --- StyleSheet ---
// (StyleSheet không đổi)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray[100]
  },
  scrollView: {
    flex: 1
  },
  scrollContentContainer: {
    paddingBottom: spacing.iv // Đảm bảo có khoảng trống ở cuối
  },
  // Ví dụ style cho nút thêm (nếu các Section con dùng chung)
  addButton: {
    borderWidth: 1,
    borderColor: colors.blue[500],
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 5,
    marginTop: spacing.iv, // Hoặc margin top/bottom phù hợp
    marginHorizontal: spacing.iv, // Canh lề ngang nếu cần
    alignItems: 'center',
    borderStyle: 'dashed'
  },
  addButtonText: {
    color: colors.blue[500],
    fontSize: 13,
    fontWeight: '500'
  }
});