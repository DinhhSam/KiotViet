// src/screens/main/PriceSettingsScreen/usePricebook.ts

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { Block, Text, TextField } from '@components';
import { AntDesign, Feather, Ionicons } from '@expo/vector-icons';
import { spacing, colors } from '@themes';

// --- Constants ---
const ITEMS_PER_PAGE = 15;
// **XÓA KHỎI ĐÂY:** const COLUMN_WIDTHS = { ... };
// **XÓA KHỎI ĐÂY:** const totalTableWidth = ...;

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
// Hàm tạo styles nhận columnWidths
const createStyles = (columnWidths: Record<string, number>) => StyleSheet.create({
    headerColumn: {
        paddingHorizontal: spacing.xii,
        paddingVertical: spacing.viii,
        justifyContent: 'center',
    },
    searchCell: {
        paddingHorizontal: spacing.viii,
        justifyContent: 'center',
    },
    headerText: {
        color: colors.black,
        textAlign: 'left',
    },
    headerTextCenter: {
        color: colors.black,
        textAlign: 'center',
    },
    tableCell: {
        paddingVertical: spacing.xii,
        paddingHorizontal: spacing.xii,
        textAlignVertical: 'center',
    },
    headerCellCenterOnly: {
        justifyContent: 'center',
        paddingTop: spacing.vi,
        paddingBottom: spacing.vi + 8 + spacing.iv,
    },
});

