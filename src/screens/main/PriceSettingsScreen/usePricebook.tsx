import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { Block, Text, TextField } from '@components';
import { AntDesign, Feather } from '@expo/vector-icons';
import { spacing, colors } from '@themes';

// Import types và constants từ các module liên quan
import {
    ALL_PRICEBOOK_COLUMNS,
    initialVisibilityState,
    ColumnDefinition,
    ColumnKey,
} from './components/columns';
import { AppliedFilters } from './components/FilterModal';
import { InventoryStatusType } from './components/FilterModal/components/InventoryFilter';

// --- Constants ---
export const ITEMS_PER_PAGE = 15;

// --- Dummy Data ---
const dummyData = Array.from({ length: 100 }).map((_, i) => ({
    id: `SP${12511520 + i}`,
    maHang: `SP${12511520 + i}`,
    tenHang: `Sản phẩm ${i + 1} rất dài để test scroll ngang xem sao nhé bạn`,
    tongKho: 20 + i * 2,
    giaVon: 50000 + i * 100,
    giaNhapCuoi: 55000 + i * 90,
    bangGiaChung: 60000 + i * 110,
    nhomHangId: `nhom${(i % 5) + 1}`,
    bangGiaIds: i % 3 === 0 ? ['chung', 'si'] : ['chung'],
}));

// --- StyleSheet Function ---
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
            borderBottomColor: colors.black + '15', // Nên dùng colors.border hoặc tương tự nếu có
            alignItems: 'stretch',
        },
        tableCell: {
            paddingVertical: spacing.xii,
            paddingHorizontal: spacing.xii,
            textAlignVertical: 'center',
            minHeight: 50, // Đảm bảo chiều cao tối thiểu cho các ô
        },
        headerCellCenterOnly: { justifyContent: 'center', alignItems: 'center' },
        cellAlignCenter: { textAlign: 'center' },
        cellAlignRight: { textAlign: 'right' },
        columnMenuItem: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: spacing.x,
            paddingHorizontal: spacing.xvi,
        },
        columnMenuCheckbox: { marginRight: spacing.xii },
    });

// --- Initial Filter Values ---
const initialAppliedFilters: AppliedFilters = {
    selectedPriceLists: [],
    selectedProductGroupId: null,
    inventoryStatus: 'all',
    salePriceOperator: null,
    salePriceValue1: null,
    salePriceValue2: null,
    recordsPerPage: ITEMS_PER_PAGE,
};

