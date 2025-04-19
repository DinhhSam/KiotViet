// src/screens/main/PriceSettingsScreen/components/FilterModal/index.tsx
import React, { useState, useEffect } from 'react';
import { ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Block, Text, Button, Container } from '@components'; // Sử dụng Container hoặc SafeAreaView nếu cần
import { Modal } from '@components/base/Modal';
import { FilterSection, InventoryFilter, /* Các component filter khác */ } from '@screens/main/index';
export { usePricebook } from '@screens/main/index';
import { colors } from '@themes';
import { Ionicons, AntDesign } from '@expo/vector-icons'; // Import AntDesign nếu dùng trong các filter con
import { SafeAreaView } from 'react-native-safe-area-context'; // Import SafeAreaView
import { PriceListSelector, PriceList, ProductGroupFilter, ProductGroup } from '@screens/main/index';


export interface FilterModalProps {
    isVisible: boolean;
    onClose: () => void;
    initialFilters: AppliedFilters;
    onApplyFilters: (filters: AppliedFilters) => void;
    priceListsData?: any[];
    productGroupsData?: ProductGroup[];
}

export interface AppliedFilters {
    selectedPriceLists: string[];
    selectedProductGroupId: string | null; // Đổi tên và kiểu
    inventoryStatus: 'all' | 'below_min' | 'above_max' | 'in_stock' | 'out_of_stock' | null;
    salePriceOperator: string | null;
    salePriceValue1: number | null;
    salePriceValue2: number | null;
    recordsPerPage: number;
};

const mockAvailablePriceLists = [
    { id: 'chung', name: 'Bảng giá chung' },
    { id: 'si', name: 'Bảng giá sỉ' },
    { id: 'online', name: 'Bảng giá Online' },
    // ... thêm các bảng giá khác
];
// Giả sử bạn có dữ liệu nhóm hàng
const mockAvailableProductGroups: ProductGroup[] = [
    { id: 'cpctch', name: 'Che pham con trung chich hut' },
    { id: 'dc', name: 'DIỆT CHUỘT' },
    { id: 'nb', name: 'NẤM BỆNH' },
    { id: 'phan', name: 'phan' },
    { id: 'phanbon', name: 'phan bon' },
    { id: 'pb', name: 'PHÂN BÓN' },
    { id: 'pbl', name: 'PHÂN BÓN LÁ' },
    // ... thêm các nhóm khác
];

