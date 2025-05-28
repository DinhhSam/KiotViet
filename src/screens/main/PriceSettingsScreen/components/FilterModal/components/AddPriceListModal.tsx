import { useAppSelector } from '@hooks';
import React, { useState, useCallback } from 'react';
import { Platform, Alert, View, TouchableOpacity } from 'react-native';
import { Modal, Block, Text } from '@components';
import { AntDesign } from '@expo/vector-icons';
import { colors } from '@themes';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import Tabs from './Tabs';
import InfoTab from './InfoTab';
import ScopeTab from './ScopeTab';
import AdvancedTab from './AdvancedTab';

export interface PriceListData {
  name: string;
  effectiveStartDate: Date | null;
  effectiveEndDate: Date | null;
  status: 'apply' | 'not_apply';
  branchScope: 'all' | 'specific';
  selectedBranchIds: string[];
  sellerScope: 'all' | 'specific';
  selectedSellerIds: string[];
  customerScope: 'all' | 'group';
  selectedCustomerGroupIds: string[];
  priceCalculationBase: string;
  priceOperator: '+' | '-';
  priceModifierValue: string;
  priceModifierUnit: 'VND' | '%';
}

export interface PriceSheet {
  branchId: string;
  name: string;
  effectiveStartDate: Date | null;
  effectiveEndDate: Date | null;
  status: 'apply' | 'not_apply';
  branchScope: 'all' | 'specific';
  selectedBranchIds: string[];
  sellerScope: 'all' | 'specific';
  selectedSellerIds: string[];
  customerScope: 'all' | 'group';
  selectedCustomerGroupIds: string[];
  priceCalculationBase: string;
  priceOperator: '+' | '-';
  priceModifierValue: string;
  priceModifierUnit: 'VND' | '%';
  giaNhapCuoi?: number;
  giaVon?: number;
  bangGiaChung?: number;
  bangGiaIds?: string[];
}

export interface AddPriceListModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSave: (data: PriceListData) => void;
}

interface SelectableItem {
  id: string;
  name: string;
}

const replaceUndefinedWithNull = (obj: any): any => {
  if (obj === undefined) return null;
  if (obj === null || typeof obj !== 'object') return obj;

  const result: any = Array.isArray(obj) ? [] : {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      result[key] = replaceUndefinedWithNull(obj[key]);
    }
  }
  return result;
};

export const mapPriceListDataToPriceSheet = (data: PriceListData, branchId: string): PriceSheet => {
  const selectedBranchId = data.branchScope === 'specific' && data.selectedBranchIds.length > 0 ? data.selectedBranchIds[0] : (branchId || 'branch10');
  
  const priceValue = parseFloat(data.priceModifierValue) || 0;

  let giaNhapCuoi = 0;
  let giaVon = 0;
  let bangGiaChung = 0;
  let bangGiaIds: string[] = [];

  if (data.priceCalculationBase === 'importPrice') {
    giaNhapCuoi = data.priceModifierUnit === '%' ? 0 : priceValue;
    bangGiaIds = ['importPrice'];
  } else if (data.priceCalculationBase === 'cost') {
    giaVon = data.priceModifierUnit === '%' ? 0 : priceValue;
    bangGiaIds = ['cost'];
  } else if (data.priceCalculationBase === 'general') {
    bangGiaChung = data.priceModifierUnit === '%' ? 0 : priceValue;
    bangGiaIds = ['chung'];
  }

  const priceSheet: PriceSheet = {
    branchId: selectedBranchId,
    name: data.name || '',
    effectiveStartDate: data.effectiveStartDate instanceof Date ? data.effectiveStartDate : null,
    effectiveEndDate: data.effectiveEndDate instanceof Date ? data.effectiveEndDate : null,
    status: data.status || 'not_apply',
    branchScope: data.branchScope || 'specific',
    selectedBranchIds: data.selectedBranchIds || [],
    sellerScope: data.sellerScope || 'all',
    selectedSellerIds: data.selectedSellerIds || [],
    customerScope: data.customerScope || 'all',
    selectedCustomerGroupIds: data.selectedCustomerGroupIds || [],
    priceCalculationBase: data.priceCalculationBase || 'general',
    priceOperator: data.priceOperator || '+',
    priceModifierValue: data.priceModifierValue || '0',
    priceModifierUnit: data.priceModifierUnit || '%',
    giaNhapCuoi,
    giaVon,
    bangGiaChung,
    bangGiaIds,
  };

  return replaceUndefinedWithNull(priceSheet);
};

