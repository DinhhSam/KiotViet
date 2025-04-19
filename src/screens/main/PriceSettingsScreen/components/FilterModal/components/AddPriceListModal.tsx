import React, { useState } from 'react';
import { TouchableOpacity, Platform, StyleSheet, FlatList, View } from 'react-native';
import { Modal, Block, Text, TextField, Button } from '@components';
import { AntDesign, Ionicons } from '@expo/vector-icons';
import { colors } from '@themes';
import clsx from 'clsx';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { generateTimeSlots } from '@utils/dateTime';

export interface AddPriceListModalProps {
    isVisible: boolean;
    onClose: () => void;
    onSave: (data: PriceListData) => void;
}

const timeSlots = generateTimeSlots();

// --- Dữ liệu mẫu (Bạn sẽ thay thế bằng dữ liệu thật) ---
interface SelectableItem { id: string; name: string; }
const mockBranches: SelectableItem[] = [{ id: 'cn1', name: 'Chi nhánh Trung Tâm' }, { id: 'cn2', name: 'Chi nhánh Quận 1' }, { id: 'cn3', name: 'Chi nhánh Thủ Đức' }];
const mockSellers: SelectableItem[] = [{ id: 'nv1', name: 'Nguyễn Trọng Hiếu' }, { id: 'nv2', name: 'Nguyễn Văn Hoài' }, { id: 'nv3', name: 'Bùi Xuân Tú' }, { id: 'nv4', name: 'Thanh Trung' }, { id: 'nv5', name: 'ĐẠI LÝ BA THU' }];
const mockCustomerGroups: SelectableItem[] = [{ id: 'gr1', name: 'Khách hàng VIP' }, { id: 'gr2', name: 'Khách sỉ' }, { id: 'gr3', name: 'Khách online' }];

export interface PriceListData {
    name: string;
    startDate: Date | null;
    endTime: string | null;
    status: 'apply' | 'not_apply';
    branchScope: 'all' | 'specific'; 
    selectedBranchIds: string[];    
    sellerScope: 'all' | 'specific'; 
    selectedSellerIds: string[];    
    customerScope: 'all' | 'group';   
    selectedCustomerGroupIds: string[]; 
}

