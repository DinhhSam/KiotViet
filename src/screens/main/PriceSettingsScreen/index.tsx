import React, { useState, useMemo } from 'react';
import { ScrollView, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { Container, Block, Text } from '@components'; // Thêm Text nếu cần (ví dụ: trong tương lai)
import { Ionicons, AntDesign, Feather } from '@expo/vector-icons';
// **** IMPORT ITEMS_PER_PAGE ****
import { usePricebook, ITEMS_PER_PAGE } from './usePricebook';
import { ColumnVisibilityMenu } from './components/ColumnVisibilityMenu';
import { colors } from '@themes';
// **** IMPORT ColumnKey ****
import { ColumnKey } from './components/columns'; // Giả sử bạn đã export ColumnKey từ columns.ts


// --- Định nghĩa các cột và độ rộng ---
// **** Sử dụng ColumnKey cho kiểu an toàn ****
const COLUMN_WIDTHS: Record<ColumnKey, number> = {
    maHang: 150,
    tenHang: 250,
    tongKho: 100, // Đã thêm tongKho
    giaVon: 120,
    giaNhapCuoi: 120,
    bangGiaChung: 150,
};

// Tính tổng độ rộng dựa trên *tất cả* các cột có thể có
const totalPossibleTableWidth = Object.values(COLUMN_WIDTHS).reduce((sum, w) => sum + w, 0);

// --- Component Màn hình ---
export const PricebookScreen = () => {
    const [isColumnMenuVisible, setIsColumnMenuVisible] = useState(false);

    const {
        loading,
        paginatedData,
        totalPages,
        currentPage, // Có thể cần currentPage để hiển thị hoặc logic khác
        // renderFilterBar: originalRenderFilterBar, // Không cần renderFilterBar từ hook nữa
        renderTableHeader,
        renderSearchRow,
        renderTableRow,
        renderPaginationControls,
        renderListFooter,
        selectedRowId,
        visibleColumns,
        toggleColumnVisibility,
        ALL_COLUMNS, // Đổi tên từ ALL_PRICEBOOK_COLUMNS nếu hook trả về như vậy
        // styles: hookStyles // Bỏ đi nếu không dùng
    } = usePricebook(COLUMN_WIDTHS);

    // Render thanh filter bao gồm nút mở menu cột (Định nghĩa lại trong component)
    const renderFilterBarWithMenu = () => (
        <Block className="flex-row justify-between items-center p-2 bg-white border-b border-gray-200 h-12">
            <TouchableOpacity className="p-1">
                <Feather name="filter" size={24} color={colors.blue[500]} />
            </TouchableOpacity>
            <TouchableOpacity
                className="flex-row items-center bg-green-500 p-2 rounded"
                onPress={() => setIsColumnMenuVisible(prev => !prev)} // Dùng functional update
            >
                <Ionicons name="grid" size={16} color="white" />
                <AntDesign name="down" size={14} color="white" style={{ marginLeft: 4 }} />
            </TouchableOpacity>
        </Block>
    );

    return (
        <Container className="flex-1 bg-gray-100">
            {renderFilterBarWithMenu()}

            {/* Bọc phần menu và bảng để quản lý vị trí tương đối nếu cần */}
            <Block className="flex-1">
                {isColumnMenuVisible && (
                    <ColumnVisibilityMenu
                        allColumns={ALL_COLUMNS}
                        visibleColumns={visibleColumns}
                        onToggleColumn={toggleColumnVisibility}
                        menuStyle={styles.columnMenuStyle} // Áp style zIndex và vị trí
                    />
                )}

                {/* Phần bảng */}
                <Block className="flex-1">
                    {/* TouchableOpacity để đóng menu */}
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={() => { if (isColumnMenuVisible) setIsColumnMenuVisible(false); }}
                        style={StyleSheet.absoluteFill} // Chiếm toàn bộ không gian của Block cha
                        disabled={!isColumnMenuVisible} // Chỉ bắt sự kiện khi menu mở
                    />
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={true}
                        contentContainerStyle={styles.scrollViewContent}
                        style={styles.horizontalScrollView}
                        // Các props scroll khác giữ nguyên
                        // onStartShouldSetResponderCapture={() => true} // Có thể không cần thiết nữa
                        // onResponderTerminationRequest={() => false}  // Có thể không cần thiết nữa
                        scrollEventThrottle={16} // Có thể thêm để tối ưu hiệu năng scroll
                    >
                        <Block style={{ width: totalPossibleTableWidth }}>
                            {renderTableHeader()}
                            {renderSearchRow()}
                            {/* Không cần TouchableOpacity bao bọc FlatList nữa */}
                            <FlatList
                                data={paginatedData}
                                renderItem={({ item, index }) => renderTableRow({ item, index })}
                                keyExtractor={(item, index) => item?.id?.toString() ?? `row-${index}`} // Đảm bảo key là string
                                ListFooterComponent={renderListFooter}
                                extraData={{ selectedRowId, visibleColumns }} // Cập nhật extraData
                                initialNumToRender={ITEMS_PER_PAGE} // **** Sử dụng hằng số đã import ****
                                maxToRenderPerBatch={10}
                                windowSize={10}
                                contentContainerStyle={styles.flatListContent}
                                keyboardShouldPersistTaps="handled"
                                // nestedScrollEnabled={true} // Cân nhắc nếu có scroll lồng nhau phức tạp
                            />
                        </Block>
                    </ScrollView>
                </Block>
            </Block>

            {!loading && totalPages > 0 && renderPaginationControls()}
        </Container>
    );
};

// --- StyleSheet ---
const styles = StyleSheet.create({
    horizontalScrollView: {
        flex: 1,
    },
    scrollViewContent: {
        // backgroundColor: 'transparent', // Đảm bảo trong suốt để TouchableOpacity phía sau hoạt động
    },
    flatListContent: {
       paddingBottom: 10, // Thêm padding để tránh bị che
    },
    columnMenuStyle: {
        top: 5, // Điều chỉnh vị trí menu so với nút bấm
        right: 8,
        zIndex: 10, // Đảm bảo menu nổi lên trên
        elevation: 5, // Cho Android
    }
});