import React, { useState, useEffect, useCallback } from 'react';
import {
    Modal,
    ScrollView,
    TouchableOpacity,
    Platform,
    View,
    KeyboardAvoidingView,
    StyleSheet,
} from 'react-native';
import { Text, TextField } from '@components';
import { Ionicons, MaterialCommunityIcons, AntDesign } from '@expo/vector-icons';
import DateTimePickerModal from "react-native-modal-datetime-picker";
import clsx from 'clsx';

// --- Interfaces and Constants  ---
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

const LEDGER_TYPES = [
    // { key: 'cash' as const, label: 'Tiền mặt' },
    // { key: 'bank' as const, label: 'Ngân hàng' },
    // { key: 'ewallet' as const, label: 'Ví điện tử' },
    { key: null, label: 'Tổng quỹ' },
];
const VOUCHER_TYPES = [
    { key: 'receipt' as const, label: 'Phiếu thu' },
    { key: 'payment' as const, label: 'Phiếu chi' },
];
const STATUSES = [
    { key: 'completed' as const, label: 'Đã thanh toán' },
    { key: 'cancelled' as const, label: 'Đã hủy' },
];
const BUSINESS_RESULT_TYPES = [
    { key: 'accounted' as const, label: 'Có hạch toán' },
    { key: 'unaccounted' as const, label: 'Không hạch toán' },
    { key: null, label: 'Tất cả' },
];
const INCLUDE_IN_DEBT_OPTIONS = [
    { key: true as const, label: 'Có' },
    { key: false as const, label: 'Không' },
];
const DEFAULT_ITEMS_PER_PAGE = 15;

