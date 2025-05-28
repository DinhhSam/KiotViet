import React, { useState, useEffect } from 'react';
import { ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Block, Text } from '@components';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PriceListSelector, PriceList, ProductGroupFilter, ProductGroup } from '@screens/main/index';
import { SalePriceFilter } from './components/SalePriceFilter';
import { RecordCountFilter } from './components/RecordCountFilter';
import { InventoryFilter, FilterSection } from '@screens/main/index';
import { Modal as ReactNativeModal } from 'react-native';
import { colors } from '@themes';

export interface FilterModalProps {
  isVisible: boolean;
  onClose: () => void;
  initialFilters: AppliedFilters;
  onApplyFilters: (filters: AppliedFilters) => void;
  priceListsData?: PriceList[];  // Nhận dữ liệu bảng giá thật ở đây
  productGroupsData?: ProductGroup[];
  onOpenAddPriceList: () => void;
}

export interface AppliedFilters {
  selectedPriceLists: string[];
  selectedProductGroupId: string | null;
  inventoryStatus: 'all' | 'below_min' | 'above_max' | 'in_stock' | 'out_of_stock' | null;
  salePriceOperator: string | null;
  salePriceValue1: number | null;
  salePriceValue2: number | null;
  salePriceCompareType: string | null;
  recordsPerPage: number;
}

export const FilterModal = ({
  isVisible,
  onClose,
  initialFilters,
  onApplyFilters,
  priceListsData = [], // Mặc định là mảng rỗng nếu không có dữ liệu
  productGroupsData = [],
  onOpenAddPriceList,
}: FilterModalProps) => {
  const [tempFilters, setTempFilters] = useState<AppliedFilters>({
    ...initialFilters,
    salePriceCompareType: initialFilters.salePriceCompareType || null,
  });

  useEffect(() => {
    if (isVisible) {
      setTempFilters({
        ...initialFilters,
        salePriceCompareType: initialFilters.salePriceCompareType || null,
      });
    }
  }, [isVisible, initialFilters]);

  const handleFilterChange = <K extends keyof AppliedFilters>(key: K, value: AppliedFilters[K]) => {
    setTempFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleApply = () => {
    onApplyFilters(tempFilters);
    onClose();
  };

  const handleResetFilters = () => {
    setTempFilters({
      selectedPriceLists: [],
      selectedProductGroupId: null,
      inventoryStatus: 'all',
      salePriceOperator: null,
      salePriceValue1: null,
      salePriceValue2: null,
      salePriceCompareType: null,
      recordsPerPage: initialFilters.recordsPerPage || 15,
    });
  };

  const handlePriceListSelection = (selected: PriceList | null) => {
    handleFilterChange('selectedPriceLists', selected ? [selected.id] : []);
  };

  const handlePriceFilterChange = (filter: { operator: string; compareValue: string; comparePrice: string }) => {
    const operator = filter.operator === '— Giá so sánh —' ? null : filter.operator;
    const compareType = filter.compareValue === '— Giá so sánh —' ? null : filter.compareValue;
    const comparePrice = filter.comparePrice ? parseFloat(filter.comparePrice) : null;

    handleFilterChange('salePriceOperator', operator);
    handleFilterChange('salePriceCompareType', compareType);
    handleFilterChange('salePriceValue1', comparePrice);
    handleFilterChange('salePriceValue2', null);
  };

  const handleRecordCountChange = (count: number) => {
    handleFilterChange('recordsPerPage', count);
  };

  return (
    <ReactNativeModal visible={isVisible} onRequestClose={onClose} animationType="slide" transparent={false}>
      <SafeAreaView style={styles.safeArea}>
        <Block className="flex-1 bg-gray-200">
          <Block className="flex-row justify-between items-center p-4 border-b border-gray-200 bg-white">
            <TouchableOpacity onPress={onClose} style={{ flex: 1 }}>
              <Ionicons name="arrow-back" size={24} color={colors.black} />
            </TouchableOpacity>
            <Text type="semiBold16" className="text-center" style={{ flex: 2 }}>
              DANH SÁCH SẢN PHẨM
            </Text>
            <TouchableOpacity onPress={handleResetFilters} style={{ flex: 1, alignItems: 'flex-end' }}>
              <Text type="regular14" className="text-blue-500">
                Xóa bộ lọc
              </Text>
            </TouchableOpacity>
          </Block>

          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
            <PriceListSelector
              initialSelectedPriceList={
                priceListsData.find((p) => initialFilters.selectedPriceLists.includes(p.id)) || null
              }
              availablePriceLists={priceListsData}
              onSelectPriceList={handlePriceListSelection}
              containerStyle={{ marginBottom: 16 }}
              onAddPress={onOpenAddPriceList}
            />

            <FilterSection containerClassName="mb-0">
              <ProductGroupFilter
                availableGroups={productGroupsData}
                selectedGroupId={tempFilters.selectedProductGroupId}
                onSelectionChange={(selectedId) => handleFilterChange('selectedProductGroupId', selectedId)}
              />
            </FilterSection>

            <FilterSection>
              <InventoryFilter
                currentStatus={tempFilters.inventoryStatus}
                onSelectStatus={(status) => handleFilterChange('inventoryStatus', status)}
              />
            </FilterSection>

            <FilterSection>
              <SalePriceFilter
                onFilterChange={handlePriceFilterChange}
                initialOperator={tempFilters.salePriceOperator || '— Giá so sánh —'}
                initialCompareValue={tempFilters.salePriceCompareType || '— Giá so sánh —'}
                initialComparePrice={tempFilters.salePriceValue1?.toString() || ''}
              />
            </FilterSection>

            <FilterSection containerClassName="mb-0">
              <RecordCountFilter onCountChange={handleRecordCountChange} initialCount={tempFilters.recordsPerPage || 15} />
            </FilterSection>
          </ScrollView>

          <Block className="p-4 border-t border-gray-200 bg-white">
            <TouchableOpacity onPress={handleApply} style={styles.applyButton} activeOpacity={0.7}>
              <Text type="bold12" style={styles.applyButtonText}>
                Hoàn tất
              </Text>
            </TouchableOpacity>
          </Block>
        </Block>
      </SafeAreaView>
    </ReactNativeModal>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'white',
  },
  scrollContent: {
    paddingVertical: 16,
  },
  applyButton: {
    backgroundColor: colors.green[500],
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
});