// --- Custom Hook ---
// **1. Sửa Signature: Nhận columnWidths làm tham số**
export const usePricebook = (columnWidths: Record<string, number>) => {
    // **2. Tạo styles bên trong hook, sử dụng columnWidths từ tham số**
    const styles = useMemo(() => createStyles(columnWidths), [columnWidths]);

    // --- State Management ---
    const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
    const [searchTextMaHang, setSearchTextMaHang] = useState('');
    const [searchTextTenHang, setSearchTextTenHang] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // --- Data Fetching ---
    useEffect(() => {
        setLoading(true);
        setTimeout(() => {
            setData(dummyData);
            setLoading(false);
        }, 1000);
    }, []);

    // --- Filtering Logic ---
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
    useEffect(() => {
        if (!loading) {
            setCurrentPage(1);
        }
    }, [searchTextMaHang, searchTextTenHang, loading]);

    // --- Pagination Logic ---
    const totalItems = filteredData.length;
    const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
    const paginatedData = useMemo(() => {
        const adjustedCurrentPage = Math.max(1, Math.min(currentPage, totalPages || 1));
        const startIndex = (adjustedCurrentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        return filteredData.slice(startIndex, endIndex);
    }, [filteredData, currentPage, totalPages]);

    // --- Navigation Function ---
    const goToPage = useCallback((page: number) => {
        const newPage = Math.max(1, Math.min(page, totalPages || 1));
        setCurrentPage(newPage);
    }, [totalPages]);

    // --- Render Functions ---
    const renderFilterBar = useCallback(() => (
        <Block className="flex-row justify-between items-center p-2 bg-white border-b border-gray-200">
            <TouchableOpacity className="p-1">
                <Feather name="filter" size={24} color={colors.blue[500]} />
            </TouchableOpacity>
            <TouchableOpacity className="flex-row items-center bg-green-500 p-2 rounded">
                <Ionicons name="grid" size={16} color="white" />
                <AntDesign name="down" size={14} color="white" style={{ marginLeft: 4 }} />
            </TouchableOpacity>
        </Block>
    ), []);

    // **3. Cập nhật renderTableHeader: Sử dụng columnWidths (tham số) và styles**
    const renderTableHeader = useCallback(() => (
        <Block className="flex-row bg-blue-50 p-1 border-b border-gray-300">
            <Block style={[styles.headerColumn, { width: columnWidths.maHang }]}>
                <Text type="semiBold14" style={styles.headerText}>Mã hàng</Text>
            </Block>
            <Block style={[styles.headerColumn, { width: columnWidths.tenHang }]}>
                <Text type="semiBold14" style={styles.headerText}>Tên hàng</Text>
            </Block>
            <Block style={[styles.headerColumn, styles.headerCellCenterOnly, { width: columnWidths.tongKho }]}>
                <Text type="semiBold14" style={styles.headerTextCenter}>Tổng kho</Text>
            </Block>
            <Block style={[styles.headerColumn, styles.headerCellCenterOnly, { width: columnWidths.giaVon }]}>
                <Text type="semiBold14" style={styles.headerTextCenter}>Giá vốn</Text>
            </Block>
            <Block style={[styles.headerColumn, styles.headerCellCenterOnly, { width: columnWidths.giaNhapCuoi }]}>
                <Text type="semiBold14" style={styles.headerTextCenter}>Giá nhập cuối</Text>
            </Block>
            <Block style={[styles.headerColumn, styles.headerCellCenterOnly, { width: columnWidths.bangGiaChung }]}>
                <Text type="semiBold14" style={styles.headerTextCenter}>Bảng giá chung</Text>
            </Block>
        </Block>
    ), [styles, columnWidths]); // Thêm dependency

    // **4. Cập nhật renderSearchRow: Sử dụng columnWidths (tham số) và styles**
    const renderSearchRow = useCallback(() => (
        <Block className="flex-row p-2 border-b border-gray-200 items-center">
            <Block style={[styles.searchCell, { width: columnWidths.maHang }]}>
                <TextField
                    placeholder="Tìm mã hàng"
                    value={searchTextMaHang}
                    onChangeText={setSearchTextMaHang}
                    containerClassName="rounded h-8 border-0 bg-white"
                    className="text-xs pl-0 pr-2"
                    inputAlignItems="center"
                />
            </Block>
            <Block style={[styles.searchCell, { width: columnWidths.tenHang }]}>
                <TextField
                    placeholder="Tìm tên hàng"
                    value={searchTextTenHang}
                    onChangeText={setSearchTextTenHang}
                    containerClassName="rounded h-8 border-0 bg-white"
                    className="text-xs pl-0 pr-2"
                    inputAlignItems="center"
                />
            </Block>
            <Block style={[styles.searchCell, { width: columnWidths.tongKho }]} />
            <Block style={[styles.searchCell, { width: columnWidths.giaVon }]} />
            <Block style={[styles.searchCell, { width: columnWidths.giaNhapCuoi }]} />
            <Block style={[styles.searchCell, { width: columnWidths.bangGiaChung }]} />
        </Block>
    ), [searchTextMaHang, searchTextTenHang, styles, columnWidths]); // Thêm dependency

    // **5. Cập nhật renderTableRow: Sửa typo và dùng columnWidths, styles**
    const renderTableRow = useCallback(({ item, index }: { item: any; index: number }) => {
        const isSelected = selectedRowId === item.id;
        const baseBgClass = index % 2 === 0 ? 'bg-white' : 'bg-gray-50';
        const finalBgClass = isSelected ? 'bg-blue-100' : baseBgClass;

        return (
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => {
                    setSelectedRowId(prevId => (prevId === item.id ? null : item.id));
                }}
            >
                <Block className={`flex-row border-b border-gray-200 items-center ${finalBgClass}`}>
                    <Text type="regular14" style={[styles.tableCell, { width: columnWidths.maHang }]} className="text-gray-900 text-left" numberOfLines={1}>{item.maHang}</Text>
                    <Text type="regular14" style={[styles.tableCell, { width: columnWidths.tenHang }]} className="text-gray-900 text-left" numberOfLines={2}>{item.tenHang}</Text>
                    <Text type="regular14" style={[styles.tableCell, { width: columnWidths.tongKho }]} className="text-gray-900 text-center">{item.tongKho?.toLocaleString() ?? '0'}</Text>
                    <Text type="regular14" style={[styles.tableCell, { width: columnWidths.giaVon }]} className="text-gray-900 text-right">{item.giaVon?.toLocaleString() ?? '0'}</Text>
                    <Text type="regular14" style={[styles.tableCell, { width: columnWidths.giaNhapCuoi }]} className="text-gray-900 text-right">{item.giaNhapCuoi?.toLocaleString() ?? '0'}</Text>
                    <Text type="regular14" style={[styles.tableCell, { width: columnWidths.bangGiaChung }]} className="text-blue-600 text-center">{item.bangGiaChung?.toLocaleString() ?? '0'}</Text>
                </Block>
            </TouchableOpacity>
        );
    }, [selectedRowId, styles, columnWidths]); // Thêm dependency

    const renderPaginationControls = useCallback(() => (
       // Giữ nguyên Pagination
       <Block className="flex-row justify-between items-center p-2 border-t border-gray-300 bg-gray-100 h-14">
            <Block className="flex-row items-center">
                <TouchableOpacity onPress={() => goToPage(1)} disabled={currentPage === 1 || totalPages === 0} className="p-2">
                    <AntDesign name="stepbackward" size={18} color={(currentPage === 1 || totalPages === 0) ? colors.black + '60' : colors.black} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => goToPage(currentPage - 1)} disabled={currentPage === 1 || totalPages === 0} className="p-2 mr-2">
                    <AntDesign name="caretleft" size={18} color={(currentPage === 1 || totalPages === 0) ? colors.black + '60' : colors.black} />
                </TouchableOpacity>
            </Block>
            <Block className="flex-row items-center">
                <Text type="regular14" className="text-gray-700">Trang</Text>
                <Block className="bg-white border border-gray-400 rounded px-2 py-1 mx-1 min-w-[40px] items-center">
                    <Text type="medium14">{totalPages === 0 ? 0 : currentPage}</Text>
                </Block>
                <Text type="regular14" className="text-gray-700">/ {totalPages || 0}</Text>
            </Block>
            <Block className="flex-row items-center">
                <TouchableOpacity onPress={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages || totalPages === 0} className="p-2 ml-2">
                    <AntDesign name="caretright" size={18} color={(currentPage === totalPages || totalPages === 0) ? colors.black + '60' : colors.black} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => goToPage(totalPages)} disabled={currentPage === totalPages || totalPages === 0} className="p-2">
                    <AntDesign name="stepforward" size={18} color={(currentPage === totalPages || totalPages === 0) ? colors.black + '60' : colors.black} />
                </TouchableOpacity>
            </Block>
        </Block>
    ), [currentPage, totalPages, goToPage]);

    const renderListFooter = useCallback(() => {
        // Giữ nguyên List Footer
        if (loading) return <ActivityIndicator size="large" color={colors.primary} className="my-10" />;
        if (!loading && filteredData.length === 0) {
            return <Block className="items-center justify-center h-40"><Text type="medium14">Không tìm thấy sản phẩm nào.</Text></Block>;
        }
        return null;
    }, [loading, filteredData.length]);

    // --- Trả về ---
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
    };
};