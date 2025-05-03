import React, { useState, useEffect, useCallback } from 'react';
import {
    Modal,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    Platform,
    View,
    KeyboardAvoidingView,
} from 'react-native';
import { Text, TextField } from '@components';
import { Ionicons, MaterialCommunityIcons, AntDesign } from '@expo/vector-icons';
import DateTimePickerModal from "react-native-modal-datetime-picker";



export interface CashBookFilters {
    ledgerType?: 'cash' | 'bank' | 'ewallet' | null;
    accountId?: string | null;
    accountName?: string | null;
    timeRangePreset?: 'thisMonth' | 'custom' | null;
    startDate?: Date | null;
    endDate?: Date | null;
    voucherTypes?: ('receipt' | 'payment')[];
    categorySearchTerm?: string;
    statuses?: ('completed' | 'cancelled')[];
    businessResultAccounting?: 'accounted' | 'unaccounted' | null;
    creatorSearchTerm?: string;
    employeeSearchTerm?: string;
    partnerFilterMode?: 'all' | 'specific';
    partnerSearchTerm?: string;
    partnerPhone?: string;
    includeInDebt?: boolean | null;
    itemsPerPage?: number;
}

interface FilterModalProps {
    isVisible: boolean;
    onClose: () => void;
    onApply: (filters: CashBookFilters) => void;
    initialFilters: CashBookFilters;
}

// --- Constants  ---
const LEDGER_TYPES = [
    { key: 'cash', label: 'Tiền mặt' }, { key: 'bank', label: 'Ngân hàng' },
    { key: 'ewallet', label: 'Ví điện tử' }, { key: null, label: 'Tổng quỹ' },
];
const VOUCHER_TYPES = [{ key: 'receipt', label: 'Phiếu thu' }, { key: 'payment', label: 'Phiếu chi' }];
const STATUSES = [{ key: 'completed', label: 'Đã thanh toán' }, { key: 'cancelled', label: 'Đã hủy' }];
const BUSINESS_RESULT_TYPES = [
    { key: 'accounted', label: 'Có hạch toán' }, { key: 'unaccounted', label: 'Không hạch toán' },
    { key: null, label: 'Tất cả' },
];
const INCLUDE_IN_DEBT_OPTIONS = [{ key: true, label: 'Có' }, { key: false, label: 'Không' }];
const DEFAULT_ITEMS_PER_PAGE = 15;

// --- Default Filters ---
const createDefaultFilters = (): CashBookFilters => ({
    ledgerType: null,
    accountId: null,
    accountName: null,
    timeRangePreset: 'thisMonth',
    startDate: null,
    endDate: null,
    voucherTypes: [],
    categorySearchTerm: '',
    statuses: ['completed'],
    businessResultAccounting: null,
    creatorSearchTerm: '',
    employeeSearchTerm: '',
    partnerFilterMode: 'all',
    partnerSearchTerm: '',
    partnerPhone: '',
    includeInDebt: null,
    itemsPerPage: DEFAULT_ITEMS_PER_PAGE,
});

// --- Component Definition ---

