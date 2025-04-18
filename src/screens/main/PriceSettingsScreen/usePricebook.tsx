// src/screens/main/PriceSettingsScreen/usePricebook.ts

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { TouchableOpacity, ActivityIndicator, StyleSheet, View } from 'react-native'; // Thêm View nếu cần
import { Block, Text, TextField, CheckBox } from '@components';
import { AntDesign, Feather, Ionicons } from '@expo/vector-icons';
import { spacing, colors } from '@themes';
import { ALL_PRICEBOOK_COLUMNS, initialVisibilityState, ColumnDefinition, ColumnKey } from './components/columns';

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
}));


// --- StyleSheet Function ---
const createStyles = (columnWidths: Record<ColumnKey, number>) => StyleSheet.create({
    headerColumn: {
        paddingHorizontal: spacing.xii,
        paddingVertical: spacing.viii,
        justifyContent: 'center',
    },
    searchCell: {
        justifyContent: 'center',
        height: 40,
    },
    headerText: {
        color: colors.black,
        textAlign: 'left',
    },
    headerTextCenter: {
        color: colors.black,
        textAlign: 'center',
    },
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
    headerCellCenterOnly: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    cellAlignCenter: {
        textAlign: 'center',
    },
    cellAlignRight: {
        textAlign: 'right',
    },
    columnMenuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing.x,
        paddingHorizontal: spacing.xvi,
    },
    columnMenuCheckbox: {
        marginRight: spacing.xii,
    },
});