export const AddPriceListModal = ({ isVisible, onClose, onSave }: AddPriceListModalProps) => {
  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch || 'branch10';

  const [activeTab, setActiveTab] = useState<'info' | 'scope' | 'advanced'>('info');
  const [priceListName, setPriceListName] = useState('');
  const [status, setStatus] = useState<'apply' | 'not_apply'>('apply');
  const [effectiveStartDate, setEffectiveStartDate] = useState<Date | null>(null);
  const [effectiveEndDate, setEffectiveEndDate] = useState<Date | null>(null);
  const [currentPickerTarget, setCurrentPickerTarget] = useState<'effectiveStartDate' | 'effectiveEndDate' | null>(null);
  const [currentPickerMode, setCurrentPickerMode] = useState<'date' | 'time' | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [branchScope, setBranchScope] = useState<'all' | 'specific'>('all');
  const [branchInput, setBranchInput] = useState(branchId || 'branch10');
  const [sellerScope, setSellerScope] = useState<'all' | 'specific'>('all');
  const [customerScope, setCustomerScope] = useState<'all' | 'group'>('all');
  const [selectedSellers, setSelectedSellers] = useState<SelectableItem[]>([]);
  const [selectedCustomerGroups, setSelectedCustomerGroups] = useState<SelectableItem[]>([]);

  const [priceCalculationBase, setPriceCalculationBase] = useState<string>('');
  const [priceOperator, setPriceOperator] = useState<'+' | '-'>('+');
  const [priceModifierValue, setPriceModifierValue] = useState(''); // Thay đổi từ '0' thành ''
  const [priceModifierUnit, setPriceModifierUnit] = useState<'VND' | '%'>('VND');
  const [isRoundingVisualEnabled, setIsRoundingVisualEnabled] = useState(true);
  const [salesScreenSelectionMode, setSalesScreenSelectionMode] = useState<'allow_other' | 'allow_other_warning' | 'disallow_other'>('allow_other');

  const handleSave = useCallback(async () => {
    if (isSaving) return;

    if (!priceListName?.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên bảng giá');
      return;
    }

    if (!effectiveStartDate || !effectiveEndDate) {
      Alert.alert('Lỗi', 'Vui lòng chọn ngày hiệu lực');
      return;
    }

    const normalizedBranchInput = branchInput?.trim() || branchId;

    if (sellerScope === 'specific' && selectedSellers.length === 0) {
      Alert.alert('Lỗi', 'Vui lòng nhập ID người bán');
      return;
    }

    if (customerScope === 'group' && selectedCustomerGroups.length === 0) {
      Alert.alert('Lỗi', 'Vui lòng nhập ID nhóm khách hàng');
      return;
    }

    // Kiểm tra priceModifierValue, nếu rỗng thì đặt mặc định là "0"
    if (!priceModifierValue || isNaN(Number(priceModifierValue))) {
      Alert.alert('Lỗi', 'Vui lòng nhập giá trị sửa đổi hợp lệ');
      return;
    }

    const validPriceBases = ['cost', 'importPrice', 'general'];
    if (!priceCalculationBase || !validPriceBases.includes(priceCalculationBase)) {
      Alert.alert('Lỗi', 'Vui lòng chọn một cơ sở tính giá hợp lệ (Giá vốn, Giá nhập cuối, hoặc Bảng giá chung)');
      return;
    }

    setIsSaving(true);
    setIsLoading(true);

    try {
      const data: PriceListData = {
        name: priceListName || '',
        effectiveStartDate: effectiveStartDate || null,
        effectiveEndDate: effectiveEndDate || null,
        status: status || 'not_apply',
        branchScope: branchScope || 'all',
        selectedBranchIds: branchScope === 'specific' ? [normalizedBranchInput] : [],
        sellerScope: sellerScope || 'all',
        selectedSellerIds: selectedSellers?.map((s) => s?.id ?? '').filter((id) => id) || [],
        customerScope: customerScope || 'all',
        selectedCustomerGroupIds: selectedCustomerGroups?.map((cg) => cg?.id ?? '').filter((id) => id) || [],
        priceCalculationBase: priceCalculationBase || 'general',
        priceOperator: priceOperator || '+',
        priceModifierValue: priceModifierValue || '0', // Đặt mặc định là "0" nếu rỗng
        priceModifierUnit: priceModifierUnit || '%',
      };

      onSave(data);
      onCloseModal();
    } catch (error: any) {
      console.error('Lỗi chi tiết:', error);
      Alert.alert('Lỗi', error.message || 'Đã có lỗi khi lưu bảng giá');
    } finally {
      setIsLoading(false);
      setIsSaving(false);
    }
  }, [
    isSaving,
    priceListName,
    effectiveStartDate,
    effectiveEndDate,
    branchInput,
    branchId,
    sellerScope,
    selectedSellers,
    customerScope,
    selectedCustomerGroups,
    priceModifierValue,
    priceCalculationBase,
    branchScope,
    priceOperator,
    priceModifierUnit,
    onSave,
    onCloseModal,
  ]);

  const onCloseModal = () => {
    setCurrentPickerTarget(null);
    setCurrentPickerMode(null);
    setPriceListName('');
    setEffectiveStartDate(null);
    setEffectiveEndDate(null);
    setStatus('apply');
    setBranchScope('all');
    setBranchInput(branchId || 'branch10');
    setSellerScope('all');
    setCustomerScope('all');
    setSelectedSellers([]);
    setSelectedCustomerGroups([]);
    setPriceCalculationBase('');
    setPriceOperator('+');
    setPriceModifierValue('0');
    setPriceModifierUnit('VND');
    setIsRoundingVisualEnabled(true);
    setSalesScreenSelectionMode('allow_other');
    onClose();
  };

  const openDateTimePicker = (target: 'effectiveStartDate' | 'effectiveEndDate', mode: 'date' | 'time') => {
    setCurrentPickerTarget(target);
    setCurrentPickerMode(mode);
  };

  const onDateTimeChange = (event: DateTimePickerEvent, selectedValue?: Date) => {
    const pickerWasClosed = Platform.OS !== 'ios';
    if (pickerWasClosed) {
      setCurrentPickerTarget(null);
      setCurrentPickerMode(null);
    }
    if (event.type === 'set' && selectedValue) {
      const targetSetter = currentPickerTarget === 'effectiveStartDate' ? setEffectiveStartDate : setEffectiveEndDate;
      targetSetter((prevDate) => {
        const newDate = prevDate ? new Date(prevDate) : new Date();
        if (currentPickerMode === 'date') {
          newDate.setFullYear(selectedValue.getFullYear(), selectedValue.getMonth(), selectedValue.getDate());
        } else if (currentPickerMode === 'time') {
          newDate.setHours(selectedValue.getHours(), selectedValue.getMinutes(), 0, 0);
        }
        return newDate;
      });
    }
    if (Platform.OS === 'ios') {
      setCurrentPickerTarget(null);
      setCurrentPickerMode(null);
    }
  };

  return (
    <>
      <Modal isVisible={isVisible} onBackdropPress={onCloseModal} position="top">
        <Block className="bg-white rounded-lg overflow-hidden shadow-xl mx-3 my-10">
          <Block className="flex-row justify-between items-center p-4 bg-gray-100">
            <Text type="semiBold16" className="text-gray-800">
              Thêm bảng giá
            </Text>
            <TouchableOpacity onPress={onCloseModal}>
              <AntDesign name="close" size={20} color={colors.gray[500]} />
            </TouchableOpacity>
          </Block>
          <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
          <View>
            {activeTab === 'info' && (
              <InfoTab
                priceListName={priceListName}
                setPriceListName={setPriceListName}
                status={status}
                setStatus={setStatus}
                effectiveStartDate={effectiveStartDate}
                effectiveEndDate={effectiveEndDate}
                openDateTimePicker={openDateTimePicker}
              />
            )}
            {activeTab === 'scope' && (
              <ScopeTab
                branchScope={branchScope}
                setBranchScope={setBranchScope}
                branchInput={branchInput}
                setBranchInput={setBranchInput}
                sellerScope={sellerScope}
                setSellerScope={setSellerScope}
                customerScope={customerScope}
                setCustomerScope={setCustomerScope}
                selectedSellers={selectedSellers}
                setSelectedSellers={setSelectedSellers}
                selectedCustomerGroups={selectedCustomerGroups}
                setSelectedCustomerGroups={setSelectedCustomerGroups}
                branchId={branchId}
              />
            )}
            {activeTab === 'advanced' && (
              <AdvancedTab
                priceCalculationBase={priceCalculationBase}
                setPriceCalculationBase={setPriceCalculationBase}
                priceOperator={priceOperator}
                setPriceOperator={setPriceOperator}
                priceModifierValue={priceModifierValue}
                setPriceModifierValue={setPriceModifierValue}
                priceModifierUnit={priceModifierUnit}
                setPriceModifierUnit={setPriceModifierUnit}
                isRoundingVisualEnabled={isRoundingVisualEnabled}
                setIsRoundingVisualEnabled={setIsRoundingVisualEnabled}
                salesScreenSelectionMode={salesScreenSelectionMode}
                setSalesScreenSelectionMode={setSalesScreenSelectionMode}
              />
            )}
          </View>
          <Block className="p-4 gap-y-3">
            <TouchableOpacity
              onPress={handleSave}
              className="bg-green-500 w-full rounded-lg p-3 flex-row items-center justify-center gap-2"
              disabled={isLoading || isSaving}
            >
              <AntDesign name="save" size={16} color="white" />
              <Text type="medium14" className="text-white">
                {isLoading ? 'Đang lưu...' : 'Lưu (F9)'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onCloseModal}
              className="bg-gray-500 w-full rounded-lg p-3 flex-row items-center justify-center gap-2"
              disabled={isLoading}
            >
              <AntDesign name="closecircleo" size={16} color="white" />
              <Text type="medium14" className="text-white">
                Bỏ qua
              </Text>
            </TouchableOpacity>
          </Block>
        </Block>
      </Modal>
      {currentPickerTarget && currentPickerMode && (
        <DateTimePicker
          value={
            (currentPickerTarget === 'effectiveStartDate' && effectiveStartDate) ||
            (currentPickerTarget === 'effectiveEndDate' && effectiveEndDate) ||
            new Date()
          }
          mode={currentPickerMode}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onDateTimeChange}
        />
      )}
    </>
  );
};

export default AddPriceListModal;