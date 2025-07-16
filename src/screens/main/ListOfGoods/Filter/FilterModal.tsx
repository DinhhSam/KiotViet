import { Modal, TextInput, TouchableOpacity, ScrollView, View, Alert } from 'react-native';
import { Block, Text } from '@components';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import {
  StockFilterType,
  TimeRangeType,
  DirectSalesStatus,
  InventoryFilterOptions,
  ProductType,
} from 'firebase/service/productService';
import { useCallback, forwardRef, useImperativeHandle, useState, useEffect } from 'react';
import { TimeFilter } from 'firebase/utils/FillterTimer';
import { useAppSelector } from '@hooks';

interface TimeFilterInterface {
  type: TimeRangeType;
  range?: { start: Date; end: Date };
}

interface FilterModalProps {
  branchId: string;
  visible: boolean;
  onClose: () => void;
  onApplyFilters: (options: InventoryFilterOptions) => void;
  onApplyDefault: () => void;
  onResetFilters: () => void;
  selectedType: string;
  setSelectedType: (value: string) => void;
  selectedStock: string;
  setSelectedStock: (value: string) => void;
  customStockMin: string;
  setCustomStockMin: (value: string) => void;
  customStockTarget: string;
  setCustomStockTarget: (value: string) => void;
  selectedBrand: string;
  setSelectedBrand: (value: string) => void;
  selectedDirectSale: string;
  setSelectedDirectSale: (value: string) => void;
  selectedInspection: string;
  setSelectedInspection: (value: string) => void;
  brandModalVisible: boolean;
  setBrandModalVisible: (value: boolean) => void;
  showCreatedFromDatePicker: boolean;
  setShowCreatedFromDatePicker: (value: boolean) => void;
  showCreatedToDatePicker: boolean;
  setShowCreatedToDatePicker: (value: boolean) => void;
  createdFromDate: Date | null;
  setCreatedFromDate: (value: Date | null) => void;
  createdToDate: Date | null;
  setCreatedToDate: (value: Date | null) => void;
  selectedCreatedTime: string;
  setSelectedCreatedTime: (value: string) => void;
  selectedLocation: string;
  setSelectedLocation: (value: string) => void;
  selectedDisplayOption: string;
  setSelectedDisplayOption: (value: string) => void;
  searchName: string;
  setSearchName: (value: string) => void;
}