const createDefaultFilters = (): CashBookFilters => ({
    ledgerType: null,
    accountId: null,
    accountName: null,
    timeRangePreset: 'thisMonth',
    startDate: null,
    endDate: null,
    voucherTypes: [],
    categorySearchTerm: '',
    statuses: [], // Không lọc status mặc định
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
    }, []);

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
        if (date) {
            handleFilterChange(datePickerMode, date);
        }
        hideDatePicker();
    }, [handleFilterChange, datePickerMode, hideDatePicker]);

    const handleVoucherTypeToggle = useCallback((typeKey: 'receipt' | 'payment') => {
        const currentSelected = filters.voucherTypes?.[0];
        if (currentSelected === typeKey) {
            handleFilterChange('voucherTypes', []);
        } else {
            handleFilterChange('voucherTypes', [typeKey]);
        }
    }, [filters.voucherTypes, handleFilterChange]);

    const handleStatusToggle = useCallback((statusKey: 'completed' | 'cancelled') => {
        const currentSelected = filters.statuses?.[0];
        if (currentSelected === statusKey) {
            handleFilterChange('statuses', []);
        } else {
            handleFilterChange('statuses', [statusKey]);
        }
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

    const handleIncludeInDebtToggle = useCallback((valueToSet: boolean) => {
        if (filters.includeInDebt === valueToSet) {
            handleFilterChange('includeInDebt', null);
        } else {
            handleFilterChange('includeInDebt', valueToSet);
        }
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
        console.log('FilterModal: Applying filters:', finalFilters);
        onApply(finalFilters);
    }, [filters, onApply]);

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
                className="flex-1 justify-end bg-black/40"
            >
                <TouchableOpacity
                    style={StyleSheet.absoluteFill}
                    onPress={onClose}
                    activeOpacity={1}
                />
                <View className="bg-gray-50 rounded-t-2xl max-h-[90%] overflow-hidden">
                    <View className="flex-row justify-between items-center px-4 py-3 border-b border-gray-200 bg-white rounded-t-2xl">
                        <TouchableOpacity onPress={handleReset} className="p-1.5">
                            <Text type='bold12' className="text-blue-600 font-semibold">Đặt lại</Text>
                        </TouchableOpacity>
                        <Text type='bold16' className="font-semibold text-gray-800 text-base">Bộ lọc</Text>
                        <TouchableOpacity onPress={onClose} className="p-1.5">
                            <Ionicons name="close" size={26} color="#555" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView
                        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 20 }}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                    >
                        {/* Section: Quỹ tiền */}
                        <Text type='bold12' className="font-semibold text-gray-500 mb-2 uppercase tracking-[0.5px] text-xs">Quỹ tiền</Text>
                        <View className="bg-white rounded-xl border border-gray-200 px-3 mb-5 shadow-sm">
                            {LEDGER_TYPES.map((item, index) => {
                                const isSelected = filters.ledgerType === item.key;
                                return (
                                    <TouchableOpacity
                                        key={item.label}
                                        onPress={() => handleLedgerTypeSelect(item.key)}
                                        className={clsx(
                                            "flex-row justify-between items-center py-3.5",
                                            index < LEDGER_TYPES.length - 1 && "border-b border-gray-100"
                                        )}
                                    >
                                        <Text type='regular14' className={clsx(
                                            "text-gray-700 text-sm",
                                            isSelected && "text-blue-600 font-medium"
                                        )}>{item.label}</Text>
                                        {isSelected && <Ionicons name="checkmark-circle" size={20} color="#3B82F6" />}
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        {/* Section: Tài khoản (Conditional) */}
                        {/* {(filters.ledgerType === 'bank' || filters.ledgerType === 'ewallet') && (
                            <>
                                <View className="flex-row justify-between items-center mb-2">
                                    <Text type='bold12' className="font-semibold text-gray-500 uppercase tracking-[0.5px] text-xs">Tài khoản</Text>
                                    <TouchableOpacity onPress={handleAddAccount} className="p-1">
                                        <Ionicons name="add-circle-outline" size={22} color="#3B82F6" />
                                    </TouchableOpacity>
                                </View>
                                <TouchableOpacity
                                    onPress={handleSelectAccount}
                                    className="bg-white rounded-xl border border-gray-200 py-3.5 px-3 mb-5 flex-row justify-between items-center shadow-sm"
                                >
                                    <Text type='regular14' className={clsx(
                                        filters.accountId ? "text-gray-800 text-sm" : "text-gray-500 text-sm",
                                    )}>
                                        {filters.accountName || '---Chọn---'}
                                    </Text>
                                    <Ionicons name="chevron-down" size={18} color="#9CA3AF" />
                                </TouchableOpacity>
                            </>
                        )} */}

                        {/* Section: Thời gian */}
                        <Text type='bold12' className="font-semibold text-gray-500 mb-2 uppercase tracking-[0.5px] text-xs">Thời gian</Text>
                        <View className="bg-white rounded-xl border border-gray-200 px-3 mb-5 shadow-sm">
                            <TouchableOpacity onPress={() => handleTimePresetSelect('thisMonth')} className="flex-row items-center py-2.5">
                                <Ionicons name={filters.timeRangePreset === 'thisMonth' ? 'radio-button-on' : 'radio-button-off'} size={20} color={filters.timeRangePreset === 'thisMonth' ? '#3B82F6' : '#6B7280'} />
                                <Text type='regular14' className="ml-3 text-gray-700 text-sm">Tháng này</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => handleTimePresetSelect('custom')} className="flex-row items-center py-2.5">
                                <Ionicons name={filters.timeRangePreset === 'custom' ? 'radio-button-on' : 'radio-button-off'} size={20} color={filters.timeRangePreset === 'custom' ? '#3B82F6' : '#6B7280'} />
                                <Text type='regular14' className="ml-3 text-gray-700 text-sm">Lựa chọn khác</Text>
                            </TouchableOpacity>
                            {filters.timeRangePreset === 'custom' && (
                                <View className="flex-row justify-around mt-3 pl-7 pb-2">
                                    <TouchableOpacity onPress={() => showDatePicker('startDate')} className="flex-1 flex-row items-center justify-center border border-gray-300 rounded-lg py-2.5 px-2 bg-gray-50 mx-1">
                                        <MaterialCommunityIcons name="calendar-arrow-right" size={18} color="#4B5563" />
                                        <Text type='regular12' className="ml-1.5 text-gray-600 text-[13px]">
                                            {filters.startDate ? filters.startDate.toLocaleDateString('vi-VN') : 'Từ ngày'}
                                        </Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => showDatePicker('endDate')} className="flex-1 flex-row items-center justify-center border border-gray-300 rounded-lg py-2.5 px-2 bg-gray-50 mx-1">
                                        <MaterialCommunityIcons name="calendar-arrow-left" size={18} color="#4B5563" />
                                        <Text type='regular12' className="ml-1.5 text-gray-600 text-[13px]">
                                            {filters.endDate ? filters.endDate.toLocaleDateString('vi-VN') : 'Đến ngày'}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>

                        {/* Section: Loại chứng từ */}
                        <Text type='bold12' className="font-semibold text-gray-500 mb-2 uppercase tracking-[0.5px] text-xs">Loại chứng từ</Text>
                        <View className="flex-row gap-3 mb-5">
                            {VOUCHER_TYPES.map(item => {
                                const isSelected = filters.voucherTypes?.includes(item.key);
                                return (
                                    <TouchableOpacity
                                        key={item.key}
                                        onPress={() => handleVoucherTypeToggle(item.key)}
                                        className={clsx(
                                            "flex-1 py-2.5 px-3 rounded-lg border bg-white items-center justify-center",
                                            isSelected ? "border-blue-500 bg-blue-50" : "border-gray-300"
                                        )}
                                    >
                                        <Text type='regular14' className={clsx(
                                            isSelected ? "text-blue-600 font-medium" : "text-gray-700",
                                            "text-sm"
                                        )}>{item.label}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        {/* Section: Loại thu chi */}
                        {/* <Text type='bold12' className="font-semibold text-gray-500 mb-2 uppercase tracking-[0.5px] text-xs">Loại thu chi</Text>
                        <TextField
                            placeholder="Nhập tên loại thu chi để tìm..."
                            value={filters.categorySearchTerm || ''}
                            onChangeText={(text) => handleFilterChange('categorySearchTerm', text)}
                            containerClassName="mb-5"
                        /> */}

                        {/* Section: Trạng thái */}
                        <Text type='bold12' className="font-semibold text-gray-500 mb-2 uppercase tracking-[0.5px] text-xs">Trạng thái</Text>
                        <View className="flex-row gap-3 mb-5">
                            {STATUSES.map(item => {
                                const isSelected = filters.statuses?.includes(item.key);
                                return (
                                    <TouchableOpacity
                                        key={item.key}
                                        onPress={() => handleStatusToggle(item.key)}
                                        className={clsx(
                                            "flex-1 py-2.5 px-3 rounded-lg border bg-white items-center justify-center",
                                            isSelected ? "border-blue-500 bg-blue-50" : "border-gray-300"
                                        )}
                                    >
                                        <Text type='regular14' className={clsx(
                                            isSelected ? "text-blue-600 font-medium" : "text-gray-700",
                                            "text-sm"
                                        )}>{item.label}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        {/* Section: Kết quả kinh doanh */}
                        <Text type='bold12' className="font-semibold text-gray-500 mb-2 uppercase tracking-[0.5px] text-xs">Kết quả kinh doanh</Text>
                        <View className="bg-white rounded-xl border border-gray-200 px-3 mb-5 shadow-sm">
                            {BUSINESS_RESULT_TYPES.map((item, index) => {
                                const isSelected = filters.businessResultAccounting === item.key;
                                return (
                                    <TouchableOpacity
                                        key={item.label}
                                        onPress={() => handleBusinessResultSelect(item.key)}
                                        className={clsx(
                                            "flex-row justify-between items-center py-3.5",
                                            index < BUSINESS_RESULT_TYPES.length - 1 && "border-b border-gray-100"
                                        )}
                                    >
                                        <Text type='regular14' className={clsx(
                                            "text-gray-700 text-sm",
                                            isSelected && "text-blue-600 font-medium"
                                        )}>{item.label}</Text>
                                        {isSelected && <Ionicons name="checkmark-circle" size={20} color="#3B82F6" />}
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        {/* Section: Người tạo */}
                        {/* <Text type='bold12' className="font-semibold text-gray-500 mb-2 uppercase tracking-[0.5px] text-xs">Người tạo</Text>
                        <TextField
                            placeholder="Nhập tên hoặc mã người tạo..."
                            value={filters.creatorSearchTerm || ''}
                            onChangeText={(text) => handleFilterChange('creatorSearchTerm', text)}
                            containerClassName="mb-5"
                        /> */}

                        {/* Section: Nhân viên */}
                        <Text type='bold12' className="font-semibold text-gray-500 mb-2 uppercase tracking-[0.5px] text-xs">Nhân viên</Text>
                        <TextField
                            placeholder="Nhập tên..."
                            value={filters.employeeSearchTerm || ''}
                            onChangeText={(text) => handleFilterChange('employeeSearchTerm', text)}
                            containerClassName="mb-5"
                        />

                        {/* Section: Đối tượng nộp/nhận */}
                        <Text type='bold12' className="font-semibold text-gray-500 mb-2 uppercase tracking-[0.5px] text-xs">Đối tượng nộp/nhận</Text>
                        <View className="bg-white rounded-xl border border-gray-200 px-3 mb-5 shadow-sm">
                            <TouchableOpacity
                                onPress={handlePartnerFilterModeChange}
                                className="flex-row justify-between items-center py-2.5 mb-2"
                            >
                                <Text type='regular14' className="text-gray-700 text-sm">
                                    {filters.partnerFilterMode === 'all' ? 'Tất cả đối tượng' : 'Tìm đối tượng cụ thể'}
                                </Text>
                                <Ionicons name={filters.partnerFilterMode === 'all' ? "chevron-down" : "chevron-up"} size={18} color="#6B7280" />
                            </TouchableOpacity>
                            {filters.partnerFilterMode === 'specific' && (
                                <View className="pt-3 border-t border-gray-100">
                                    <TextField
                                        placeholder="Tên, mã người nộp/nhận"
                                        value={filters.partnerSearchTerm || ''}
                                        onChangeText={(text) => handleFilterChange('partnerSearchTerm', text)}
                                        containerClassName="mb-2"
                                    />
                                    <TextField
                                        placeholder="Điện thoại"
                                        value={filters.partnerPhone || ''}
                                        onChangeText={(text) => handleFilterChange('partnerPhone', text)}
                                        keyboardType="phone-pad"
                                    />
                                </View>
                            )}
                        </View>

                        {/* Section: Tính vào công nợ */}
                        <Text type='bold12' className="font-semibold text-gray-500 mb-2 uppercase tracking-[0.5px] text-xs">Tính vào công nợ</Text>
                        <View className="flex-row gap-3 mb-5">
                            {INCLUDE_IN_DEBT_OPTIONS.map(item => {
                                const isSelected = filters.includeInDebt === item.key;
                                return (
                                    <TouchableOpacity
                                        key={item.label}
                                        onPress={() => handleIncludeInDebtToggle(item.key)}
                                        className={clsx(
                                            "flex-1 py-2.5 px-3 rounded-lg border bg-white items-center justify-center",
                                            isSelected ? "border-blue-500 bg-blue-50" : "border-gray-300"
                                        )}
                                    >
                                        <Text type='regular14' className={clsx(
                                            isSelected ? "text-blue-600 font-medium" : "text-gray-700",
                                            "text-sm"
                                        )}>{item.label}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        {/* Section: Số bản ghi */}
                        <Text type='bold12' className="font-semibold text-gray-500 mb-2 uppercase tracking-[0.5px] text-xs">Số bản ghi / trang</Text>
                        <TextField
                            value={filters.itemsPerPage?.toString() ?? ''}
                            onChangeText={handleItemsPerPageChange}
                            placeholder={`Mặc định: ${DEFAULT_ITEMS_PER_PAGE}`}
                            keyboardType="number-pad"
                            maxLength={3}
                            containerClassName="mb-5"
                        />
                    </ScrollView>

                    <View className="p-4 border-t border-gray-200 bg-white">
                        <TouchableOpacity
                            onPress={handleApply}
                            activeOpacity={0.8}
                            className="bg-green-500 rounded-[10px] py-3.5 items-center shadow-md"
                        >
                            <Text type='bold16' className="text-white font-semibold text-base">Hoàn tất</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <DateTimePickerModal
                    isVisible={isDatePickerVisible}
                    mode="date"
                    onConfirm={handleDateConfirm}
                    onCancel={hideDatePicker}
                    date={filters[datePickerMode] || new Date()}
                    confirmTextIOS="Xác nhận"
                    cancelTextIOS="Hủy"
                    locale="vi"
                    display={Platform.OS === 'ios' ? 'inline' : 'default'}
                />
            </KeyboardAvoidingView>
        </Modal>
    );
};