export const AddPriceListModal = ({ isVisible, onClose, onSave }: AddPriceListModalProps) => {
    // --- State cho Tab Thông tin ---
    const [activeTab, setActiveTab] = useState<'info' | 'scope' | 'advanced'>('info');
    const [priceListName, setPriceListName] = useState('');
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endTime, setEndTime] = useState<string | null>(null);
    const [status, setStatus] = useState<'apply' | 'not_apply'>('apply');
    const [showStartDatePicker, setShowStartDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);

    // --- State cho Tab Phạm vi áp dụng ---
    const [branchScope, setBranchScope] = useState<'all' | 'specific'>('specific');
    const [sellerScope, setSellerScope] = useState<'all' | 'specific'>('all');
    const [customerScope, setCustomerScope] = useState<'all' | 'group'>('all');
    const [branchSearch, setBranchSearch] = useState('');
    const [sellerSearch, setSellerSearch] = useState('');
    const [customerGroupSearch, setCustomerGroupSearch] = useState('');
    const [showBranchDropdown, setShowBranchDropdown] = useState(false);
    const [showSellerDropdown, setShowSellerDropdown] = useState(false);
    const [showCustomerGroupDropdown, setShowCustomerGroupDropdown] = useState(false);
    const [selectedBranches, setSelectedBranches] = useState<SelectableItem[]>([]);
    const [selectedSellers, setSelectedSellers] = useState<SelectableItem[]>([]);
    const [selectedCustomerGroups, setSelectedCustomerGroups] = useState<SelectableItem[]>([]);

    // --- State cho Tab Thiết lập nâng cao ---
    const [priceCalculationBase, setPriceCalculationBase] = useState('Giá nhập cuối');
    const [priceOperator, setPriceOperator] = useState<'+' | '-'>('+');
    const [priceModifierValue, setPriceModifierValue] = useState('0');
    const [priceModifierUnit, setPriceModifierUnit] = useState<'VND' | '%'>('%');
    const [isRoundingVisualEnabled, setIsRoundingVisualEnabled] = useState(false);
    const [salesScreenSelectionMode, setSalesScreenSelectionMode] = useState<'allow_other' | 'allow_other_warning' | 'disallow_other'>('disallow_other');

    // --- Hàm xử lý chọn/bỏ chọn ---
    const toggleSelection = (
        item: SelectableItem,
        currentSelection: SelectableItem[],
        setSelection: React.Dispatch<React.SetStateAction<SelectableItem[]>>
    ) => {
        const isSelected = currentSelection.some(selected => selected.id === item.id);
        if (isSelected) {
            setSelection(currentSelection.filter(selected => selected.id !== item.id));
        } else {
            setSelection([...currentSelection, item]);
        }
    };

    const handleSave = () => {
        const data: PriceListData = {
            name: priceListName,
            startDate,
            endTime,
            status,
            branchScope,
            selectedBranchIds: [], // TODO: Lấy giá trị thực
            sellerScope,
            selectedSellerIds: [], // TODO: Lấy giá trị thực
            customerScope,
            selectedCustomerGroupIds: [], // TODO: Lấy giá trị thực
        };
        onSave(data);
    };

    // Chỉ xử lý chọn NGÀY bắt đầu
    const onChangeStartDate = (event: DateTimePickerEvent, selectedDate?: Date) => {
        setShowStartDatePicker(Platform.OS === 'ios');
        if (event.type === 'set' && selectedDate) {
            const dateOnly = new Date(selectedDate);
            dateOnly.setHours(0, 0, 0, 0);
            setStartDate(dateOnly);
        }
        if (Platform.OS !== 'ios') setShowStartDatePicker(false);
    };

    // Xử lý khi chọn một GIỜ từ danh sách dropdown
    const handleSelectTime = (time: string) => {
        setEndTime(time);
        setShowTimePicker(false);
    };


    const renderTabs = () => {
        const tabs = [
            { key: 'info', label: 'Thông tin' },
            { key: 'scope', label: 'Phạm vi áp dụng' },
            { key: 'advanced', label: 'Thiết lập nâng cao' },
        ];
        return (
            <Block className="flex-row border-b border-gray-200 mb-4 px-4 bg-gray-100">
                {tabs.map((tab) => (
                    <TouchableOpacity
                        key={tab.key}
                        onPress={() => setActiveTab(tab.key as any)}
                        className={clsx(
                            'flex-1 items-center py-3 border-b-2',
                            activeTab === tab.key ? 'border-green-500' : 'border-transparent'
                        )}>
                        <Text
                            type="bold12"
                            className={clsx(
                                activeTab === tab.key ? 'text-green-600' : 'text-gray-500'
                            )}>
                            {tab.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </Block>
        );
    };

    const renderInfoTab = () => (
        <Block className="px-4 pb-4">
            {/* Tên bảng giá */}
            <Block className="mb-4">
                <TextField
                    label="Tên bảng giá"
                    value={priceListName}
                    onChangeText={setPriceListName}
                    placeholder="Nhập tên bảng giá"
                    containerClassName="bg-white"
                />
            </Block>

            {/* Hiệu lực */}
            <Block className="mb-4">
                <Text type="bold14" className="text-gray-700 mb-1">Hiệu lực</Text>
                {/* Container chung cho ngày và giờ */}
                <Block className="border border-gray-300 rounded-lg bg-white">
                    {/* Ngày Bắt Đầu */}
                    <TouchableOpacity
                        onPress={() => {
                            setShowStartDatePicker(true);
                            setShowTimePicker(false);
                        }}
                        className="flex-row items-center p-3 justify-between border-b border-gray-100"
                    >
                        <Block className="flex-row items-center">
                            <AntDesign name="calendar" size={20} color={colors.black} />
                            <Text type="regular14" className="text-gray-700 ml-2">
                                {startDate ? startDate.toLocaleDateString('vi-VN') : 'Từ ngày'}
                            </Text>
                        </Block>
                        {/* Có thể thêm icon > */}
                        <AntDesign name="right" size={16} color={colors.gray[400]} />
                    </TouchableOpacity>

                    {/* Giờ Kết Thúc */}
                    <TouchableOpacity
                        onPress={() => {
                            setShowTimePicker(!showTimePicker);
                            setShowStartDatePicker(false);
                        }}
                        className="flex-row items-center p-3 justify-between"
                    >
                        <Block className="flex-row items-center">
                            <Ionicons name="time-outline" size={20} color={colors.black} />
                            <Text type="regular14" className={`ml-2 ${endTime ? 'text-gray-700' : 'text-gray-500'}`}>
                                {endTime !== null ? endTime : 'Đến giờ'}
                            </Text>
                        </Block>
                        <AntDesign name={showTimePicker ? "caretup" : "caretdown"} size={16} color={colors.gray[500]} />
                    </TouchableOpacity>

                    {/* --- Danh sách chọn giờ --- */}
                    {showTimePicker && (
                        <Block style={styles.timeDropdown}>
                            <FlatList
                                data={timeSlots}
                                keyExtractor={(item) => item}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        className="p-2 border-b border-gray-100 items-center"
                                        onPress={() => handleSelectTime(item)}
                                    >
                                        <Text type="regular14">{item}</Text>
                                    </TouchableOpacity>
                                )}
                                nestedScrollEnabled={true}
                            />
                        </Block>
                    )}
                    {/* --- Kết thúc danh sách chọn giờ --- */}
                </Block>
            </Block>

            {/* Trạng thái */}
            <Block>
                <Text type="medium14" className="text-gray-700 mb-2">Trạng thái</Text>
                <Block className="flex-row gap-x-6">
                    <TouchableOpacity className="flex-row items-center" onPress={() => setStatus('apply')}>
                        <Ionicons name={status === 'apply' ? 'radio-button-on' : 'radio-button-off'} size={22} color={status === 'apply' ? colors.green[500] : colors.gray[400]} />
                        <Text type="regular14" className="ml-2 text-gray-800">Áp dụng</Text>
                    </TouchableOpacity>
                    <TouchableOpacity className="flex-row items-center" onPress={() => setStatus('not_apply')}>
                        <Ionicons name={status === 'not_apply' ? 'radio-button-on' : 'radio-button-off'} size={22} color={status === 'not_apply' ? colors.green[500] : colors.gray[400]} />
                        <Text type="regular14" className="ml-2 text-gray-800">Chưa áp dụng</Text>
                    </TouchableOpacity>
                </Block>
            </Block>
        </Block>
    );

    // --- Hàm Render Tab Phạm Vi Áp Dụng  ---
    const renderScopeTab = () => {
        // Lọc danh sách dựa trên text tìm kiếm
        const filteredBranches = mockBranches.filter(b => b.name.toLowerCase().includes(branchSearch.toLowerCase()));
        const filteredSellers = mockSellers.filter(s => s.name.toLowerCase().includes(sellerSearch.toLowerCase()));
        const filteredCustomerGroups = mockCustomerGroups.filter(g => g.name.toLowerCase().includes(customerGroupSearch.toLowerCase()));

        // --- Hàm render một khu vực chọn ---
        const renderScopeSection = (
            title: string,
            scopeState: 'all' | 'specific' | 'group',
            setScopeState: (value: any) => void,
            allOptionLabel: string,
            specificOptionLabel: string,
            searchPlaceholder: string,
            searchText: string,
            setSearchText: (text: string) => void,
            showDropdown: boolean,
            setShowDropdown: (show: boolean) => void,
            filteredData: SelectableItem[],
            selectedItems: SelectableItem[],
            toggleItemSelection: (item: SelectableItem) => void,
            specificValue: 'specific' | 'group'
        ) => (
            <Block className="mb-3">
                {/* Radio buttons */}
                <Block className="mb-2 gap-y-2">
                    <TouchableOpacity className="flex-row items-center" onPress={() => { setScopeState('all'); setShowDropdown(false); setSearchText(''); }}>
                        <Ionicons name={scopeState === 'all' ? 'radio-button-on' : 'radio-button-off'} size={22} color={scopeState === 'all' ? colors.green[500] : colors.gray[400]} />
                        <Text type="regular14" className="ml-2 text-gray-800">{allOptionLabel}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity className="flex-row items-center" onPress={() => setScopeState(specificValue)}>
                        <Ionicons name={scopeState === specificValue ? 'radio-button-on' : 'radio-button-off'} size={22} color={scopeState === specificValue ? colors.green[500] : colors.gray[400]} />
                        <Text type="regular14" className="ml-2 text-gray-800">{specificOptionLabel}</Text>
                    </TouchableOpacity>
                </Block>

                {/* Hiển thị các Tag đã chọn */}
                {scopeState === specificValue && selectedItems.length > 0 && (
                    <Block className="flex-row flex-wrap gap-2 mb-2">
                        {selectedItems.map(item => (
                            <Block key={item.id} className="flex-row items-center bg-blue-100 rounded px-2 py-1">
                                <Text type="regular12" className="text-blue-800 mr-1">{item.name}</Text>
                                <TouchableOpacity onPress={() => toggleItemSelection(item)} hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}>
                                    <Ionicons name="close-circle" size={16} color={colors.blue[500]} />
                                </TouchableOpacity>
                            </Block>
                        ))}
                    </Block>
                )}
                <Block>
                    <TextField
                        placeholder={searchPlaceholder}
                        value={searchText}
                        onChangeText={setSearchText}
                        onFocus={() => { if (scopeState === specificValue) setShowDropdown(true); }}
                        editable={scopeState === specificValue}
                        containerClassName="bg-transparent p-0 border-0"
                        style={[
                            styles.textFieldInput,
                            { borderBottomColor: scopeState === specificValue ? colors.gray[400] : colors.gray[200] }
                        ]}
                        placeholderTextColor={scopeState === specificValue ? colors.gray[500] : colors.gray[400]}
                        className={clsx(scopeState !== specificValue && "text-gray-400")}
                    />

                    {/* Dropdown danh sách */}
                    {showDropdown && scopeState === specificValue && (
                        <Block style={styles.dropdownList}>
                            <FlatList
                                data={filteredData}
                                keyExtractor={(item) => item.id}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        className="p-3 border-b border-gray-100 flex-row justify-between items-center"
                                        onPress={() => {
                                            toggleItemSelection(item);
                                            setSearchText('');
                                            setShowDropdown(false);
                                        }}
                                    >
                                        <Text type="regular14">{item.name}</Text>
                                        {selectedItems.some(selected => selected.id === item.id) && (
                                            <AntDesign name="check" size={16} color={colors.green[500]} />
                                        )}
                                    </TouchableOpacity>
                                )}
                                ListEmptyComponent={() => (
                                    <Block className="p-3 items-center">
                                        <Text type="regular14" className="text-gray-500">Không tìm thấy</Text>
                                    </Block>
                                )}
                                keyboardShouldPersistTaps='handled'
                                nestedScrollEnabled={true}
                                style={{ flexGrow: 0 }}
                            />
                            {/* Nút đóng */}
                            <TouchableOpacity onPress={() => setShowDropdown(false)} className='p-3 items-center border-t border-gray-200'>
                                <Text type="medium14" className="text-red-500">Đóng</Text>
                            </TouchableOpacity>
                        </Block>
                    )}
                </Block>
                <Block className="h-px bg-gray-200 mt-4" />
            </Block>
        );

        return (
            <Block className="px-4 pb-1">
                {renderScopeSection(
                    'Phạm vi Chi nhánh',
                    branchScope, setBranchScope,
                    'Toàn hệ thống', 'Chi nhánh',
                    'Tìm kiếm hoặc chọn chi nhánh...',
                    branchSearch, setBranchSearch,
                    showBranchDropdown, setShowBranchDropdown,
                    filteredBranches, selectedBranches,
                    (item) => toggleSelection(item, selectedBranches, setSelectedBranches),
                    'specific'
                )}
                {renderScopeSection(
                    'Phạm vi Người bán',
                    sellerScope, setSellerScope,
                    'Toàn bộ người tạo giao dịch', 'Người tạo giao dịch',
                    'Tìm kiếm hoặc chọn người bán...',
                    sellerSearch, setSellerSearch,
                    showSellerDropdown, setShowSellerDropdown,
                    filteredSellers, selectedSellers,
                    (item) => toggleSelection(item, selectedSellers, setSelectedSellers),
                    'specific'
                )}
                {renderScopeSection(
                    'Phạm vi Khách hàng',
                    customerScope, setCustomerScope,
                    'Toàn bộ khách hàng', 'Nhóm khách hàng',
                    'Tìm kiếm hoặc chọn nhóm khách hàng...',
                    customerGroupSearch, setCustomerGroupSearch,
                    showCustomerGroupDropdown, setShowCustomerGroupDropdown,
                    filteredCustomerGroups, selectedCustomerGroups,
                    (item) => toggleSelection(item, selectedCustomerGroups, setSelectedCustomerGroups),
                    'group'
                )}
            </Block>
        );
    };
    const renderAdvancedTab = () => (
        <Block className="px-4 pb-4 pt-2">
            {/* Phần 1: Công thức tính giá bán (Đã cấu trúc lại) */}
            <Block className="mb-5">
                <Text type="bold14" className="text-gray-700 mb-2">Giá bán =</Text>

                {/* Hàng 1: Dropdown và Nút +/- */}
                <Block className="flex-row items-center gap-x-2">
                    <TouchableOpacity className="flex-row items-center border border-gray-300 rounded-md px-3 py-2 bg-white min-w-[120px] justify-between h-10">
                        <Text type="regular14" className="text-gray-800">{priceCalculationBase}</Text>
                        <AntDesign name="down" size={14} color={colors.gray[500]} />
                    </TouchableOpacity>

                    {/* Nút Phép toán (+ / -) */}
                    <TouchableOpacity
                        onPress={() => setPriceOperator('+')}
                        className={clsx(
                            "p-2 rounded-md border w-10 h-10 items-center justify-center",
                            priceOperator === '+' ? 'bg-green-500 border-green-500' : 'bg-gray-100 border-gray-300'
                        )}
                    >
                        <Text type="bold16" className={clsx(priceOperator === '+' ? 'text-white' : 'text-gray-600')}>+</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setPriceOperator('-')}
                        className={clsx(
                            "p-2 rounded-md border w-10 h-10 items-center justify-center",
                            priceOperator === '-' ? 'bg-green-500 border-green-500' : 'bg-gray-100 border-gray-300'
                        )}
                    >
                        <Text type="bold16" className={clsx(priceOperator === '-' ? 'text-white' : 'text-gray-600')}>-</Text>
                    </TouchableOpacity>
                </Block>

                {/* Hàng 2: Ô nhập giá trị và Nút đơn vị (Thêm mt-2 để tạo khoảng cách) */}
                <Block className="flex-row items-center gap-x-2 mt-2">
                    <Block className="flex-1">
                        <TextField
                            value={priceModifierValue}
                            onChangeText={setPriceModifierValue}
                            keyboardType="numeric"
                            placeholder="0"
                            containerClassName="border-gray-300 h-10" 
                            className="text-right h-10"
                        />
                    </Block>

                    {/* Nút đơn vị (VND / %) */}
                    <TouchableOpacity
                        onPress={() => setPriceModifierUnit('VND')}
                        className={clsx(
                            "px-3 py-2 rounded-md border h-10 items-center justify-center",
                            priceModifierUnit === 'VND' ? 'bg-green-500 border-green-500' : 'bg-gray-100 border-gray-300'
                        )}
                    >
                        <Text type="bold12" className={clsx(priceModifierUnit === 'VND' ? 'text-white' : 'text-gray-600')}>VND</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setPriceModifierUnit('%')}
                        className={clsx(
                            "px-3 py-2 rounded-md border h-10 items-center justify-center",
                            priceModifierUnit === '%' ? 'bg-green-500 border-green-500' : 'bg-gray-100 border-gray-300'
                        )}
                    >
                        <Text type="bold12" className={clsx(priceModifierUnit === '%' ? 'text-white' : 'text-gray-600')}>%</Text>
                    </TouchableOpacity>
                </Block>
            </Block>

            {/* Phần 2: Làm tròn kết quả  */}
            <Block className="flex-row items-center mb-5 border-t border-gray-200 pt-4">
                <TouchableOpacity
                    onPress={() => setIsRoundingVisualEnabled(!isRoundingVisualEnabled)}
                    className="mr-2 border-2 rounded p-1"
                    style={{
                        width: 20,
                        height: 20,
                        borderColor: isRoundingVisualEnabled ? colors.blue[500] : colors.gray[400],
                        backgroundColor: isRoundingVisualEnabled ? colors.blue[500] : 'white',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    {isRoundingVisualEnabled && <AntDesign name="check" size={12} color="white" />}
                </TouchableOpacity>

                <Text type="bold12" className="text-gray-600">
                    Kết quả tính toán được làm tròn đến hàng ...
                </Text>
                <Text type="bold12" className={clsx(
                    'ml-1',
                    isRoundingVisualEnabled ? 'text-gray-800 font-medium' : 'text-gray-400'
                )}>
                    đồng
                </Text>
                <TouchableOpacity className="ml-2">
                    <Ionicons name="information-circle-outline" size={18} color={colors.gray[500]} />
                </TouchableOpacity>
            </Block>

            {/* Phần 3: Chọn hàng hóa trên màn hình bán hàng */}
            <Block className="border-t border-gray-200 pt-4">
                <Text type="bold14" className="text-gray-700 mb-3">Chọn hàng hóa trên màn hình bán hàng</Text>
                <Block className="gap-y-3">
                    {/* Option 1 */}
                    <TouchableOpacity className="flex-row items-center" onPress={() => setSalesScreenSelectionMode('allow_other')}>
                        <Ionicons
                            name={salesScreenSelectionMode === 'allow_other' ? 'radio-button-on' : 'radio-button-off'}
                            size={22}
                            color={salesScreenSelectionMode === 'allow_other' ? colors.green[500] : colors.gray[400]}
                        />
                        <Text type="bold12" className="ml-2 text-gray-800">Cho phép chọn hàng hóa khác bảng giá</Text>
                    </TouchableOpacity>
                    {/* Option 2 */}
                    <TouchableOpacity className="flex-row items-center" onPress={() => setSalesScreenSelectionMode('allow_other_warning')}>
                        <Ionicons
                            name={salesScreenSelectionMode === 'allow_other_warning' ? 'radio-button-on' : 'radio-button-off'}
                            size={22}
                            color={salesScreenSelectionMode === 'allow_other_warning' ? colors.green[500] : colors.gray[400]}
                        />
                        <Text type="bold12" className="ml-2 text-gray-800">Cho phép chọn hàng hóa khác bảng giá kèm cảnh báo</Text>
                    </TouchableOpacity>
                    {/* Option 3 */}
                    <TouchableOpacity className="flex-row items-center" onPress={() => setSalesScreenSelectionMode('disallow_other')}>
                        <Ionicons
                            name={salesScreenSelectionMode === 'disallow_other' ? 'radio-button-on' : 'radio-button-off'}
                            size={22}
                            color={salesScreenSelectionMode === 'disallow_other' ? colors.green[500] : colors.gray[400]}
                        />
                        <Text type="bold12" className="ml-2 text-gray-800">Không cho phép chọn hàng hóa khác bảng giá</Text>
                        <TouchableOpacity className="ml-2">
                            <Ionicons name="information-circle-outline" size={18} color={colors.gray[500]} />
                        </TouchableOpacity>
                    </TouchableOpacity>
                </Block>
            </Block>
        </Block>
    );
    return (
        <>
            <Modal
                isVisible={isVisible}
                onBackdropPress={onClose}
                position='top'
            >
                <Block className="bg-white rounded-lg overflow-hidden shadow-xl  mx-3 my-10">
                    {/* Header */}
                    <Block className="flex-row justify-between items-center p-4 bg-gray-100">
                        <Text type="semiBold16" className="text-gray-800">Thêm bảng giá</Text>
                        <TouchableOpacity onPress={onClose}>
                            <AntDesign name="close" size={20} color={colors.gray[500]} />
                        </TouchableOpacity>
                    </Block>

                    {/* Tabs */}
                    {renderTabs()}

                    {/* Content */}
                    <Block>
                        {activeTab === 'info' && renderInfoTab()}
                        {activeTab === 'scope' && renderScopeTab()}
                        {activeTab === 'advanced' && renderAdvancedTab()}
                    </Block>

                    {/* Footer - Giữ nguyên cấu trúc nút dọc */}
                    <Block className="p-4  gap-y-3">
                        <Button mode="contained" buttonClassName="bg-green-500 w-full" onTap={handleSave}>
                            <Block className="flex-row items-center justify-center gap-2">
                                <AntDesign name="save" size={16} color="white" />
                                <Text type="medium14" className="text-white">Lưu (F9)</Text>
                            </Block>
                        </Button>
                        <Button mode="contained" buttonClassName="bg-gray-500 w-full" onTap={onClose}>
                            <Block className="flex-row items-center justify-center gap-2">
                                <AntDesign name="closecircleo" size={16} color="white" />
                                <Text type="medium14" className="text-white">Bỏ qua</Text>
                            </Block>
                        </Button>
                    </Block>
                </Block>
            </Modal>

            {/* Date Picker cho ngày bắt đầu */}
            {showStartDatePicker && (
                <DateTimePicker
                    value={startDate || new Date()}
                    mode={'date'}
                    display="default"
                    onChange={onChangeStartDate}
                />
            )}
        </>
    );
};


const styles = StyleSheet.create({
    timeDropdown: {
        maxHeight: 180,
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: colors.gray[200],
        borderRadius: 4,
        marginTop: 4,
    },
    textFieldInput: {
        height: 40,
        fontSize: 14,
        borderBottomWidth: 1,
        paddingBottom: 8,
        paddingHorizontal: 0,
        color: colors.gray[800],
    },
    dropdownList: {
        marginTop: -1,
        maxHeight: 180,
        backgroundColor: 'white',
        borderWidth: 1,
        borderTopWidth: 0,
        borderColor: colors.gray[300],
        borderBottomLeftRadius: 6,
        borderBottomRightRadius: 6,
        zIndex: 10,
    }
});