const FilterModal = forwardRef(
  (
    {
      branchId,
      visible,
      onClose,
      onApplyFilters,
      onApplyDefault,
      onResetFilters,
      selectedType,
      setSelectedType,
      selectedStock,
      setSelectedStock,
      customStockMin,
      setCustomStockMin,
      customStockTarget,
      setCustomStockTarget,
      selectedBrand,
      setSelectedBrand,
      selectedDirectSale,
      setSelectedDirectSale,
      selectedInspection,
      setSelectedInspection,
      brandModalVisible,
      setBrandModalVisible,
      showCreatedFromDatePicker,
      setShowCreatedFromDatePicker,
      showCreatedToDatePicker,
      setShowCreatedToDatePicker,
      createdFromDate,
      setCreatedFromDate,
      createdToDate,
      setCreatedToDate,
      selectedCreatedTime,
      setSelectedCreatedTime,
      selectedLocation,
      setSelectedLocation,
      selectedDisplayOption,
      setSelectedDisplayOption,
      searchName,
      setSearchName,
    }: FilterModalProps,
    ref
  ) => {
    const [linkedToSalesChannel, setLinkedToSalesChannel] = useState<string>('Tất cả');
    const [selectedExpectedOutTime, setSelectedExpectedOutTime] =
      useState<string>('Toàn thời gian');
    const [showExpectedOutFromDatePicker, setShowExpectedOutFromDatePicker] = useState(false);
    const [showExpectedOutToDatePicker, setShowExpectedOutToDatePicker] = useState(false);
    const [expectedOutFromDate, setExpectedOutFromDate] = useState<Date | null>(null);
    const [expectedOutToDate, setExpectedOutToDate] = useState<Date | null>(null);
    const [limit, setLimit] = useState<string>('10');
    const [showExpectedOutDropdown, setShowExpectedOutDropdown] = useState(false);
    const [showCreatedTimeDropdown, setShowCreatedTimeDropdown] = useState(false);
    const authState = useAppSelector((state) => state.root?.auth);

    // Sử dụng enum ProductType để định nghĩa typeOptions
    const typeOptions = [
      ProductType.ALL,
      ProductType.GOODS,
      ProductType.SERVICE,
      ProductType.COMBO,
    ];
    const stockOptions = [
      'Tất cả',
      'Dưới định mức tồn',
      'Vượt định mức tồn',
      'Hết hàng trong kho',
      'Lựa chọn khác',
    ];
    const timeOptions = [
      { label: 'Toàn thời gian', value: 'ALL_TIME' },
      { label: 'Hôm nay', value: TimeFilter.TODAY },
      { label: 'Hôm qua', value: TimeFilter.YESTERDAY },
      { label: '7 ngày qua', value: TimeFilter.LAST_7_DAYS },
      { label: '30 ngày qua', value: TimeFilter.LAST_30_DAYS },
      { label: 'Tuần này', value: TimeFilter.THIS_WEEK },
      { label: 'Tuần trước', value: TimeFilter.LAST_WEEK },
      { label: 'Tháng này', value: TimeFilter.THIS_MONTH },
      { label: 'Tháng trước', value: TimeFilter.LAST_MONTH },
      { label: 'Tháng này (Âm lịch)', value: TimeFilter.THIS_MONTH_LUNAR },
      { label: 'Tháng trước (Âm lịch)', value: TimeFilter.LAST_MONTH_LUNAR },
      { label: 'Quý này', value: TimeFilter.THIS_QUARTER },
      { label: 'Quý trước', value: TimeFilter.LAST_QUARTER },
      { label: 'Năm nay', value: TimeFilter.THIS_YEAR },
      { label: 'Năm trước', value: TimeFilter.LAST_YEAR },
      { label: 'Tùy chỉnh', value: TimeFilter.CUSTOM },
    ];
    const directSaleOptions = [
      { label: 'Tất cả', value: DirectSalesStatus.ALL },
      { label: 'Có', value: DirectSalesStatus.HAS_DIRECT },
      { label: 'Không', value: DirectSalesStatus.NO_DIRECT },
    ];
    const displayOptions = ['Hàng đang kinh doanh', 'Hàng ngừng kinh doanh', 'Tất cả'];
    const linkedToSalesChannelOptions = ['Tất cả', 'Có', 'Không'];

    // Đặt lại selectedType thành "Tất cả" nếu không hợp lệ khi modal mở
    useEffect(() => {
      if (visible) {
        const validTypes = [
          ProductType.ALL,
          ProductType.GOODS,
          ProductType.SERVICE,
          ProductType.COMBO,
        ];
        if (!validTypes.includes(selectedType as any)) {
          setSelectedType(ProductType.ALL);
        }
      }
    }, [visible, selectedType, setSelectedType]);

    const getDateRangeForTimeFilter = (
      filter: string,
      fromDate: Date | null,
      toDate: Date | null
    ): TimeFilterInterface => {
      const now = new Date();
      let start: Date;
      let end: Date = now;

      if (fromDate && toDate) {
        if (toDate < fromDate) {
          throw new Error('Ngày kết thúc không thể trước ngày bắt đầu.');
        }
        start = fromDate;
        end = toDate;
      } else {
        if (filter === 'ALL_TIME') {
          return { type: TimeRangeType.ALL_TIME };
        }
        switch (filter) {
          case TimeFilter.TODAY:
            start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
            break;
          case TimeFilter.YESTERDAY:
            start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
            end = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 23, 59, 59, 999);
            break;
          case TimeFilter.LAST_7_DAYS:
            start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
            break;
          case TimeFilter.LAST_30_DAYS:
            start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);
            break;
          case TimeFilter.THIS_WEEK:
            const firstDayOfWeek = now.getDate() - now.getDay();
            start = new Date(now.getFullYear(), now.getMonth(), firstDayOfWeek);
            break;
          case TimeFilter.LAST_WEEK:
            const firstDayOfLastWeek = now.getDate() - now.getDay() - 7;
            start = new Date(now.getFullYear(), now.getMonth(), firstDayOfLastWeek);
            end = new Date(
              now.getFullYear(),
              now.getMonth(),
              firstDayOfLastWeek + 6,
              23,
              59,
              59,
              999
            );
            break;
          case TimeFilter.THIS_MONTH:
            start = new Date(now.getFullYear(), now.getMonth(), 1);
            break;
          case TimeFilter.LAST_MONTH:
            start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
            break;
          case TimeFilter.THIS_QUARTER:
            const quarter = Math.floor(now.getMonth() / 3);
            start = new Date(now.getFullYear(), quarter * 3, 1);
            break;
          case TimeFilter.LAST_QUARTER:
            const lastQuarter = Math.floor(now.getMonth() / 3) - 1;
            const quarterStartMonth = lastQuarter * 3;
            start = new Date(now.getFullYear(), quarterStartMonth, 1);
            end = new Date(now.getFullYear(), quarterStartMonth + 3, 0, 23, 59, 59, 999);
            break;
          case TimeFilter.THIS_YEAR:
            start = new Date(now.getFullYear(), 0, 1);
            break;
          case TimeFilter.LAST_YEAR:
            start = new Date(now.getFullYear() - 1, 0, 1);
            end = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59, 999);
            break;
          default:
            return { type: TimeRangeType.ALL_TIME };
        }
      }

      return {
        type: TimeRangeType.CUSTOM,
        range: { start, end },
      };
    };

    const handleApplyFilters = useCallback(() => {
      const resolvedBranchId = branchId || authState?.user?.branch;
      if (!resolvedBranchId) {
        Alert.alert('Lỗi', 'Không tìm thấy branchId.');
        return;
      }

      // Fix product type mapping
      let typeFilter: ProductType | undefined;
      switch (selectedType) {
        case ProductType.GOODS:
          typeFilter = ProductType.GOODS;
          break;
        case ProductType.SERVICE:
          typeFilter = ProductType.SERVICE;
          break;
        case ProductType.COMBO:
          typeFilter = ProductType.COMBO;
          break;
        case ProductType.ALL:
        default:
          typeFilter = undefined; // "Tất cả" không áp dụng filter type
      }

      let stockFilter: StockFilterType | undefined;
      let customStockRange: { min?: number; target?: number } | undefined;
      switch (selectedStock) {
        case 'Dưới định mức tồn':
          stockFilter = StockFilterType.BELOW_MIN;
          break;
        case 'Vượt định mức tồn':
          stockFilter = StockFilterType.ABOVE_MAX;
          break;
        case 'Hết hàng trong kho':
          stockFilter = StockFilterType.OUT_OF_STOCK;
          break;
        case 'Lựa chọn khác':
          stockFilter = StockFilterType.CUSTOM;
          const minStock = customStockMin ? parseInt(customStockMin) : undefined;
          const targetStock = customStockTarget ? parseInt(customStockTarget) : undefined;
          if (
            minStock === undefined ||
            isNaN(minStock) ||
            targetStock === undefined ||
            isNaN(targetStock)
          ) {
            Alert.alert('Vui lòng nhập số hợp lệ cho tồn kho tối thiểu và tối đa.');
            return;
          }
          customStockRange = { min: minStock, target: targetStock };
          break;
        default:
          stockFilter = StockFilterType.ALL;
      }

      const directSalesFilter: DirectSalesStatus =
        directSaleOptions.find((option) => option.label === selectedDirectSale)?.value ||
        DirectSalesStatus.ALL;

      let createdTimeFilter: TimeFilterInterface | undefined;
      try {
        createdTimeFilter = getDateRangeForTimeFilter(
          selectedCreatedTime,
          createdFromDate,
          createdToDate
        );
      } catch (error) {
        Alert.alert('Lỗi', (error as Error).message);
        return;
      }

      let expectedOutFilter: TimeFilterInterface | undefined;
      try {
        expectedOutFilter = getDateRangeForTimeFilter(
          selectedExpectedOutTime,
          expectedOutFromDate,
          expectedOutToDate
        );
      } catch (error) {
        Alert.alert('Lỗi', (error as Error).message);
        return;
      }

      const inventoryFilterOptions: InventoryFilterOptions = {
        productType: typeFilter,
        stockStatus: stockFilter,
        customStockRange: customStockRange,
        createdAt:
          createdTimeFilter.type === TimeRangeType.ALL_TIME ? undefined : createdTimeFilter,
        expectedOutOfStock:
          expectedOutFilter.type === TimeRangeType.ALL_TIME ? undefined : expectedOutFilter,
        brandId: selectedBrand || undefined,
        directSales: directSalesFilter === DirectSalesStatus.ALL ? undefined : directSalesFilter,
        isActive:
          selectedDisplayOption === 'Hàng đang kinh doanh'
            ? true
            : selectedDisplayOption === 'Hàng ngừng kinh doanh'
              ? false
              : undefined,
        locationId: selectedLocation !== 'Tất cả' ? selectedLocation : undefined,
        limit: limit ? parseInt(limit) : undefined,
        name: searchName || undefined,
      };

      onApplyFilters(inventoryFilterOptions);
      onClose();
    }, [
      branchId,
      authState,
      selectedType,
      selectedStock,
      customStockMin,
      customStockTarget,
      selectedBrand,
      selectedDirectSale,
      selectedCreatedTime,
      createdFromDate,
      createdToDate,
      selectedExpectedOutTime,
      expectedOutFromDate,
      expectedOutToDate,
      selectedDisplayOption,
      selectedLocation,
      limit,
      searchName,
      onApplyFilters,
      onClose,
    ]);

    useImperativeHandle(
      ref,
      () => ({
        resetFilters: () => {
          onResetFilters();
          setSelectedType(ProductType.ALL);
          setSelectedStock('Tất cả');
          setCustomStockMin('');
          setCustomStockTarget('');
          setSelectedBrand('');
          setSelectedDirectSale('Tất cả');
          setSelectedInspection('');
          setBrandModalVisible(false);
          setShowCreatedFromDatePicker(false);
          setShowCreatedToDatePicker(false);
          setCreatedFromDate(null);
          setCreatedToDate(null);
          setSelectedCreatedTime('Toàn thời gian');
          setSelectedLocation('Tất cả');
          setSelectedDisplayOption('Tất cả');
          setSearchName('');
          setLinkedToSalesChannel('Tất cả');
          setSelectedExpectedOutTime('Toàn thời gian');
          setExpectedOutFromDate(null);
          setExpectedOutToDate(null);
          setLimit('10');

          onApplyDefault();
        },
      }),
      [
        onResetFilters,
        setSelectedType,
        setSelectedStock,
        setCustomStockMin,
        setCustomStockTarget,
        setSelectedBrand,
        setSelectedDirectSale,
        setSelectedInspection,
        setBrandModalVisible,
        setShowCreatedFromDatePicker,
        setShowCreatedToDatePicker,
        setCreatedFromDate,
        setCreatedToDate,
        setSelectedCreatedTime,
        setSelectedLocation,
        setSelectedDisplayOption,
        setSearchName,
        setLinkedToSalesChannel,
        setSelectedExpectedOutTime,
        setExpectedOutFromDate,
        setExpectedOutToDate,
        setLimit,
        onApplyDefault,
      ]
    );

    const getSelectedTimeLabel = (value: string) => {
      const selectedOption = timeOptions.find((option) => option.value === value);
      return selectedOption ? selectedOption.label : 'Tùy chỉnh';
    };

    const updateCustomDates = (filter: string, isCreatedTime: boolean) => {
      const now = new Date();
      let start: Date;
      let end: Date = now;

      if (filter === 'ALL_TIME') {
        if (isCreatedTime) {
          setCreatedFromDate(null);
          setCreatedToDate(null);
        } else {
          setExpectedOutFromDate(null);
          setExpectedOutToDate(null);
        }
        return;
      }

      switch (filter) {
        case TimeFilter.TODAY:
          start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
          break;
        case TimeFilter.YESTERDAY:
          start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
          end = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 23, 59, 59, 999);
          break;
        case TimeFilter.LAST_7_DAYS:
          start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
          end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
          break;
        case TimeFilter.LAST_30_DAYS:
          start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);
          end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
          break;
        case TimeFilter.THIS_WEEK:
          const firstDayOfWeek = now.getDate() - now.getDay();
          start = new Date(now.getFullYear(), now.getMonth(), firstDayOfWeek);
          end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
          break;
        case TimeFilter.LAST_WEEK:
          const firstDayOfLastWeek = now.getDate() - now.getDay() - 7;
          start = new Date(now.getFullYear(), now.getMonth(), firstDayOfLastWeek);
          end = new Date(
            now.getFullYear(),
            now.getMonth(),
            firstDayOfLastWeek + 6,
            23,
            59,
            59,
            999
          );
          break;
        case TimeFilter.THIS_MONTH:
          start = new Date(now.getFullYear(), now.getMonth(), 1);
          end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
          break;
        case TimeFilter.LAST_MONTH:
          start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
          end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
          break;
        case TimeFilter.THIS_QUARTER:
          const quarter = Math.floor(now.getMonth() / 3);
          start = new Date(now.getFullYear(), quarter * 3, 1);
          end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
          break;
        case TimeFilter.LAST_QUARTER:
          const lastQuarter = Math.floor(now.getMonth() / 3) - 1;
          const quarterStartMonth = lastQuarter * 3;
          start = new Date(now.getFullYear(), quarterStartMonth, 1);
          end = new Date(now.getFullYear(), quarterStartMonth + 3, 0, 23, 59, 59, 999);
          break;
        case TimeFilter.THIS_YEAR:
          start = new Date(now.getFullYear(), 0, 1);
          end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
          break;
        case TimeFilter.LAST_YEAR:
          start = new Date(now.getFullYear() - 1, 0, 1);
          end = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59, 999);
          break;
        default:
          start = now;
          end = now;
      }

      if (isCreatedTime) {
        setCreatedFromDate(start);
        setCreatedToDate(end);
      } else {
        setExpectedOutFromDate(start);
        setExpectedOutToDate(end);
      }
    };

    const handleTimeOptionSelect = (value: string) => {
      // Reset ngày trước khi cập nhật
      setCreatedFromDate(null);
      setCreatedToDate(null);
      setSelectedCreatedTime(value);
      updateCustomDates(value, true);
      setShowCreatedTimeDropdown(false);
    };

    return (
      <>
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
          <Block className="flex-1 items-center justify-center bg-black/50">
            <Block className=" h-[90%] w-[80%] rounded-2xl bg-white p-4">
              <Block className="mb-4 flex-row items-center justify-between">
                <Text type="bold20" className="text-xl font-bold text-gray-800">
                  Bộ lọc sản phẩm
                </Text>
                <TouchableOpacity onPress={onClose}>
                  <AntDesign name="close" size={24} color="black" />
                </TouchableOpacity>
              </Block>
              <ScrollView showsVerticalScrollIndicator={false}>
                <Block className="mb-6">
                  <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                    Tồn kho
                  </Text>
                  {stockOptions.map((option) => (
                    <TouchableOpacity
                      key={option}
                      onPress={() => setSelectedStock(option)}
                      className="flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
                      <Block className="flex-row items-center">
                        <Ionicons
                          name={selectedStock === option ? 'radio-button-on' : 'radio-button-off'}
                          size={18}
                          color={selectedStock === option ? '#3b82f6' : '#9ca3af'}
                          style={{ marginRight: 8 }}
                        />
                        <Text
                          type="medium12"
                          className={`text-sm ${selectedStock === option ? 'font-bold text-black' : 'text-gray-600'}`}>
                          {option}
                        </Text>
                      </Block>
                      {option === 'Lựa chọn khác' && (
                        <AntDesign name="right" size={16} color="#9ca3af" />
                      )}
                    </TouchableOpacity>
                  ))}
                  {selectedStock === 'Lựa chọn khác' && (
                    <Block className="mt-2 space-y-2">
                      <TextInput
                        placeholder="Tồn kho tối thiểu"
                        placeholderTextColor="#9ca3af"
                        value={customStockMin}
                        onChangeText={setCustomStockMin}
                        keyboardType="numeric"
                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700"
                      />
                      <TextInput
                        placeholder="Tồn kho tối đa"
                        placeholderTextColor="#9ca3af"
                        value={customStockTarget}
                        onChangeText={setCustomStockTarget}
                        keyboardType="numeric"
                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700"
                      />
                    </Block>
                  )}
                </Block>

                <Block className="mb-6">
                  <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                    Thời gian tạo
                  </Text>
                  <TouchableOpacity
                    onPress={() => setShowCreatedTimeDropdown(true)}
                    className="flex-row items-center justify-between rounded-lg border border-gray-300 px-4 py-2">
                    <Text type="medium12" className="text-sm text-gray-700">
                      {getSelectedTimeLabel(selectedCreatedTime)}
                    </Text>
                    <AntDesign name="down" size={16} color="#9ca3af" />
                  </TouchableOpacity>

                  {showCreatedTimeDropdown && (
                    <Modal
                      visible={showCreatedTimeDropdown}
                      transparent
                      animationType="fade"
                      onRequestClose={() => setShowCreatedTimeDropdown(false)}>
                      <TouchableOpacity
                        className="flex-1 justify-end bg-black/50"
                        onPress={() => setShowCreatedTimeDropdown(false)}>
                        <View className="max-h-[50%] rounded-t-lg bg-white p-4">
                          <ScrollView>
                            {timeOptions.map((option) => (
                              <TouchableOpacity
                                key={option.label}
                                onPress={() => handleTimeOptionSelect(option.value)}
                                className="border-b border-gray-200 py-3">
                                <Text
                                  type="medium12"
                                  className={`text-sm ${
                                    selectedCreatedTime === option.value
                                      ? 'font-bold text-black'
                                      : 'text-gray-600'
                                  }`}>
                                  {option.label}
                                </Text>
                              </TouchableOpacity>
                            ))}
                          </ScrollView>
                        </View>
                      </TouchableOpacity>
                    </Modal>
                  )}

                  <Block className="mt-2 space-y-2">
                    <TouchableOpacity
                      onPress={() => setShowCreatedFromDatePicker(true)}
                      className="rounded-lg border border-gray-300 px-4 py-2">
                      <Text type="medium12" className="text-sm text-gray-700">
                        {createdFromDate
                          ? `Từ ngày: ${createdFromDate.toLocaleDateString()}`
                          : 'Chọn ngày bắt đầu'}
                      </Text>
                    </TouchableOpacity>
                    {showCreatedFromDatePicker && (
                      <DateTimePicker
                        value={createdFromDate || new Date()}
                        mode="date"
                        display="inline"
                        onChange={(event, date) => {
                          setShowCreatedFromDatePicker(false);
                          if (date) {
                            setCreatedFromDate(date);
                            setSelectedCreatedTime(TimeFilter.CUSTOM);
                          }
                        }}
                      />
                    )}
                    <TouchableOpacity
                      onPress={() => setShowCreatedToDatePicker(true)}
                      className="rounded-lg border border-gray-300 px-4 py-2">
                      <Text type="medium12" className="text-sm text-gray-700">
                        {createdToDate
                          ? `Đến ngày: ${createdToDate.toLocaleDateString()}`
                          : 'Chọn ngày kết thúc'}
                      </Text>
                    </TouchableOpacity>
                    {showCreatedToDatePicker && (
                      <DateTimePicker
                        value={createdToDate || new Date()}
                        mode="date"
                        display="inline"
                        onChange={(event, date) => {
                          setShowCreatedToDatePicker(false);
                          if (date) {
                            setCreatedToDate(date);
                            setSelectedCreatedTime(TimeFilter.CUSTOM);
                          }
                        }}
                      />
                    )}
                  </Block>
                </Block>

                <Block className="mb-6">
                  <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                    Thuộc hiệu
                  </Text>
                  <TextInput
                    placeholder="Chọn thương hiệu"
                    placeholderTextColor="#9ca3af"
                    value={selectedBrand}
                    onChangeText={setSelectedBrand}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700"
                  />
                </Block>

                <Block className="mb-6">
                  <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                    Vị trí
                  </Text>
                  <TextInput
                    placeholder="Chọn vị trí"
                    placeholderTextColor="#9ca3af"
                    value={selectedLocation}
                    onChangeText={setSelectedLocation}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700"
                  />
                </Block>

                <Block className="mb-6">
                  <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                    Loại sản phẩm
                  </Text>
                  {typeOptions.map((option) => (
                    <TouchableOpacity
                      key={option}
                      onPress={() => setSelectedType(option)}
                      className="flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
                      <Block className="flex-row items-center">
                        <Ionicons
                          name={selectedType === option ? 'radio-button-on' : 'radio-button-off'}
                          size={18}
                          color={selectedType === option ? '#3b82f6' : '#9ca3af'}
                          style={{ marginRight: 8 }}
                        />
                        <Text
                          type="medium12"
                          className={`text-sm ${selectedType === option ? 'font-bold text-black' : 'text-gray-600'}`}>
                          {option}
                        </Text>
                      </Block>
                    </TouchableOpacity>
                  ))}
                </Block>

                <Block className="mb-6">
                  <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                    Bán trực tiếp
                  </Text>
                  {directSaleOptions.map((option) => (
                    <TouchableOpacity
                      key={option.label}
                      onPress={() => setSelectedDirectSale(option.label)}
                      className="flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
                      <Block className="flex-row items-center">
                        <Ionicons
                          name={
                            selectedDirectSale === option.label
                              ? 'radio-button-on'
                              : 'radio-button-off'
                          }
                          size={18}
                          color={selectedDirectSale === option.label ? '#3b82f6' : '#9ca3af'}
                          style={{ marginRight: 8 }}
                        />
                        <Text
                          type="medium12"
                          className={`text-sm ${
                            selectedDirectSale === option.label
                              ? 'font-bold text-black'
                              : 'text-gray-600'
                          }`}>
                          {option.label}
                        </Text>
                      </Block>
                    </TouchableOpacity>
                  ))}
                </Block>

                <Block className="mb-6">
                  <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                    Trạng thái kinh doanh
                  </Text>
                  {displayOptions.map((option) => (
                    <TouchableOpacity
                      key={option}
                      onPress={() => setSelectedDisplayOption(option)}
                      className="flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
                      <Block className="flex-row items-center">
                        <Ionicons
                          name={
                            selectedDisplayOption === option
                              ? 'radio-button-on'
                              : 'radio-button-off'
                          }
                          size={18}
                          color={selectedDisplayOption === option ? '#3b82f6' : '#9ca3af'}
                          style={{ marginRight: 8 }}
                        />
                        <Text
                          type="medium12"
                          className={`text-sm ${
                            selectedDisplayOption === option
                              ? 'font-bold text-black'
                              : 'text-gray-600'
                          }`}>
                          {option}
                        </Text>
                      </Block>
                    </TouchableOpacity>
                  ))}
                </Block>
              </ScrollView>
              <Block className="flex-row justify-between space-x-2">
                <TouchableOpacity
                  onPress={() => {
                    onResetFilters();
                  }}
                  className="h-14 flex-1 items-center justify-center rounded-md bg-gray-500">
                  <Text type="bold18" className="text-white">
                    Đặt lại
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleApplyFilters}
                  className="h-14 flex-1 items-center justify-center rounded-md bg-green-500">
                  <Text type="bold18" className="text-white">
                    Áp dụng
                  </Text>
                </TouchableOpacity>
              </Block>
            </Block>
          </Block>
        </Modal>
      </>
    );
  }
);

export default FilterModal;
