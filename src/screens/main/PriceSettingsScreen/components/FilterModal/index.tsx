import React, { useState, useEffect } from 'react';
import { ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Block, Text, Button, Container } from '@components';
import { Modal } from '@components/base/Modal';
import { FilterSection, InventoryFilter } from '@screens/main/index';
export { usePricebook } from '@screens/main/index';
import { colors } from '@themes';
import { Ionicons, AntDesign } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PriceListSelector, PriceList, ProductGroupFilter, ProductGroup } from '@screens/main/index';
import { SalePriceFilter } from './components/SalePriceFilter';
import { RecordCountFilter } from './components/RecordCountFilter'; 

export interface FilterModalProps {
    isVisible: boolean;
    onClose: () => void;
    initialFilters: AppliedFilters;
    onApplyFilters: (filters: AppliedFilters) => void;
    priceListsData?: any[];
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

const mockAvailablePriceLists = [
    { id: 'chung', name: 'Bảng giá chung' },
    { id: 'si', name: 'Bảng giá sỉ' },
    { id: 'online', name: 'Bảng giá Online' },
];

const mockAvailableProductGroups: ProductGroup[] = [
    { id: 'cpctch', name: 'Che pham con trung chich hut' },
    { id: 'dc', name: 'DIỆT CHUỘT' },
    { id: 'nb', name: 'NẤM BỆNH' },
    { id: 'phan', name: 'phan' },
    { id: 'phanbon', name: 'phan bon' },
    { id: 'pb', name: 'PHÂN BÓN' },
    { id: 'pbl', name: 'PHÂN BÓN LÁ' },
];

export const FilterModal = ({
    isVisible,
    onClose,
    initialFilters,
    onApplyFilters,
    priceListsData = mockAvailablePriceLists,
    productGroupsData = mockAvailableProductGroups,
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
        setTempFilters(prev => ({ ...prev, [key]: value }));
    };

    const handleApply = () => {
        onApplyFilters(tempFilters);
    };

    const handlePriceListSelection = (selected: PriceList | null) => {
        handleFilterChange('selectedPriceLists', selected ? [selected.id] : []);
    };

    const handlePriceFilterChange = (filter: { operator: string; compareValue: string }) => {
        handleFilterChange('salePriceOperator', filter.operator);
        handleFilterChange('salePriceCompareType', filter.compareValue);
        if (filter.compareValue === 'Giá vốn') {
            handleFilterChange('salePriceValue1', 50000);
        } else if (filter.compareValue === 'Giá nhập lần cuối') {
            handleFilterChange('salePriceValue1', 60000);
        } else {
            handleFilterChange('salePriceValue1', null);
        }
        handleFilterChange('salePriceValue2', null);
    };

    const handleRecordCountChange = (count: number) => {
        handleFilterChange('recordsPerPage', count);
    };

    return (
        <ReactNativeModal
            visible={isVisible}
            onRequestClose={onClose}
            animationType="slide"
            transparent={false}
        >
            <SafeAreaView style={styles.safeArea}>
                <Block className="flex-1 bg-gray-200">
                    <Block className="flex-row justify-between items-center p-4 border-b border-gray-200 bg-white">
                        <TouchableOpacity onPress={onClose} style={{ flex: 1 }}>
                            <Ionicons name="arrow-back" size={24} color={colors.black} />
                        </TouchableOpacity>
                        <Text type="semiBold16" className="text-center" style={{ flex: 2 }}>
                            DANH SÁCH SẢN PHẨM
                        </Text>
                        <Block style={{ flex: 1 }} />
                    </Block>

                    <ScrollView
                        contentContainerStyle={styles.scrollContent}
                        keyboardShouldPersistTaps="handled"
                    >
                        <PriceListSelector
                            initialSelectedPriceList={
                                mockAvailablePriceLists.find(p => initialFilters.selectedPriceLists.includes(p.id)) || null
                            }
                            availablePriceLists={mockAvailablePriceLists}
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
                            />
                        </FilterSection>

                        <FilterSection containerClassName="mb-0">
                            <RecordCountFilter
                                onCountChange={handleRecordCountChange}
                                initialCount={tempFilters.recordsPerPage || 20}
                            />
                        </FilterSection>
                    </ScrollView>

                    <Block className="p-4 border-t border-gray-200 bg-white">
                        <Button
                            title="Hoàn tất"
                            onTap={handleApply}
                            buttonClassName="bg-green-500"
                            textClassName="font-bold"
                        />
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
    supportButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.blue[500],
        backgroundColor: 'transparent',
    },
    supportText: {
        color: colors.blue[500],
        marginLeft: 8,
    },
});

import { Modal as ReactNativeModal } from 'react-native';