// --- Custom Hook: usePricebook ---
export const usePricebook = (columnWidths: Record<ColumnKey, number>) => {
    const styles = useMemo(() => createStyles(columnWidths), [columnWidths]);
    const [appliedFilters, setAppliedFilters] =
        useState<AppliedFilters>(initialAppliedFilters);
    const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
    const [searchTextMaHang, setSearchTextMaHang] = useState('');
    const [searchTextTenHang, setSearchTextTenHang] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [visibleColumns, setVisibleColumns] = useState<Record<ColumnKey, boolean>>(
        initialVisibilityState
    );

    // --- Effects ---
    useEffect(() => {
        setLoading(true);
        const timer = setTimeout(() => {
            setData(dummyData);
            setLoading(false);
        }, 500);
        return () => clearTimeout(timer);
    }, []);


    useEffect(() => {
        if (!loading) {
            setCurrentPage(1);
            setSelectedRowId(null);
        }
    }, [searchTextMaHang, searchTextTenHang, appliedFilters, loading]);

    // --- Memoized Data ---
    // Filtered Data
    const filteredData = useMemo(() => {
        let result = [...data];

        // 1. Lọc theo văn bản tìm kiếm
        const searchMa = searchTextMaHang.toLowerCase().trim();
        const searchTen = searchTextTenHang.toLowerCase().trim();
        if (searchMa) {
            result = result.filter((item) =>
                (item.maHang ?? '').toLowerCase().includes(searchMa)
            );
        }
        if (searchTen) {
            result = result.filter((item) =>
                (item.tenHang ?? '').toLowerCase().includes(searchTen)
            );
        }


        // 2. Lọc theo bảng giá
        if (appliedFilters.selectedPriceLists.length > 0) {
            result = result.filter((item) =>
                appliedFilters.selectedPriceLists.some((id) =>
                    (item.bangGiaIds || []).includes(id)
                )
            );
        }


        // 3. Lọc theo nhóm sản phẩm
        if (appliedFilters.selectedProductGroupId !== null) {
            result = result.filter(
                (item) => item.nhomHangId === appliedFilters.selectedProductGroupId
            );
        }

        // 4. Lọc theo trạng thái tồn kho
        if (
            appliedFilters.inventoryStatus &&
            appliedFilters.inventoryStatus !== 'all'
        ) {
            const status = appliedFilters.inventoryStatus;
            result = result.filter((item) => {
                const stock = item.tongKho ?? 0;
                if (status === 'in_stock') return stock > 0;
                if (status === 'out_of_stock') return stock <= 0;
                return true;
            });
        }


        // 5. Lọc theo giá bán
        if (
            appliedFilters.salePriceOperator &&
            appliedFilters.salePriceValue1 !== null
        ) {
            const priceField = 'bangGiaChung';

            result = result.filter((item) => {
                const price = item[priceField] ?? 0;
                const value1 = appliedFilters.salePriceValue1!;

                switch (appliedFilters.salePriceOperator) {
                    case 'eq':
                        return price === value1;
                    case 'gte':
                        return price >= value1;
                    case 'lte':
                        return price <= value1;
                    case 'between':
                        if (appliedFilters.salePriceValue2 !== null) {
                            const value2 = appliedFilters.salePriceValue2!;
                            const minVal = Math.min(value1, value2);
                            const maxVal = Math.max(value1, value2);
                            return price >= minVal && price <= maxVal;
                        }
                        return false;
                    default:
                        return true;
                }
            });
        }

        return result;
    }, [data, searchTextMaHang, searchTextTenHang, appliedFilters]);


    // Dữ liệu được đánh số trang
    const recordsPerPage = appliedFilters.recordsPerPage || ITEMS_PER_PAGE;
    const totalItems = filteredData.length;
    const totalPages = Math.ceil(totalItems / recordsPerPage);
    const paginatedData = useMemo(() => {
        // Đảm bảo trang hiện tại hợp lệ sau khi lọc
        const validCurrentPage = Math.max(1, Math.min(currentPage, totalPages || 1));
        const startIndex = (validCurrentPage - 1) * recordsPerPage;
        const endIndex = startIndex + recordsPerPage;
        return filteredData.slice(startIndex, endIndex);
    }, [filteredData, currentPage, totalPages, recordsPerPage]);

    // Các cột hoạt động để hiển thị
    const activeColumns = useMemo(
        () => ALL_PRICEBOOK_COLUMNS.filter((col) => visibleColumns[col.key]),
        [visibleColumns]
    );

    // --- Callbacks ---
    // Áp dụng bộ lọc
    const applyFilters = useCallback(
        (newFilters: AppliedFilters) => {
            const validRecordsPerPage = Math.max(
                1,
                newFilters.recordsPerPage || ITEMS_PER_PAGE
            );
            setAppliedFilters({ ...newFilters, recordsPerPage: validRecordsPerPage });
        },
        []
    );


    // Tới trang cụ thể
    const goToPage = useCallback(
        (page: number) => {
            const newPage = Math.max(1, Math.min(page, totalPages || 1));
            setCurrentPage(newPage);
            setSelectedRowId(null);
        },
        [totalPages]
    );


    // Chuyển đổi chế độ hiển thị cột
    const toggleColumnVisibility = useCallback((key: ColumnKey) => {
        setVisibleColumns((prev) => ({ ...prev, [key]: !prev[key] }));
    }, []);

    // --- Render Functions ---
    const formatCellContent = useCallback(
        (key: ColumnKey, value: any): string => {
            if (value === null || typeof value === 'undefined') return '0';
            if (typeof value === 'boolean') return value ? 'Có' : 'Không';
            if (typeof value === 'object')
                return JSON.stringify(value).substring(0, 30) + '...';

            // Format số cho các cột cụ thể
            if (
                ['giaVon', 'giaNhapCuoi', 'bangGiaChung', 'tongKho'].includes(key)
            ) {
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
            const baseBgClass = index % 2 === 0 ? 'bg-gray-50' : 'bg-white'; // Tailwind class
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
        [
            selectedRowId,
            styles,
            columnWidths,
            activeColumns,
            formatCellContent,
        ]
    );

    const renderPaginationControls = useCallback(() => {
        const iconColor = colors.black;
        const disabledOpacity = 'opacity-50';
        return (
            <Block className="flex-row justify-between items-center p-2 border-t border-gray-300 bg-gray-100 h-14">
                {/* Left Controls */}
                <Block className="flex-row items-center">
                    <TouchableOpacity
                        onPress={() => goToPage(1)}
                        disabled={currentPage === 1 || totalPages === 0}
                        className={`p-2 ${currentPage === 1 || totalPages === 0 ? disabledOpacity : ''
                            }`}
                    >
                        <AntDesign name="stepbackward" size={18} color={iconColor} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => goToPage(currentPage - 1)}
                        disabled={currentPage === 1 || totalPages === 0}
                        className={`p-2 mr-1 ${currentPage === 1 || totalPages === 0 ? disabledOpacity : ''
                            }`}
                    >
                        <AntDesign name="caretleft" size={18} color={iconColor} />
                    </TouchableOpacity>
                </Block>

                {/* Center Info */}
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

                {/* Right Controls */}
                <Block className="flex-row items-center">
                    <TouchableOpacity
                        onPress={() => goToPage(currentPage + 1)}
                        disabled={currentPage === totalPages || totalPages === 0}
                        className={`p-2 ml-1 ${currentPage === totalPages || totalPages === 0
                                ? disabledOpacity
                                : ''
                            }`}
                    >
                        <AntDesign name="caretright" size={18} color={iconColor} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => goToPage(totalPages)}
                        disabled={currentPage === totalPages || totalPages === 0}
                        className={`p-2 ${currentPage === totalPages || totalPages === 0
                                ? disabledOpacity
                                : ''
                            }`}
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
        if (!loading && filteredData.length === 0) {
            return (
                <Block className="items-center justify-center h-40">
                    <Text type="medium14">Không tìm thấy sản phẩm nào.</Text>
                </Block>
            );
        }
        return null;
    }, [loading, filteredData.length]);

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
                                containerClassName="rounded h-7 bg-white my-1"
                                className="text-xs"
                                inputAlignItems="center"
                            />
                        ) : col.key === 'tenHang' ? (
                            <TextField
                                placeholder="Tìm tên"
                                value={searchTextTenHang}
                                onChangeText={setSearchTextTenHang}
                                containerClassName="rounded h-7 bg-white my-1"
                                className="text-xs"
                                inputAlignItems="center"
                            />
                        ) : null}
                    </Block>
                ))}
            </Block>
        );
    }, [searchTextMaHang, searchTextTenHang, styles, columnWidths, activeColumns]);

    // --- Return Value ---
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
    };
};