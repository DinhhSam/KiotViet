// src/screens/main/PriceSettingsScreen/columns.ts (Hoặc đặt trong usePricebook.ts)
export type ColumnKey = 'maHang' | 'tenHang' | 'tongKho' | 'giaVon' | 'giaNhapCuoi' | 'bangGiaChung';

export interface ColumnDefinition {
    key: ColumnKey;
    title: string;
    initialVisible: boolean;
    // Có thể thêm các thuộc tính khác nếu cần, ví dụ: align: 'left' | 'center' | 'right'
}

export const ALL_PRICEBOOK_COLUMNS: ColumnDefinition[] = [
    { key: 'maHang', title: 'Mã hàng', initialVisible: true },
    { key: 'tenHang', title: 'Tên hàng', initialVisible: true },
    { key: 'tongKho', title: 'Tổng kho', initialVisible: true },
    { key: 'giaVon', title: 'Giá vốn', initialVisible: true },
    { key: 'giaNhapCuoi', title: 'Giá nhập cuối', initialVisible: true },
    { key: 'bangGiaChung', title: 'Bảng giá chung', initialVisible: true },
];

// Tạo một Record cho trạng thái hiển thị ban đầu
export const initialVisibilityState = ALL_PRICEBOOK_COLUMNS.reduce((acc, col) => {
    acc[col.key] = col.initialVisible;
    return acc;
}, {} as Record<ColumnKey, boolean>);