export const FilterModal: React.FC<FilterModalProps> = ({
    isVisible,
    onClose,
    onApply,
    initialFilters,
}) => {

    const [filters, setFilters] = useState<CashBookFilters>(() => ({
        ...createDefaultFilters(),
        ...initialFilters,
    }));
    const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
    const [datePickerMode, setDatePickerMode] = useState<'startDate' | 'endDate'>('startDate');

    useEffect(() => {
        if (isVisible) {
            setFilters({ ...createDefaultFilters(), ...initialFilters });
        }
    }, [isVisible, initialFilters]);


    const handleFilterChange = useCallback((key: keyof CashBookFilters, value: any) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    }, []);

    const handleLedgerTypeSelect = useCallback((typeKey: 'cash' | 'bank' | 'ewallet' | null) => {
        handleFilterChange('ledgerType', typeKey);
        if (typeKey !== 'bank' && typeKey !== 'ewallet') {
            handleFilterChange('accountId', null);
            handleFilterChange('accountName', null);
        }
    }, [handleFilterChange]);

    const handleSelectAccount = useCallback(() => {
        alert('Placeholder: Mở màn hình chọn Tài khoản...');
    }, [handleFilterChange]);

    const handleAddAccount = useCallback(() => {
        alert('Placeholder: Mở màn hình thêm Tài khoản mới...');
    }, []);

    const handleTimePresetSelect = useCallback((preset: 'thisMonth' | 'custom') => {
        handleFilterChange('timeRangePreset', preset);
        if (preset === 'thisMonth') {
            handleFilterChange('startDate', null);
            handleFilterChange('endDate', null);
        }
    }, [handleFilterChange]);

    const showDatePicker = useCallback((mode: 'startDate' | 'endDate') => {
        setDatePickerMode(mode);
        handleTimePresetSelect('custom');
        setDatePickerVisibility(true);
    }, [handleTimePresetSelect]);

    const hideDatePicker = useCallback(() => setDatePickerVisibility(false), []);

    const handleDateConfirm = useCallback((date: Date | undefined) => {
        if (date) { handleFilterChange(datePickerMode, date); }
        hideDatePicker();
    }, [handleFilterChange, datePickerMode, hideDatePicker]);

    const handleVoucherTypeToggle = useCallback((typeKey: 'receipt' | 'payment') => {
        const current = filters.voucherTypes || [];
        handleFilterChange('voucherTypes', current.includes(typeKey) ? current.filter(t => t !== typeKey) : [...current, typeKey]);
    }, [filters.voucherTypes, handleFilterChange]);

    const handleStatusToggle = useCallback((statusKey: 'completed' | 'cancelled') => {
        const current = filters.statuses || [];
        handleFilterChange('statuses', current.includes(statusKey) ? current.filter(s => s !== statusKey) : [...current, statusKey]);
    }, [filters.statuses, handleFilterChange]);

    const handleBusinessResultSelect = useCallback((typeKey: 'accounted' | 'unaccounted' | null) => {
        handleFilterChange('businessResultAccounting', typeKey);
    }, [handleFilterChange]);

    const handlePartnerFilterModeChange = useCallback(() => {
        const nextMode = filters.partnerFilterMode === 'all' ? 'specific' : 'all';
        handleFilterChange('partnerFilterMode', nextMode);
        if (nextMode === 'all') {
            handleFilterChange('partnerSearchTerm', '');
            handleFilterChange('partnerPhone', '');
        }
    }, [filters.partnerFilterMode, handleFilterChange]);

    const handleIncludeInDebtToggle = useCallback((value: boolean) => {
        handleFilterChange('includeInDebt', filters.includeInDebt === value ? null : value);
    }, [filters.includeInDebt, handleFilterChange]);

    const handleItemsPerPageChange = useCallback((text: string) => {
        const num = parseInt(text.replace(/[^0-9]/g, ''), 10);
        handleFilterChange('itemsPerPage', isNaN(num) || num <= 0 ? undefined : num);
    }, [handleFilterChange]);

    const handleReset = useCallback(() => {
        setFilters(createDefaultFilters());
    }, []);

    const handleApply = useCallback(() => {
        const finalFilters = {
            ...filters,
            itemsPerPage: filters.itemsPerPage || DEFAULT_ITEMS_PER_PAGE,
        };
        onApply(finalFilters);
        onClose();
    }, [filters, onApply, onClose]);


    // --- Main Render ---
    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={isVisible}
            onRequestClose={onClose}
            statusBarTranslucent
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.overlay}
            >
                {/* Background mờ */}
                <TouchableOpacity
                    style={StyleSheet.absoluteFill}
                    onPress={onClose}
                    activeOpacity={1}
                />

                {/* Modal Content Container */}
                <View style={styles.modalContainer}>
                    {/* Header */}
                    <View style={styles.header}>
                        <TouchableOpacity onPress={handleReset} style={styles.headerButton}>
                            <Text type='bold12' style={styles.resetText}>Đặt lại</Text>
                        </TouchableOpacity>
                        <Text type='bold16' style={styles.headerTitle}>Bộ lọc</Text>
                        <TouchableOpacity onPress={onClose} style={styles.headerButton}>
                            <Ionicons name="close" size={26} color="#555" />
                        </TouchableOpacity>
                    </View>

                    {/* Scrollable Filter Sections */}
                    <ScrollView
                        style={styles.scrollView}
                        contentContainerStyle={styles.scrollContent}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                    >
                        {/* Section: Quỹ tiền */}
                        <Text type='bold12' style={styles.sectionTitle}>Quỹ tiền</Text>
                        <View style={styles.sectionContent}>
                            {LEDGER_TYPES.map((item, index) => {
                                const isSelected = filters.ledgerType === item.key;
                                return (
                                    <TouchableOpacity key={item.label} onPress={() => handleLedgerTypeSelect(item.key)} style={[styles.optionRow, index < LEDGER_TYPES.length - 1 && styles.optionBorder]}>
                                        <Text type='regular14' style={[styles.optionText, isSelected && styles.optionSelectedText]}>{item.label}</Text>
                                        {isSelected && <Ionicons name="checkmark-circle" size={20} color="#3B82F6" />}
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        {/* Section: Tài khoản (Conditional) */}
                        {(filters.ledgerType === 'bank' || filters.ledgerType === 'ewallet') && (
                            <>
                                <View style={styles.conditionalSectionHeader}>
                                    <Text type='bold12' style={styles.sectionTitle}>Tài khoản</Text>
                                    <TouchableOpacity onPress={handleAddAccount} style={styles.addButton}>
                                        <Ionicons name="add-circle-outline" size={22} color="#3B82F6" />
                                    </TouchableOpacity>
                                </View>
                                <TouchableOpacity onPress={handleSelectAccount} style={styles.selectPlaceholder}>
                                    <Text type='regular14' style={filters.accountId ? styles.selectPlaceholderSelectedText : styles.selectPlaceholderText}>
                                        {filters.accountName || '---Chọn---'}
                                    </Text>
                                    <Ionicons name="chevron-down" size={18} color="#9CA3AF" />
                                </TouchableOpacity>
                            </>
                        )}

                        {/* Section: Thời gian */}
                        <Text type='bold12' style={styles.sectionTitle}>Thời gian</Text>
                        <View style={styles.sectionContent}>
                            <TouchableOpacity onPress={() => handleTimePresetSelect('thisMonth')} style={styles.radioRow}>
                                <Ionicons name={filters.timeRangePreset === 'thisMonth' ? 'radio-button-on' : 'radio-button-off'} size={20} color={filters.timeRangePreset === 'thisMonth' ? '#3B82F6' : '#6B7280'} />
                                <Text type='regular14' style={styles.radioLabel}>Tháng này</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => handleTimePresetSelect('custom')} style={styles.radioRow}>
                                <Ionicons name={filters.timeRangePreset === 'custom' ? 'radio-button-on' : 'radio-button-off'} size={20} color={filters.timeRangePreset === 'custom' ? '#3B82F6' : '#6B7280'} />
                                <Text type='regular14' style={styles.radioLabel}>Lựa chọn khác</Text>
                            </TouchableOpacity>
                            {filters.timeRangePreset === 'custom' && (
                                <View style={styles.dateInputContainer}>
                                    <TouchableOpacity onPress={() => showDatePicker('startDate')} style={styles.dateInputButton}>
                                        <MaterialCommunityIcons name="calendar-arrow-right" size={18} color="#4B5563" />
                                        <Text type='regular12' style={styles.dateInputText}>
                                            {filters.startDate ? filters.startDate.toLocaleDateString('vi-VN') : 'Từ ngày'}
                                        </Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => showDatePicker('endDate')} style={styles.dateInputButton}>
                                        <MaterialCommunityIcons name="calendar-arrow-left" size={18} color="#4B5563" />
                                        <Text type='regular12' style={styles.dateInputText}>
                                            {filters.endDate ? filters.endDate.toLocaleDateString('vi-VN') : 'Đến ngày'}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>

                        {/* Section: Loại chứng từ */}
                        <Text type='bold12' style={styles.sectionTitle}>Loại chứng từ</Text>
                        <View style={styles.buttonGroup}>
                            {VOUCHER_TYPES.map(item => {
                                const isSelected = filters.voucherTypes?.includes(item.key);
                                return (<TouchableOpacity key={item.key} onPress={() => handleVoucherTypeToggle(item.key)} style={[styles.toggleButton, isSelected && styles.toggleButtonSelected]}>
                                    <Text type='regular14' style={[styles.toggleButtonText, isSelected && styles.toggleButtonSelectedText]}>{item.label}</Text>
                                </TouchableOpacity>);
                            })}
                        </View>

                        {/* Section: Loại thu chi (TextField) */}
                        <Text type='bold12' style={styles.sectionTitle}>Loại thu chi</Text>
                        <TextField
                            placeholder="Nhập tên loại thu chi để tìm..."
                            value={filters.categorySearchTerm || ''}
                            onChangeText={(text) => handleFilterChange('categorySearchTerm', text)}
                        />

                        {/* Section: Trạng thái */}
                        <Text type='bold12' style={styles.sectionTitle}>Trạng thái</Text>
                        <View style={styles.buttonGroup}>
                            {STATUSES.map(item => {
                                const isSelected = filters.statuses?.includes(item.key);
                                return (<TouchableOpacity key={item.key} onPress={() => handleStatusToggle(item.key)} style={[styles.toggleButton, isSelected && styles.toggleButtonSelected]}>
                                    <Text type='regular14' style={[styles.toggleButtonText, isSelected && styles.toggleButtonSelectedText]}>{item.label}</Text>
                                </TouchableOpacity>);
                            })}
                        </View>

                        {/* Section: Kết quả kinh doanh */}
                        <Text type='bold12' style={styles.sectionTitle}>Kết quả kinh doanh</Text>
                        <View style={styles.sectionContent}>
                            {BUSINESS_RESULT_TYPES.map((item, index) => {
                                const isSelected = filters.businessResultAccounting === item.key;
                                return (
                                    <TouchableOpacity key={item.label} onPress={() => handleBusinessResultSelect(item.key)} style={[styles.optionRow, index < BUSINESS_RESULT_TYPES.length - 1 && styles.optionBorder]}>
                                        <Text type='regular14' style={[styles.optionText, isSelected && styles.optionSelectedText]}>{item.label}</Text>
                                        {isSelected && <Ionicons name="checkmark-circle" size={20} color="#3B82F6" />}
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        {/* Section: Người tạo */}
                        <Text type='bold12' style={styles.sectionTitle}>Người tạo</Text>
                        <TextField
                            placeholder="Nhập tên hoặc mã người tạo..."
                            value={filters.creatorSearchTerm || ''}
                            onChangeText={(text) => handleFilterChange('creatorSearchTerm', text)}
                        />

                        {/* Section: Nhân viên */}
                        <Text type='bold12' style={styles.sectionTitle}>Nhân viên</Text>
                        <TextField
                            placeholder="Nhập tên..."
                            value={filters.employeeSearchTerm || ''}
                            onChangeText={(text) => handleFilterChange('employeeSearchTerm', text)}
                        />

                        {/* Section: Đối tượng nộp/nhận */}
                        <Text type='bold12' style={styles.sectionTitle}>Đối tượng nộp/nhận</Text>
                        <View style={styles.sectionContent}>
                            <TouchableOpacity onPress={handlePartnerFilterModeChange} style={styles.partnerModeToggle}>
                                <Text type='regular14' style={styles.optionText}>
                                    {filters.partnerFilterMode === 'all' ? 'Tất cả đối tượng' : 'Tìm đối tượng cụ thể'}
                                </Text>
                                <Ionicons name={filters.partnerFilterMode === 'all' ? "chevron-down" : "chevron-up"} size={18} color="#6B7280" />
                            </TouchableOpacity>
                            {filters.partnerFilterMode === 'specific' && (
                                <View style={styles.partnerInputContainer}>
                                    <TextField
                                        placeholder="Tên, mã người nộp/nhận" value={filters.partnerSearchTerm || ''}
                                        onChangeText={(text) => handleFilterChange('partnerSearchTerm', text)}
                                        containerClassName="mb-2 border border-gray-300 rounded-md" // Ví dụ className trực tiếp
                                    />
                                    <TextField
                                        placeholder="Điện thoại" value={filters.partnerPhone || ''}
                                        onChangeText={(text) => handleFilterChange('partnerPhone', text)}
                                        keyboardType="phone-pad"
                                        containerClassName="border border-gray-300 rounded-md"
                                    />
                                </View>
                            )}
                        </View>

                        {/* Section: Tính vào công nợ */}
                        <Text type='bold12' style={styles.sectionTitle}>Tính vào công nợ</Text>
                        <View style={styles.buttonGroup}>
                            {INCLUDE_IN_DEBT_OPTIONS.map(item => {
                                const isSelected = filters.includeInDebt === item.key;
                                return (<TouchableOpacity key={item.label} onPress={() => handleIncludeInDebtToggle(item.key)} style={[styles.toggleButton, isSelected && styles.toggleButtonSelected]}>
                                    <Text type='regular14' style={[styles.toggleButtonText, isSelected && styles.toggleButtonSelectedText]}>{item.label}</Text>
                                </TouchableOpacity>);
                            })}
                        </View>

                        {/* Section: Số bản ghi (TextField) */}
                        <Text type='bold12' style={styles.sectionTitle}>Số bản ghi / trang</Text>
                        <TextField
                            value={filters.itemsPerPage?.toString() ?? ''}
                            onChangeText={handleItemsPerPageChange}
                            placeholder={`Mặc định: ${DEFAULT_ITEMS_PER_PAGE}`}
                            keyboardType="number-pad"
                            maxLength={3}
                        />

                    </ScrollView>

                    {/* Footer: Nút Hoàn tất */}
                    <View style={styles.footer}>
                        <TouchableOpacity onPress={handleApply} activeOpacity={0.8} style={styles.applyButton}>
                            <Text type='bold16' style={styles.applyButtonText}>Hoàn tất</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* --- Date Time Picker Modal --- */}
                <DateTimePickerModal
                    isVisible={isDatePickerVisible} mode="date"
                    onConfirm={handleDateConfirm} onCancel={hideDatePicker}
                    date={filters[datePickerMode] || new Date()}
                    confirmTextIOS="Xác nhận" cancelTextIOS="Hủy" locale="vi"
                    display={Platform.OS === 'ios' ? 'inline' : 'default'}
                />
            </KeyboardAvoidingView>
        </Modal>
    );
};

// --- StyleSheet ---
const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },
    modalContainer: {
        backgroundColor: '#F9FAFB',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: '90%',
        overflow: 'hidden',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
        backgroundColor: 'white',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
    },
    headerButton: { padding: 6 },
    resetText: {
        color: '#3B82F6',
        fontWeight: '600'
    },
    headerTitle: {
        fontWeight: '600',
        color: '#1F2937',
        fontSize: 16
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 20
    },
    sectionTitle: {
        fontWeight: '600',
        color: '#6B7280',
        marginBottom: 8,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        fontSize: 12
    },
    sectionContent: {
        backgroundColor: 'white',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        paddingHorizontal: 12,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1
    },
    optionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14
    },
    optionBorder: {
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6'
    },
    optionText: {
        color: '#374151',
        fontSize: 14
    },
    optionSelectedText: {
        color: '#2563EB',
        fontWeight: '500'
    },
    radioRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10
    },
    radioLabel: {
        marginLeft: 12,
        color: '#374151',
        fontSize: 14
    },
    dateInputContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 12,
        paddingLeft: 28,
        paddingBottom: 8
    },
    dateInputButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 8,
        paddingVertical: 10,
        paddingHorizontal: 8,
        backgroundColor: '#F9FAFB',
        marginHorizontal: 4
    },
    dateInputText: {
        marginLeft: 6,
        color: '#4B5563',
        fontSize: 13
    },
    buttonGroup: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 20
    },
    toggleButton: {
        flex: 1,
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#D1D5DB',
        backgroundColor: 'white',
        alignItems: 'center',
        justifyContent: 'center'
    },
    toggleButtonSelected: {
        backgroundColor: '#DBEAFE',
        borderColor: '#93C5FD'
    },
    toggleButtonText: {
        color: '#374151',
        fontSize: 14
    },
    toggleButtonSelectedText: {
        color: '#1D4ED8',
        fontWeight: '500'
    },
    selectPlaceholder: {
        backgroundColor: 'white',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        paddingVertical: 14,
        paddingHorizontal: 12,
        marginBottom: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1
    },
    selectPlaceholderText: {
        color: '#6B7280',
        fontSize: 14
    },
    selectPlaceholderSelectedText: {
        color: '#1F2937',
        fontSize: 14
    },
    conditionalSectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8
    },
    addButton: {
        padding: 4
    },
    partnerModeToggle: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        marginBottom: 8
    },
    partnerInputContainer: {
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6'
    },
    footer: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
        backgroundColor: 'white'
    },
    applyButton: {
        backgroundColor: '#10B981',
        borderRadius: 10,
        paddingVertical: 14,
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3
    },
    applyButtonText: {
        color: 'white',
        fontWeight: '600',
        fontSize: 16
    },
});

