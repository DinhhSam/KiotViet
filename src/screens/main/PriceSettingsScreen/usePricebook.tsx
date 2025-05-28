import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { Block, Text, TextField } from '@components';
import { AntDesign } from '@expo/vector-icons';
import { spacing, colors } from '@themes';
import { useAppSelector } from '@hooks';
import {
  ALL_PRICEBOOK_COLUMNS,
  initialVisibilityState,
  ColumnKey,
} from './components/columns';
import { AppliedFilters } from './components/FilterModal';
import ProductService from '../../../firebase/service/productService';

export const ITEMS_PER_PAGE = 15;

const createStyles = (columnWidths: Record<ColumnKey, number>) =>
  StyleSheet.create({
    headerColumn: {
      paddingHorizontal: spacing.xii,
      paddingVertical: spacing.viii,
      justifyContent: 'center',
    },
    searchCell: { justifyContent: 'center', height: 40 },
    headerText: { color: colors.black, textAlign: 'left' },
    headerTextCenter: { color: colors.black, textAlign: 'center' },
    tableRow: {
      borderBottomWidth: 1,
      borderBottomColor: colors.black + '15',
      alignItems: 'stretch',
    },
    tableCell: {
      paddingVertical: spacing.xii,
      paddingHorizontal: spacing.xii,
      textAlignVertical: 'center',
      minHeight: 50,
    },
    headerCellCenterOnly: { justifyContent: 'center', alignItems: 'center' },
    cellAlignCenter: { textAlign: 'center' },
    cellAlignRight: { textAlign: 'right' },
  });

const initialAppliedFilters: AppliedFilters = {
  selectedPriceLists: [],
  selectedProductGroupId: null,
  inventoryStatus: 'all',
  salePriceOperator: null,
  salePriceValue1: null,
  salePriceValue2: null,
  salePriceCompareType: null,
  recordsPerPage: ITEMS_PER_PAGE,
};