// --- Custom Hook ---
export const usePricebook = (columnWidths: Record<ColumnKey, number>) => {
    const styles = useMemo(() => createStyles(columnWidths), [columnWidths]);

    // --- State Management ---
    const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
    const [searchTextMaHang, setSearchTextMaHang] = useState('');
    const [searchTextTenHang, setSearchTextTenHang] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [visibleColumns, setVisibleColumns] = useState<Record<ColumnKey, boolean>>(initialVisibilityState);

    // --- Data Fetching ---
    // (Giữ nguyên)
     useEffect(() => {
        setLoading(true);
        const timer = setTimeout(() => {
            setData(dummyData);
            setLoading(false);
        }, 1000);
        return () => clearTimeout(timer);
    }, []);


    // --- Filtering Logic ---
    // (Giữ nguyên)
     const filteredData = useMemo(() => {
        let result = data;
        const searchMa = searchTextMaHang.toLowerCase().trim();
        const searchTen = searchTextTenHang.toLowerCase().trim();
        if (searchMa) {
            result = result.filter(item => item.maHang.toLowerCase().includes(searchMa));
        }
        if (searchTen) {
            result = result.filter(item => item.tenHang.toLowerCase().includes(searchTen));
        }
        return result;
    }, [data, searchTextMaHang, searchTextTenHang]);


    // --- Reset Page on Filter Change ---
    // (Giữ nguyên)
    useEffect(() => {
        if (!loading) {
            setCurrentPage(1);
            setSelectedRowId(null);
        }
    }, [searchTextMaHang, searchTextTenHang, loading]);

    // --- Pagination Logic ---
    // (Giữ nguyên)
    const totalItems = filteredData.length;
    const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
    const paginatedData = useMemo(() => {
        const validCurrentPage = Math.max(1, Math.min(currentPage, totalPages || 1));
        const startIndex = (validCurrentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        return filteredData.slice(startIndex, endIndex);
    }, [filteredData, currentPage, totalPages]);

    // --- Navigation Function ---
    // (Giữ nguyên)
    const goToPage = useCallback((page: number) => {
        const newPage = Math.max(1, Math.min(page, totalPages || 1));
        setCurrentPage(newPage);
        setSelectedRowId(null);
    }, [totalPages]);

    // --- Column Visibility ---
    // (Giữ nguyên)
    const toggleColumnVisibility = useCallback((key: ColumnKey) => {
        setVisibleColumns(prev => ({ ...prev, [key]: !prev[key] }));
    }, []);
    const activeColumns = useMemo(() => {
        return ALL_PRICEBOOK_COLUMNS.filter(col => visibleColumns[col.key]);
    }, [visibleColumns]);


    // --- Render Functions ---

    const renderFilterBar = useCallback(() => (
        // Không có text trực tiếp ở đây, nên ổn
        <Block className="flex-row justify-between items-center p-2 bg-white border-b border-gray-200 h-12">
            <TouchableOpacity className="p-1">
                <Feather name="filter" size={24} color={colors.blue[500]} />
            </TouchableOpacity>
            {/* Nút menu sẽ do component cha render */}
        </Block>
    ), []);

    const renderTableHeader = useCallback(() => (
        <Block className="flex-row bg-blue-50 border-b-2 border-gray-300">
            {activeColumns.map((col) => (
                <Block
                    key={col.key}
                    style={[
                        styles.headerColumn,
                        { width: columnWidths[col.key] },
                        ['tongKho', 'giaVon', 'giaNhapCuoi', 'bangGiaChung'].includes(col.key) && styles.headerCellCenterOnly
                    ]}
                >
                    {/* Đảm bảo col.title là string hoặc JSX hợp lệ chỉ chứa Text */}
                    {typeof col.title === 'string' ? (
                        <Text
                           type="semiBold14"
                           style={[
                               styles.headerText,
                               ['tongKho', 'giaVon', 'giaNhapCuoi', 'bangGiaChung'].includes(col.key) && styles.headerTextCenter
                           ]}
                           numberOfLines={1}
                        >
                            {col.title}
                        </Text>
                    ) : (
                        // Nếu col.title là JSX, phải đảm bảo nó hợp lệ
                        col.title
                    )}
                </Block>
            ))}
        </Block>
    ), [styles, columnWidths, activeColumns]);

    const renderSearchRow = useCallback(() => (
        <Block className="flex-row p-1 border-b border-gray-200 items-center bg-white">
            {activeColumns.map((col) => (
                <Block key={col.key} style={[styles.searchCell, { width: columnWidths[col.key] }]}>
                    {/* Sử dụng toán tử ba ngôi để trả về null rõ ràng */}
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
                            className="text-xs "
                            inputAlignItems="center"
                        />
                    ) : null /* Trả về null tường minh khi không phải cột cần tìm kiếm */}
                </Block> /* Đảm bảo không có khoảng trắng/xuống dòng sau thẻ này */
            ))}
        </Block>
    ), [searchTextMaHang, searchTextTenHang, styles, columnWidths, activeColumns]);

    const renderTableRow = useCallback(({ item, index }: { item: any; index: number }) => {
        const isSelected = selectedRowId === item.id;
        const baseBgClass = index % 2 === 0 ? 'bg-gray-50' : ' bg-white';
        const finalBgClass = isSelected ? 'bg-blue-100' : baseBgClass;

        // **Hàm trợ giúp để đảm bảo giá trị luôn là string hoặc null/undefined (không phải boolean/object)**
        const formatCellContent = (key: ColumnKey, value: any): string | null | undefined => {
             if (value === null || typeof value === 'undefined') {
                 return '0'; // Hoặc có thể trả về '-' hoặc ''
             }
             if (typeof value === 'boolean') {
                 return value ? 'Có' : 'Không'; // Ví dụ xử lý boolean
             }
             if (typeof value === 'object') {
                 // Cần xử lý object phức tạp hơn nếu có
                 return JSON.stringify(value).substring(0, 20) + '...'; // Ví dụ đơn giản
             }
             // Xử lý số và string
             if (['giaVon', 'giaNhapCuoi', 'bangGiaChung', 'tongKho'].includes(key)) {
                // Sử dụng Number() để chuyển đổi và kiểm tra isNaN
                const numValue = Number(value);
                return isNaN(numValue) ? '0' : numValue.toLocaleString('vi-VN');
             }
             // Mặc định chuyển sang string
             return String(value);
        }


        return (
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setSelectedRowId(prevId => (prevId === item.id ? null : item.id))}
            >
                <Block className={`flex-row ${finalBgClass}`} style={styles.tableRow}>
                    {activeColumns.map((col) => {
                         const textAlignStyle = col.key === 'maHang' || col.key === 'tenHang'
                            ? {}
                            : ['tongKho'].includes(col.key)
                                ? styles.cellAlignCenter
                                : styles.cellAlignRight;

                         // Lấy giá trị và format trước khi đưa vào Text
                         const cellContent = formatCellContent(col.key, item[col.key]);

                        return (
                            // **** Đảm bảo không có khoảng trắng/dấu xuống dòng quanh Text ****
                            <Text
                                key={col.key}
                                type="regular14"
                                style={[styles.tableCell, { width: columnWidths[col.key] }, textAlignStyle]}
                                className="text-gray-900"
                                numberOfLines={col.key === 'tenHang' ? 2 : 1}
                            >
                                {cellContent}
                            </Text>
                            // **** Kết thúc Text ****
                        );
                    })}
                </Block>
            </TouchableOpacity>
        );
    }, [selectedRowId, styles, columnWidths, activeColumns]); // Thêm activeColumns dependency

    const renderPaginationControls = useCallback(() => (
       <Block className="flex-row justify-between items-center p-2 border-t border-gray-300 bg-gray-100 h-14">
            <Block className="flex-row items-center">
                <TouchableOpacity onPress={() => goToPage(1)} disabled={currentPage === 1 || totalPages === 0} className={`p-2 ${currentPage === 1 || totalPages === 0 ? 'opacity-50' : ''}`}>
                    <AntDesign name="stepbackward" size={18} color={colors.black} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => goToPage(currentPage - 1)} disabled={currentPage === 1 || totalPages === 0} className={`p-2 mr-1 ${currentPage === 1 || totalPages === 0 ? 'opacity-50' : ''}`}>
                    <AntDesign name="caretleft" size={18} color={colors.black} />
                </TouchableOpacity>
            </Block>
            <Block className="flex-row items-center">
                 {/* Đã bọc đúng trong Text */}
                <Text type="regular14" className="text-gray-700 mr-1">Trang</Text>
                <Block className="bg-white border border-gray-400 rounded px-2 py-1 mx-1 min-w-[40px] items-center">
                     {/* Đã bọc đúng trong Text */}
                    <Text type="medium14">{totalPages === 0 ? 0 : currentPage}</Text>
                </Block>
                 {/* Đã bọc đúng trong Text */}
                <Text type="regular14" className="text-gray-700 ml-1">/ {totalPages || 0}</Text>
            </Block>
            <Block className="flex-row items-center">
                <TouchableOpacity onPress={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages || totalPages === 0} className={`p-2 ml-1 ${currentPage === totalPages || totalPages === 0 ? 'opacity-50' : ''}`}>
                    <AntDesign name="caretright" size={18} color={colors.black} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => goToPage(totalPages)} disabled={currentPage === totalPages || totalPages === 0} className={`p-2 ${currentPage === totalPages || totalPages === 0 ? 'opacity-50' : ''}`}>
                    <AntDesign name="stepforward" size={18} color={colors.black} />
                </TouchableOpacity>
            </Block>
        </Block>
    ), [currentPage, totalPages, goToPage]);

    const renderListFooter = useCallback(() => {
        if (loading) return <ActivityIndicator size="large" color={colors.primary} className="my-10" />;
        if (!loading && filteredData.length === 0) {
             // Đã bọc đúng trong Text
            return <Block className="items-center justify-center h-40"><Text type="medium14">Không tìm thấy sản phẩm nào.</Text></Block>;
        }
        return null;
    }, [loading, filteredData.length]);

    // --- Trả về ---
    // (Giữ nguyên)
    return {
        loading,
        paginatedData,
        totalPages,
        currentPage,
        renderFilterBar,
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
    };
};