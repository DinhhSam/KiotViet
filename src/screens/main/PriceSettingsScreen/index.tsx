import React, { useState, useMemo } from 'react';
import { ScrollView, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { Container, Block, Text } from '@components';
import { Ionicons, AntDesign, Feather } from '@expo/vector-icons';
import { usePricebook, ITEMS_PER_PAGE } from './usePricebook';
import { ColumnVisibilityMenu } from './components/ColumnVisibilityMenu';
import { colors } from '@themes';
import { ColumnKey } from './components/columns'; 
import { FilterModal } from './components/FilterModal'; 
import { AddPriceListModal, PriceListData  } from './components/FilterModal/components/AddPriceListModal';
import  Fea from '../../../components/common/FeatureInProgress'

// độ rộng các cột 
const COLUMN_WIDTHS: Record<ColumnKey, number> = {
    maHang: 150,
    tenHang: 250,
    tongKho: 100, 
    giaVon: 120,
    giaNhapCuoi: 120,
    bangGiaChung: 150,
};

// Tính độ rộng các cột 
const totalPossibleTableWidth = Object.values(COLUMN_WIDTHS).reduce((sum, w) => sum + w, 0);

//  Component Màn hình 
export const PricebookScreen = () => {
    const [isColumnMenuVisible, setIsColumnMenuVisible] = useState(false);
    const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
    const [isAddPriceListModalVisible, setIsAddPriceListModalVisible] = useState(false);

    const {
        loading,
        paginatedData,
        totalPages,
        currentPage, 
        renderTableHeader,
        renderSearchRow,
        renderTableRow,
        renderPaginationControls,
        renderListFooter,
        selectedRowId,
        visibleColumns,
        toggleColumnVisibility,
        ALL_COLUMNS, 
        appliedFilters, 
        applyFilters,   
    } = usePricebook(COLUMN_WIDTHS);

    const openAddPriceListModal = () => {
        setIsAddPriceListModalVisible(true);
    };

    const handleSaveNewPriceList = (newData: PriceListData) => {
        console.log("Dữ liệu bảng giá mới cần lưu:", newData);
        setIsAddPriceListModalVisible(false); 
    };
    const renderFilterBarWithMenu = () => (
        <Block className="flex-row justify-between items-center p-2 bg-white border-b border-gray-200 h-12">
            <TouchableOpacity className="p-1" onPress={() => setIsFilterModalVisible(true)}>
                <Feather name="filter" size={24} color={colors.blue[500]} />
            </TouchableOpacity>
            <TouchableOpacity
                className="flex-row items-center bg-green-500 p-2 rounded"
                onPress={() => setIsColumnMenuVisible(prev => !prev)} 
            >
                <Ionicons name="grid" size={16} color="white" />
                <AntDesign name="down" size={14} color="white" style={{ marginLeft: 4 }} />
            </TouchableOpacity>
        </Block>
    );

    return (
        <Fea/>        // <Container className="flex-1 bg-gray-100">
        //     {renderFilterBarWithMenu()}
            
        //     {/* Bọc phần menu và bảng để quản lý vị trí tương đối nếu cần */}
        //     <Block className="flex-1">
        //         {isColumnMenuVisible && (
        //             <ColumnVisibilityMenu
        //                 allColumns={ALL_COLUMNS}
        //                 visibleColumns={visibleColumns}
        //                 onToggleColumn={toggleColumnVisibility}
        //                 menuStyle={styles.columnMenuStyle} 
        //             />
        //         )}

        //         {/* Phần bảng */}
        //         <Block className="flex-1">
        //             {/* TouchableOpacity để đóng menu */}
        //             <TouchableOpacity
        //                 activeOpacity={1}
        //                 onPress={() => { if (isColumnMenuVisible) setIsColumnMenuVisible(false); }}
        //                 style={StyleSheet.absoluteFill} 
        //                 disabled={!isColumnMenuVisible} 
        //             />
        //             <ScrollView
        //                 horizontal
        //                 showsHorizontalScrollIndicator={true}
        //                 contentContainerStyle={styles.scrollViewContent}
        //                 style={styles.horizontalScrollView}
        //                 scrollEventThrottle={16} 
        //             >
        //                 <Block style={{ width: totalPossibleTableWidth }}>
        //                     {renderTableHeader()}
        //                     {renderSearchRow()}
        //                     <FlatList
        //                         data={paginatedData}
        //                         renderItem={({ item, index }) => renderTableRow({ item, index })}
        //                         keyExtractor={(item, index) => item?.id?.toString() ?? `row-${index}`} 
        //                         ListFooterComponent={renderListFooter}
        //                         extraData={{ selectedRowId, visibleColumns }} 
        //                         initialNumToRender={ITEMS_PER_PAGE} 
        //                         maxToRenderPerBatch={10}
        //                         windowSize={10}
        //                         contentContainerStyle={styles.flatListContent}
        //                         keyboardShouldPersistTaps="handled"
        //                     />
        //                 </Block>
        //             </ScrollView>
        //         </Block>
        //     </Block>

        //     {!loading && totalPages > 0 && renderPaginationControls()}
        //     <FilterModal
        //         isVisible={isFilterModalVisible}
        //         onClose={() => setIsFilterModalVisible(false)}
        //         initialFilters={appliedFilters}
        //         onApplyFilters={(newFilters) => {
        //             applyFilters(newFilters);
        //             setIsFilterModalVisible(false); 
        //         }}
        //         onOpenAddPriceList={openAddPriceListModal}
        //     />
        //      <AddPriceListModal
        //         isVisible={isAddPriceListModalVisible}
        //         onClose={() => setIsAddPriceListModalVisible(false)}
        //         onSave={handleSaveNewPriceList}
        //     />
        // </Container>
    );
};

// --- StyleSheet ---
// const styles = StyleSheet.create({
//     horizontalScrollView: {
//         flex: 1,
//     },
//     scrollViewContent: {
//     },
//     flatListContent: {
//        paddingBottom: 10, 
//     },
//     columnMenuStyle: {
//         top: 5, 
//         right: 8,
//         zIndex: 10, 
//         elevation: 5, 
//     }
// });