export const FilterModal = ({
    isVisible,
    onClose,
    initialFilters,
    onApplyFilters,
    priceListsData = mockAvailablePriceLists,
    productGroupsData = mockAvailableProductGroups,
}: FilterModalProps) => {
    const [tempFilters, setTempFilters] = useState<AppliedFilters>(initialFilters);

    useEffect(() => {
        if (isVisible) {
            setTempFilters(initialFilters);
        }
    }, [isVisible, initialFilters]);

    const handleFilterChange = <K extends keyof AppliedFilters>(key: K, value: AppliedFilters[K]) => {
        setTempFilters(prev => ({ ...prev, [key]: value }));
    };

    const handleApply = () => {
        onApplyFilters(tempFilters);
        // onClose(); // Không cần gọi onClose ở đây vì onApplyFilters ở component cha sẽ làm việc đó
    };
    const handlePriceListSelection = (selected: PriceList | null) => {
        // Cập nhật vào tempFilters - Giả sử bạn lưu ID
        handleFilterChange('selectedPriceLists', selected ? [selected.id] : []);
        // Nếu bạn cần lưu cả object thì sửa kiểu AppliedFilters
    };


    return (
        // Sử dụng Modal của React Native hoặc Modal base đã tùy chỉnh
        // animationType="slide" để có hiệu ứng trượt lên
        <ReactNativeModal
            visible={isVisible}
            onRequestClose={onClose}
            animationType="slide" // Hiệu ứng trượt lên từ dưới
            transparent={false} // Không cần trong suốt nữa nếu là full screen
        >
            {/* Sử dụng SafeAreaView để tránh tai thỏ/notch */}
            <SafeAreaView style={styles.safeArea}>
                <Block className="flex-1 bg-gray-200">
                    {/* Header của Modal */}
                    <Block className="flex-row justify-between items-center p-4 border-b border-gray-200 bg-white">
                        {/* Có thể thêm nút Hủy/Back ở đây nếu muốn */}
                        <TouchableOpacity onPress={onClose} style={{ flex: 1 }}>
                            <Ionicons name="arrow-back" size={24} color={colors.black} />
                        </TouchableOpacity>
                        <Text type="semiBold16" className="text-center" style={{ flex: 2 }}>DANH SÁCH SẢN PHẨM</Text>
                        {/* Placeholder để căn giữa Title */}
                        <Block style={{ flex: 1 }} />
                    </Block>

                    {/* Nội dung Filter có thể cuộn */}
                    <ScrollView
                        contentContainerStyle={styles.scrollContent}
                        keyboardShouldPersistTaps="handled" // Giúp các TextInput trong filter hoạt động tốt
                    >
                        <PriceListSelector
                            initialSelectedPriceList={
                                mockAvailablePriceLists.find(p => initialFilters.selectedPriceLists.includes(p.id)) || null
                            }
                            availablePriceLists={mockAvailablePriceLists} // Truyền danh sách bảng giá
                            onSelectPriceList={handlePriceListSelection}
                            containerStyle={{ marginBottom: 16 }} // Thêm margin nếu cần
                        />

                        <FilterSection containerClassName="mb-0">
                            {/* *** Cập nhật props cho ProductGroupFilter *** */}
                            <ProductGroupFilter
                                availableGroups={productGroupsData}
                                selectedGroupId={tempFilters.selectedProductGroupId} // Truyền ID đơn
                                onSelectionChange={(selectedId) => handleFilterChange('selectedProductGroupId', selectedId)} // Nhận ID đơn
                            />
                        </FilterSection>

                        <FilterSection >
                            <InventoryFilter
                                currentStatus={tempFilters.inventoryStatus}
                                onSelectStatus={(status) => handleFilterChange('inventoryStatus', status)}
                            />
                        </FilterSection>

                        <FilterSection >
                            {/* Component lọc giá bán */}
                            {/* <SalePriceFilter ... /> */}
                            <Text type='bold12'>Nội dung lọc Giá bán...</Text>
                        </FilterSection>

                        <FilterSection containerClassName="mb-0">
                            {/* Component lọc số bản ghi */}
                            {/* <RecordCountFilter ... /> */}
                            <Text type='bold12'>Nội dung lọc Số bản ghi...</Text>
                        </FilterSection>
                    </ScrollView>

                    {/* Footer của Modal */}
                    <Block className="p-4 border-t border-gray-200 bg-white">
                        {/* Nút Hoàn tất */}
                        <Button
                            title="Hoàn tất"
                            onTap={handleApply}
                            buttonClassName="bg-green-500"
                            textClassName="font-bold" // Làm chữ đậm hơn
                        />
                    </Block>
                </Block>
            </SafeAreaView>
        </ReactNativeModal>
    );
};

// --- StyleSheet ---
const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: 'white', // Đảm bảo nền trắng cho toàn màn hình
    },
    scrollContent: {
        paddingVertical: 16, // Padding cho nội dung cuộn
        paddingBottom: 80, // Thêm padding dưới để không bị che bởi nút
    },
    supportButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.blue[500], // Viền màu xanh
        backgroundColor: 'transparent', // Nền trong suốt
    },
    supportText: {
        color: colors.blue[500], // Chữ màu xanh
        marginLeft: 8,
    },
});

// Đừng quên import Modal của React Native nếu bạn dùng nó thay thế Modal base
import { Modal as ReactNativeModal } from 'react-native';