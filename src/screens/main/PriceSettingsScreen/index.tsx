import React, { useState, useEffect } from 'react';
import { ScrollView, FlatList, StyleSheet, TouchableOpacity, Alert, Dimensions } from 'react-native';
import { Container, Block, Text } from '@components';
import { Ionicons, AntDesign, Feather } from '@expo/vector-icons';
import { usePricebook, ITEMS_PER_PAGE } from './usePricebook';
import { ColumnVisibilityMenu } from './components/ColumnVisibilityMenu';
import { colors } from '@themes';
import { ColumnKey } from './components/columns';
import { FilterModal } from './components/FilterModal';
import { AddPriceListModal, PriceListData, mapPriceListDataToPriceSheet } from './components/FilterModal/components/AddPriceListModal';
import ProductService from '../../../firebase/service/productService';
import { useAppSelector } from '@hooks';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const COLUMN_WIDTH_RATIOS: Record<ColumnKey, number> = {
  maHang: 0.2,
  tenHang: 0.3,
  tongKho: 0.1,
  giavon: 0.15,
  giaNhapCuoi: 0.15,
  bangGiaChung: 0.1,
};

const COLUMN_WIDTHS: Record<ColumnKey, number> = Object.keys(COLUMN_WIDTH_RATIOS).reduce(
  (acc, key) => {
    acc[key as ColumnKey] = SCREEN_WIDTH * COLUMN_WIDTH_RATIOS[key as ColumnKey];
    return acc;
  },
  {} as Record<ColumnKey, number>
);

const totalPossibleTableWidth = SCREEN_WIDTH;