export const usePricebook = (columnWidths: Record<ColumnKey, number>) => {
  const styles = useMemo(() => createStyles(columnWidths), [columnWidths]);

  const [appliedFilters, setAppliedFilters] = useState<AppliedFilters>(initialAppliedFilters);
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [searchTextMaHang, setSearchTextMaHang] = useState('');
  const [searchTextTenHang, setSearchTextTenHang] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleColumns, setVisibleColumns] = useState<Record<ColumnKey, boolean>>(initialVisibilityState);

  // State nhóm hàng (danh mục)
  const [productGroups, setProductGroups] = useState<{id: string; name: string}[]>([]);

  // State bảng giá
  const [priceSheets, setPriceSheets] = useState<any[]>([]);

  // Lấy user, branchId từ redux hoặc context
  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch || 'branch10';

  // Lấy nhóm hàng khi branchId thay đổi
  useEffect(() => {
    if (!branchId) return;

    const fetchProductGroups = async () => {
      try {
        const categories = await ProductService.getAllProductCategories(branchId);
        const groups = categories.map(cat => ({
          id: cat.id,
          name: cat.name || 'N/A',
        }));
        setProductGroups(groups);
      } catch (error) {
        console.error('Lỗi khi lấy nhóm hàng:', error);
      }
    };

    fetchProductGroups();
  }, [branchId]);

  // Lấy tất cả bảng giá khi branchId thay đổi
  useEffect(() => {
    if (!branchId) return;

    const fetchPriceSheets = async () => {
      try {
        const sheets = await ProductService.getAllPriceSheets(branchId);
        setPriceSheets(sheets);
      } catch (error) {
        console.error('Lỗi khi lấy bảng giá:', error);
        setPriceSheets([]);
      }
    };

    fetchPriceSheets();
  }, [branchId]);

  // Hàm lấy và lọc dữ liệu chính
  const fetchAndFilterData = useCallback(async () => {
    setLoading(true);
    try {
      let result: any[] = [];

      // Debug: In ra bộ lọc đang áp dụng
      console.log('Applied filters:', appliedFilters);
      console.log('Search text:', { maHang: searchTextMaHang, tenHang: searchTextTenHang });

      // Chuẩn bị bộ lọc cho Firebase
      const filterData = {
        priceSheet: appliedFilters.selectedPriceLists.length > 0 ? appliedFilters.selectedPriceLists : undefined,
        categories: appliedFilters.selectedProductGroupId ? [appliedFilters.selectedProductGroupId] : undefined,
        inventory:
          appliedFilters.inventoryStatus === 'below_min'
            ? 'under_stock'
            : appliedFilters.inventoryStatus === 'above_max'
            ? 'over_stock'
            : appliedFilters.inventoryStatus === 'out_of_stock'
            ? 'out_of_stock'
            : appliedFilters.inventoryStatus === 'in_stock'
            ? 'in_stock'
            : undefined,
        price:
          appliedFilters.salePriceOperator === '>'
            ? 'greatThan'
            : appliedFilters.salePriceOperator === '>='
            ? 'greatThanEqual'
            : appliedFilters.salePriceOperator === '<'
            ? 'lessThan'
            : appliedFilters.salePriceOperator === '<='
            ? 'lessThanEqual'
            : appliedFilters.salePriceOperator === '='
            ? 'equal'
            : undefined,
        comparePrice: appliedFilters.salePriceValue1,
        compareType: appliedFilters.salePriceCompareType,
      };

      console.log('appliedFilters.selectedPriceLists:', appliedFilters.selectedPriceLists);
      console.log('Filter data:', filterData);
      console.log('filterData.priceSheet:', filterData.priceSheet);

      const hasPriceSheetFilter = filterData.priceSheet && filterData.priceSheet.length > 0;

      if (hasPriceSheetFilter) {
        // Gọi filterPriceSheet nếu có priceSheet hợp lệ
        const filteredFromFirestore = await ProductService.filterPriceSheet(branchId, filterData);
        console.log('Data from filterPriceSheet:', filteredFromFirestore);
        result = filteredFromFirestore.map((item) => ({
          id: item.id || '',
          maHang: item.id || '',
          tenHang: item.name || '',
          tongKho: item.inventory?.current || 0,
          giaVon: item.costPrice || 0,
          giaNhapCuoi: item.importPrice || 0,
          bangGiaChung: item.sellingPrice || 0,
          nhomHangId: item.category?.id || item.category || '',
          bangGiaIds: item.priceSheet ? [item.priceSheet] : ['chung'],
        }));
      } else {
        const uniquePriceSheets = Array.from(
          new Map(priceSheets.map((sheet) => [sheet.id, sheet])).values()
        );
        result = uniquePriceSheets.map((sheet) => ({
          id: sheet.id || '',
          maHang: sheet.id || '',
          tenHang: sheet.name || '',
          tongKho: sheet.inventory?.current || 0,
          giaVon: sheet.giaVon || sheet.costPrice || 0,
          giaNhapCuoi: sheet.giaNhapCuoi || 0,
          bangGiaChung: sheet.bangGiaChung || sheet.sellingPrice || 0,
          nhomHangId: sheet.category || '',
          bangGiaIds: sheet.bangGiaIds || ['chung'],
        }));

        // Áp dụng các bộ lọc khác cục bộ nếu có
        if (filterData.categories && filterData.categories.length > 0) {
          result = result.filter(
            (item) => item.nhomHangId && filterData.categories!.includes(item.nhomHangId)
          );
          console.log('After categories filter:', result);
        }

        if (filterData.inventory) {
          result = result.filter((item) => {
            const current = item.tongKho || 0;
            const minStock = item.inventory?.minStock || 0;
            const maxStock = item.inventory?.maxStock || 0;
            switch (filterData.inventory) {
              case 'over_stock':
                return current > maxStock;
              case 'under_stock':
                return current < minStock;
              case 'out_of_stock':
                return current === 0;
              case 'in_stock':
                return current > 0;
              default:
                return true;
            }
          });
          console.log('After inventory filter:', result);
        }

        if (filterData.price && filterData.compareType && filterData.comparePrice !== undefined) {
          result = result.filter((item) => {
            let basePrice: number;
            switch (filterData.compareType) {
              case 'cost':
                basePrice = item.giaVon || 0;
                break;
              case 'importPrice':
                basePrice = item.giaNhapCuoi || item.giaVon || 0;
                break;
              case 'general':
                basePrice = item.bangGiaChung || 0;
                break;
              default:
                return true;
            }

            const compareValue = filterData.comparePrice || 0;
            switch (filterData.price) {
              case 'lessThan':
                return basePrice < compareValue;
              case 'lessThanEqual':
                return basePrice <= compareValue;
              case 'equal':
                return basePrice === compareValue;
              case 'greatThan':
                return basePrice > compareValue;
              case 'greatThanEqual':
                return basePrice >= compareValue;
              default:
                return true;
            }
          });
          console.log('After price filter:', result);
        }
      }

      // Lọc cục bộ theo mã và tên
      const searchMa = searchTextMaHang.toLowerCase().trim();
      const searchTen = searchTextTenHang.toLowerCase().trim();
      if (searchMa) {
        result = result.filter((item) =>
          (item.maHang ?? '').toLowerCase().includes(searchMa)
        );
        console.log('After maHang filter:', result);
      }
      if (searchTen) {
        result = result.filter((item) =>
          (item.tenHang ?? '').toLowerCase().includes(searchTen)
        );
        console.log('After tenHang filter:', result);
      }

      console.log('Final result:', result);
      setData(result);
    } catch (error: any) {
      console.error('Lỗi khi lấy và lọc dữ liệu:', error.message);
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [branchId, searchTextMaHang, searchTextTenHang, appliedFilters, priceSheets]);

  useEffect(() => {
    let isMounted = true;
    if (isMounted) {
      fetchAndFilterData();
    }
    return () => {
      isMounted = false;
    };
  }, [fetchAndFilterData]);

  const recordsPerPage = appliedFilters.recordsPerPage || ITEMS_PER_PAGE;
  const totalItems = data.length;
  const totalPages = Math.ceil(totalItems / recordsPerPage);

  const paginatedData = useMemo(() => {
    const validCurrentPage = Math.max(1, Math.min(currentPage, totalPages || 1));
    const startIndex = (validCurrentPage - 1) * recordsPerPage;
    const endIndex = startIndex + recordsPerPage;
    return data.slice(startIndex, endIndex);
  }, [data, currentPage, totalPages, recordsPerPage]);

  const activeColumns = useMemo(
    () => ALL_PRICEBOOK_COLUMNS.filter((col) => visibleColumns[col.key]),
    [visibleColumns]
  );

  const applyFilters = useCallback(
    (newFilters: AppliedFilters) => {
      const validRecordsPerPage = Math.max(1, newFilters.recordsPerPage || ITEMS_PER_PAGE);
      setAppliedFilters({ ...newFilters, recordsPerPage: validRecordsPerPage });
      setCurrentPage(1); // Reset về trang 1 khi áp dụng bộ lọc mới
    },
    []
  );

  const goToPage = useCallback(
    (page: number) => {
      const newPage = Math.max(1, Math.min(page, totalPages || 1));
      setCurrentPage(newPage);
      setSelectedRowId(null);
    },
    [totalPages]
  );

  const toggleColumnVisibility = useCallback((key: ColumnKey) => {
    setVisibleColumns((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const formatCellContent = useCallback(
    (key: ColumnKey, value: any): string => {
      if (value === null || typeof value === 'undefined') return '0';
      if (typeof value === 'boolean') return value ? 'Có' : 'Không';
      if (typeof value === 'object')
        return JSON.stringify(value).substring(0, 30) + '...';

      if (['giaVon', 'giaNhapCuoi', 'bangGiaChung', 'tongKho'].includes(key)) {
        const numValue = Number(value);
        return isNaN(numValue) ? '0' : numValue.toLocaleString('vi-VN');
      }

      return String(value);
    },
    []
  );

  const renderTableRow = useCallback(
    ({ item, index }: { item: any; index: number }) => {
      const isSelected = selectedRowId === item.id;
      const baseBgClass = index % 2 === 0 ? 'bg-gray-50' : 'bg-white';
      const finalBgClass = isSelected ? 'bg-blue-100' : baseBgClass;

      return (
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() =>
            setSelectedRowId((prevId) => (prevId === item.id ? null : item.id))
          }
        >
          <Block className={`flex-row ${finalBgClass}`} style={styles.tableRow}>
            {activeColumns.map((col) => {
              const textAlignStyle =
                col.key === 'maHang' || col.key === 'tenHang'
                  ? {}
                  : ['tongKho'].includes(col.key)
                  ? styles.cellAlignCenter
                  : styles.cellAlignRight;
              const cellContent = formatCellContent(col.key, item[col.key]);

              return (
                <Text
                  key={col.key}
                  type="regular14"
                  style={[
                    styles.tableCell,
                    { width: columnWidths[col.key] },
                    textAlignStyle,
                  ]}
                  className="text-gray-900"
                  numberOfLines={col.key === 'tenHang' ? 2 : 1}
                >
                  {cellContent}
                </Text>
              );
            })}
          </Block>
        </TouchableOpacity>
      );
    },
    [selectedRowId, styles, columnWidths, activeColumns, formatCellContent]
  );

  const renderPaginationControls = useCallback(() => {
    const iconColor = colors.black;
    const disabledOpacity = 'opacity-50';
    return (
      <Block className="flex-row justify-between items-center p-2 border-t border-gray-300 bg-gray-100 h-14">
        <Block className="flex-row items-center">
          <TouchableOpacity
            onPress={() => goToPage(1)}
            disabled={currentPage === 1 || totalPages === 0}
            className={`p-2 ${currentPage === 1 || totalPages === 0 ? disabledOpacity : ''}`}
          >
            <AntDesign name="stepbackward" size={18} color={iconColor} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1 || totalPages === 0}
            className={`p-2 mr-1 ${currentPage === 1 || totalPages === 0 ? disabledOpacity : ''}`}
          >
            <AntDesign name="caretleft" size={18} color={iconColor} />
          </TouchableOpacity>
        </Block>
        <Block className="flex-row items-center">
          <Text type="regular14" className="text-gray-700 mr-1">
            Trang
          </Text>
          <Block className="bg-white border border-gray-400 rounded px-2 py-1 mx-1 min-w-[40px] items-center">
            <Text type="medium14">{totalPages === 0 ? 0 : currentPage}</Text>
          </Block>
          <Text type="regular14" className="text-gray-700 ml-1">
            / {totalPages || 0}
          </Text>
        </Block>
        <Block className="flex-row items-center">
          <TouchableOpacity
            onPress={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages || totalPages === 0}
            className={`p-2 ml-1 ${currentPage === totalPages || totalPages === 0 ? disabledOpacity : ''}`}
          >
            <AntDesign name="caretright" size={18} color={iconColor} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => goToPage(totalPages)}
            disabled={currentPage === totalPages || totalPages === 0}
            className={`p-2 ${currentPage === totalPages || totalPages === 0 ? disabledOpacity : ''}`}
          >
            <AntDesign name="stepforward" size={18} color={iconColor} />
          </TouchableOpacity>
        </Block>
      </Block>
    );
  }, [currentPage, totalPages, goToPage]);

  const renderListFooter = useCallback(() => {
    if (loading) {
      return <ActivityIndicator size="large" color={colors.primary} className="my-10" />;
    }
    if (!loading && data.length === 0) {
      return (
        <Block className="items-center justify-center h-40">
          <Text type="medium14">Không tìm thấy sản phẩm nào.</Text>
        </Block>
      );
    }
    return null;
  }, [loading, data.length]);

  const renderTableHeader = useCallback(() => {
    return (
      <Block className="flex-row bg-blue-50 border-b-2 border-gray-300">
        {activeColumns.map((col) => {
          const isCenterAligned = [
            'tongKho',
            'giaVon',
            'giaNhapCuoi',
            'bangGiaChung',
          ].includes(col.key);
          const headerStyle = isCenterAligned
            ? styles.headerCellCenterOnly
            : {};

          return (
            <Block
              key={col.key}
              style={[styles.headerColumn, { width: columnWidths[col.key] }, headerStyle]}
            >
              {typeof col.title === 'string' ? (
                <Text
                  type="semiBold14"
                  style={[
                    styles.headerText,
                    isCenterAligned && styles.headerTextCenter,
                  ]}
                  numberOfLines={1}
                >
                  {col.title}
                </Text>
              ) : (
                col.title
              )}
            </Block>
          );
        })}
      </Block>
    );
  }, [styles, columnWidths, activeColumns]);

  const renderSearchRow = useCallback(() => {
    return (
      <Block className="flex-row p-1 border-b border-gray-200 items-center bg-white">
        {activeColumns.map((col) => (
          <Block
            key={col.key}
            style={[styles.searchCell, { width: columnWidths[col.key] }]}
          >
            {col.key === 'maHang' ? (
              <TextField
                placeholder="Tìm mã"
                value={searchTextMaHang}
                onChangeText={setSearchTextMaHang}
                containerClassName="rounded h-7 bg-white my-1 border-0"
                className="text-xs"
                inputAlignItems="center"
              />
            ) : col.key === 'tenHang' ? (
              <TextField
                placeholder="Tìm tên"
                value={searchTextTenHang}
                onChangeText={setSearchTextTenHang}
                containerClassName="rounded h-7 bg-white my-1 border-0"
                className="text-xs"
                inputAlignItems="center"
              />
            ) : null}
          </Block>
        ))}
      </Block>
    );
  }, [searchTextMaHang, searchTextTenHang, styles, columnWidths, activeColumns]);

  return {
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
    ALL_COLUMNS: ALL_PRICEBOOK_COLUMNS,
    styles,
    appliedFilters,
    applyFilters,
    refreshPriceSheets: fetchAndFilterData,
    productGroups,
  };
};
