import React from 'react';
import { ScrollView, FlatList, Dimensions, StyleSheet, ActivityIndicator } from 'react-native'; // Thêm lại Dimensions
import { Container, Block } from '@components';
import { usePricebook } from './usePricebook';

// --- Constants ---
const COLUMN_WIDTHS = {
    maHang: 150,
    tenHang: 250,
    giaVon: 90,
    giaNhapCuoi: 120,
    bangGiaChung: 150,
    tongKho: 100, // Đảm bảo đã thêm cột này nếu bạn đã thêm ở hook
};
const totalTableWidth = Object.values(COLUMN_WIDTHS).reduce((sum, w) => sum + w, 0);

// --- Component Màn hình ---
export const PricebookScreen = () => {
    const {
        loading,
        paginatedData,
        totalPages,
        // currentPage, // Chỉ lấy nếu cần
        renderFilterBar,
        renderTableHeader,
        renderSearchRow,
        renderTableRow,
        renderPaginationControls,
        renderListFooter,
        selectedRowId,
    } = usePricebook(COLUMN_WIDTHS); // <-- **Truyền COLUMN_WIDTHS vào hook nếu hook cần nó**

    return (
        <Container className="flex-1 bg-gray-100">
            {renderFilterBar()}
            <Block className="flex-1">
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={true}
                    contentContainerStyle={styles.scrollViewContent}
                    style={styles.horizontalScrollView}
                >
                    {/* **SỬA Ở ĐÂY: Đặt width trực tiếp bằng totalTableWidth** */}
                    <Block style={{ width: totalTableWidth }}>
                        {renderTableHeader()}
                        {renderSearchRow()}
                        <FlatList
                            data={paginatedData}
                            renderItem={({ item, index }) => renderTableRow({ item, index })} // Đảm bảo hàm này nhận columnWidths nếu cần
                            keyExtractor={(item, index) => item.id || `row-${index}`}
                            ListFooterComponent={renderListFooter}
                            extraData={selectedRowId}
                            initialNumToRender={15}
                            maxToRenderPerBatch={10}
                            windowSize={10}
                            contentContainerStyle={styles.flatListContent}
                            keyboardShouldPersistTaps="handled"
                        />
                    </Block>
                </ScrollView>
            </Block>
            {!loading && totalPages > 1 && renderPaginationControls()}
        </Container>
    );
};

// --- StyleSheet ---
const styles = StyleSheet.create({
    horizontalScrollView: {
        flex: 1,
    },
    scrollViewContent: {
        // flexGrow: 1, // Có thể không cần thiết cho scroll ngang
    },
    flatListContent: {},
    // Các style chi tiết có thể vẫn nằm trong usePricebook.ts hoặc chuyển ra đây nếu muốn
});