export const PricebookScreen = () => {
  // State nhóm hàng (categories) lấy từ Firestore
  const [productGroups, setProductGroups] = useState([]);
  const [loadingGroups, setLoadingGroups] = useState(false);

  // State bảng giá lấy từ Firestore
  const [priceSheets, setPriceSheets] = useState([]);
  const [loadingPriceSheets, setLoadingPriceSheets] = useState(false);

  // Modal và menu
  const [isColumnMenuVisible, setIsColumnMenuVisible] = useState(false);
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [isAddPriceListModalVisible, setIsAddPriceListModalVisible] = useState(false);

  // Lấy user và branchId từ redux hoặc context
  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch || 'branch10';

  // Lấy nhóm hàng khi mount hoặc branchId thay đổi
  useEffect(() => {
    const fetchProductGroups = async () => {
      setLoadingGroups(true);
      try {
        const groups = await ProductService.getAllProductCategories(branchId);
        setProductGroups(groups);
      } catch (error) {
        console.error('Lỗi khi lấy nhóm hàng:', error);
        setProductGroups([]);
      } finally {
        setLoadingGroups(false);
      }
    };
    fetchProductGroups();
  }, [branchId]);

  // Lấy bảng giá khi mount hoặc branchId thay đổi
  useEffect(() => {
    const fetchPriceSheets = async () => {
      setLoadingPriceSheets(true);
      try {
        const sheets = await ProductService.getAllPriceSheets(branchId);
        setPriceSheets(sheets);
      } catch (error) {
        console.error('Lỗi khi lấy bảng giá:', error);
        setPriceSheets([]);
      } finally {
        setLoadingPriceSheets(false);
      }
    };
    fetchPriceSheets();
  }, [branchId]);

  // Hook quản lý bảng giá và dữ liệu hiển thị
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
    addNewPriceSheet,
    refreshPriceSheets,
  } = usePricebook(COLUMN_WIDTHS);

  // Mở modal thêm bảng giá
  const openAddPriceListModal = () => setIsAddPriceListModalVisible(true);

  // Lưu bảng giá mới
  const handleSaveNewPriceList = async (newData: PriceListData) => {
  try {
    if (!newData.name) throw new Error('Tên bảng giá không được để trống');
    if (!newData.effectiveStartDate || !newData.effectiveEndDate)
      throw new Error('Vui lòng chọn ngày hiệu lực');

    const priceSheetData = mapPriceListDataToPriceSheet(newData, branchId);
    const priceSheetId = await ProductService.createPriceSheet(priceSheetData);
    const newPriceSheet = { id: priceSheetId, ...priceSheetData };
    addNewPriceSheet(newPriceSheet);

    Alert.alert('Thành công', `Tạo bảng giá ${priceSheetId} thành công`);
    setIsAddPriceListModalVisible(false);

  } catch (error: any) {
    console.error('Lỗi chi tiết:', error);
    Alert.alert('Lỗi', error.message || 'Đã có lỗi khi tạo bảng giá');
  }
};

  // Thanh lọc + menu cột
  const renderFilterBarWithMenu = () => (
    <Block className="flex-row justify-between items-center p-2 bg-white border-b border-gray-200 h-12">
      <TouchableOpacity className="p-1" onPress={() => setIsFilterModalVisible(true)}>
        <Feather name="filter" size={24} color={colors.blue[500]} />
      </TouchableOpacity>
      <TouchableOpacity
        className="flex-row items-center bg-green-500 p-2 rounded"
        onPress={() => setIsColumnMenuVisible((prev) => !prev)}
      >
        <Ionicons name="grid" size={16} color="white" />
        <AntDesign name="down" size={14} color="white" style={{ marginLeft: 4 }} />
      </TouchableOpacity>
    </Block>
  );

  return (
    <Container className="flex-1 bg-gray-100">
      {renderFilterBarWithMenu()}

      <Block className="flex-1">
        {isColumnMenuVisible && (
          <ColumnVisibilityMenu
            allColumns={ALL_COLUMNS}
            visibleColumns={visibleColumns}
            onToggleColumn={toggleColumnVisibility}
            menuStyle={styles.columnMenuStyle}
          />
        )}
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => {
            if (isColumnMenuVisible) setIsColumnMenuVisible(false);
          }}
          style={StyleSheet.absoluteFill}
          disabled={!isColumnMenuVisible}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={true}
          contentContainerStyle={styles.scrollViewContent}
          style={styles.horizontalScrollView}
          scrollEventThrottle={16}
        >
          <Block style={{ width: totalPossibleTableWidth }}>
            {renderTableHeader()}
            {renderSearchRow()}
            <FlatList
              data={paginatedData}
              renderItem={({ item, index }) => renderTableRow({ item, index })}
              keyExtractor={(item, index) => item?.id?.toString() ?? `row-${index}`}
              ListFooterComponent={renderListFooter}
              extraData={{ selectedRowId, visibleColumns }}
              initialNumToRender={ITEMS_PER_PAGE}
              maxToRenderPerBatch={10}
              windowSize={10}
              contentContainerStyle={styles.flatListContent}
              keyboardShouldPersistTaps="handled"
            />
          </Block>
        </ScrollView>
      </Block>

      {!loading && totalPages > 0 && renderPaginationControls()}

      <FilterModal
        isVisible={isFilterModalVisible}
        onClose={() => setIsFilterModalVisible(false)}
        initialFilters={appliedFilters}
        onApplyFilters={(newFilters) => {
          applyFilters(newFilters);
          setIsFilterModalVisible(false);
        }}
        onOpenAddPriceList={openAddPriceListModal}
        productGroupsData={productGroups}
        priceListsData={priceSheets}
      />

      <AddPriceListModal
        isVisible={isAddPriceListModalVisible}
        onClose={() => setIsAddPriceListModalVisible(false)}
        onSave={handleSaveNewPriceList}
      />
    </Container>
  );
};

const styles = StyleSheet.create({
  horizontalScrollView: {
    flex: 1,
  },
  scrollViewContent: {},
  flatListContent: {
    paddingBottom: 10,
  },
  columnMenuStyle: {
    top: 5,
    right: 8,
    zIndex: 10,
    elevation: 5,
  },
});
