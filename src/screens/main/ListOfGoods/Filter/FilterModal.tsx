import { Modal, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { Block, Text } from '@components';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Ionicons } from '@expo/vector-icons';
import BrandSelectModal from './BrandSelectModal';
import DateTimePicker from '@react-native-community/datetimepicker';
import {
  StockFilterType,
  TimeRangeType,
  DirectSalesStatus,
  InventoryFilterOptions,
  TimeFilter,
  CustomStockRange,
} from 'firebase/service/productService';
import { ProductType } from 'firebase/types';
import { useCallback, useMemo, forwardRef, useImperativeHandle, useState } from 'react';

interface FilterModalProps {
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
    const typeOptions = ['Hàng hóa', 'Dịch vụ', 'Combo - Đóng gói'];
    const stockOptions = [
      'Tất cả',
      'Dưới định mức tồn',
      'Vượt định mức tồn',
      'Hết hàng trong kho',
      'Lựa chọn khác',
    ];
    const timeOptions = [
      { label: 'Toàn thời gian', value: TimeRangeType.ALL_TIME },
      { label: 'Lựa chọn khác', value: TimeRangeType.CUSTOM },
    ];
    const directSaleOptions = [
      { label: 'Tất cả', value: DirectSalesStatus.ALL },
      { label: 'Được bán trực tiếp', value: DirectSalesStatus.HAS_DIRECT },
      { label: 'Không được bán trực tiếp', value: DirectSalesStatus.NO_DIRECT },
    ];
    const displayOptions = ['Hàng đang kinh doanh', 'Hàng ngừng kinh doanh', 'Tất cả'];
    const locationOptions = [
      'Tất cả',
      'Tầng 312 - Kệ A3',
      'Tầng 3132 - Kệ A3',
      'Nhut Viet',
      'Kho A',
    ];

    const handleBrandSelect = useCallback(
      (brand: string) => {
        setSelectedBrand(brand);
        setBrandModalVisible(false);
      },
      [setSelectedBrand, setBrandModalVisible]
    );

    const handleRemoveBrand = useCallback(() => {
      setSelectedBrand('');
    }, [setSelectedBrand]);

    const handleApplyFilters = useCallback(() => {
      let typeFilter: ProductType | undefined;
      switch (selectedType) {
        case 'Hàng hóa':
          typeFilter = ProductType.GOODS;
          break;
        case 'Dịch vụ':
          typeFilter = ProductType.SERVICE;
          break;
        case 'Combo - Đóng gói':
          typeFilter = ProductType.COMBO;
          break;
        default:
          typeFilter = undefined;
      }

      let stockFilter: StockFilterType | undefined;
      let customStockRange: CustomStockRange | undefined;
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
            alert('Vui lòng nhập số hợp lệ cho tồn kho tối thiểu và tối đa.');
            return;
          }
          customStockRange = {
            min: minStock,
            target: targetStock,
          };
          break;
        default:
          stockFilter = StockFilterType.ALL;
      }

      const directSalesFilter: DirectSalesStatus =
        directSaleOptions.find((option) => option.label === selectedDirectSale)?.value ||
        DirectSalesStatus.ALL;

      let timeFilter: TimeFilter | undefined;
      if (selectedCreatedTime === 'Lựa chọn khác') {
        if (!createdFromDate || !createdToDate) {
          alert('Vui lòng chọn cả ngày bắt đầu và ngày kết thúc.');
          return;
        }
        if (createdFromDate > createdToDate) {
          alert('Ngày bắt đầu không thể lớn hơn ngày kết thúc.');
          return;
        }
        timeFilter = {
          type: TimeRangeType.CUSTOM,
          range: { start: createdFromDate, end: createdToDate },
        };
      } else {
        timeFilter = { type: TimeRangeType.ALL_TIME };
      }

      const inventoryFilterOptions: InventoryFilterOptions = {
        name: searchName || undefined,
        productType: typeFilter,
        stockStatus: stockFilter,
        customStockRange: customStockRange,
        brandId: selectedBrand || undefined,
        directSales: directSalesFilter,
        createdAt: timeFilter,
        isActive:
          selectedDisplayOption === 'Hàng đang kinh doanh'
            ? true
            : selectedDisplayOption === 'Hàng ngừng kinh doanh'
              ? false
              : undefined,
        locationId: selectedLocation !== 'Tất cả' ? selectedLocation : undefined, // Đổi từ locate thành locationId
      };

      onApplyFilters(inventoryFilterOptions);
      onClose();
    }, [
      searchName,
      selectedType,
      selectedStock,
      customStockMin,
      customStockTarget,
      selectedBrand,
      selectedDirectSale,
      selectedCreatedTime,
      createdFromDate,
      createdToDate,
      selectedDisplayOption,
      selectedLocation,
      onApplyFilters,
      onClose,
    ]);

    useImperativeHandle(
      ref,
      () => ({
        resetFilters: () => {
          onResetFilters();
          setSearchName('');
        },
      }),
      [onResetFilters]
    );

    return (
      <>
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
          <Block className="flex-1 items-center justify-center bg-black/50">
            <Block className="h-[85%] w-11/12 max-w-[400px] rounded-2xl bg-white p-4">
              <Block className="mb-4 flex-row items-center justify-between">
                <Text type="bold20" className="text-xl font-bold text-gray-800">
                  Hàng hóa
                </Text>
                <TouchableOpacity onPress={onClose}>
                  <AntDesign name="close" size={24} color="black" />
                </TouchableOpacity>
              </Block>
              <ScrollView showsVerticalScrollIndicator={false}>
                <Block className="mb-6">
                  <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                    Tên sản phẩm
                  </Text>
                  <TextInput
                    placeholder="Nhập tên sản phẩm"
                    placeholderTextColor="#9ca3af"
                    value={searchName}
                    onChangeText={setSearchName}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700"
                  />
                </Block>

                <Block className="mb-6">
                  <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                    Loại hàng
                  </Text>
                  <Block className="flex-row justify-between">
                    {typeOptions.map((type) => (
                      <TouchableOpacity
                        key={type}
                        activeOpacity={0.8}
                        onPress={() => setSelectedType(type)}
                        className={`flex-1 items-center justify-center rounded-lg p-2 ${
                          selectedType === type ? 'bg-green-500' : 'bg-gray-200'
                        }`}>
                        <Text
                          type="medium12"
                          className={`text-sm font-semibold ${
                            selectedType === type ? 'text-white' : 'text-gray-700'
                          }`}>
                          {type}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </Block>
                </Block>
                <Block className="mb-6">
                  <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                    Tồn kho
                  </Text>
                  {stockOptions.map((option) => (
                    <TouchableOpacity
                      key={option}
                      onPress={() => setSelectedStock(option)}
                      className="flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
                      <Text
                        type="medium12"
                        className={`text-sm ${selectedStock === option ? 'font-bold text-black' : 'text-gray-600'}`}>
                        {option}
                      </Text>
                      {selectedStock === option && (
                        <Ionicons name="checkmark" size={18} color="#3b82f6" />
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
                    Thương hiệu
                  </Text>
                  <Block className="mb-2 flex-row flex-wrap">
                    {selectedBrand ? (
                      <Block className="m-1 flex-row items-center rounded-full bg-gray-200 px-3 py-1">
                        <Text type="medium12" className="mr-2 text-sm">
                          {selectedBrand}
                        </Text>
                        <TouchableOpacity onPress={handleRemoveBrand}>
                          <AntDesign name="closecircle" size={16} color="#9ca3af" />
                        </TouchableOpacity>
                      </Block>
                    ) : null}
                  </Block>
                  <TouchableOpacity
                    onPress={() => setBrandModalVisible(true)}
                    className="flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
                    <Text type="medium12" className="text-sm text-gray-700">
                      Chọn thương hiệu
                    </Text>
                    <AntDesign name="right" size={16} color="#9ca3af" />
                  </TouchableOpacity>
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
                      <Text
                        type="medium12"
                        className={`text-sm ${selectedDirectSale === option.label ? 'font-bold text-black' : 'text-gray-600'}`}>
                        {option.label}
                      </Text>
                      {selectedDirectSale === option.label && (
                        <Ionicons name="checkmark" size={18} color="#3b82f6" />
                      )}
                    </TouchableOpacity>
                  ))}
                </Block>
                <Block className="mb-6">
                  <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                    Thời gian tạo
                  </Text>
                  {timeOptions.map((option) => (
                    <TouchableOpacity
                      key={option.label}
                      onPress={() => setSelectedCreatedTime(option.label)}
                      className="flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
                      <Block className="flex-row items-center">
                        <Ionicons
                          name={
                            selectedCreatedTime === option.label
                              ? 'radio-button-on'
                              : 'radio-button-off'
                          }
                          size={18}
                          color={selectedCreatedTime === option.label ? '#3b82f6' : '#9ca3af'}
                          style={{ marginRight: 8 }}
                        />
                        <Text type="medium12" className="text-sm text-gray-800">
                          {option.label}
                        </Text>
                      </Block>
                      {option.label === 'Lựa chọn khác' && (
                        <AntDesign name="calendar" size={16} color="#9ca3af" />
                      )}
                    </TouchableOpacity>
                  ))}
                  {selectedCreatedTime === 'Lựa chọn khác' && (
                    <Block className="mt-2 space-y-2">
                      <TouchableOpacity
                        onPress={() => setShowCreatedFromDatePicker(true)}
                        className="rounded-lg border border-gray-300 px-4 py-2">
                        <Text type="medium12" className="text-sm text-gray-700">
                          {createdFromDate
                            ? `Từ ngày: ${createdFromDate.toLocaleDateString()}`
                            : 'Chọn từ ngày'}
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => setShowCreatedToDatePicker(true)}
                        className="rounded-lg border border-gray-300 px-4 py-2">
                        <Text type="medium12" className="text-sm text-gray-700">
                          {createdToDate
                            ? `Đến ngày: ${createdToDate.toLocaleDateString()}`
                            : 'Chọn đến ngày'}
                        </Text>
                      </TouchableOpacity>
                      {showCreatedFromDatePicker && (
                        <DateTimePicker
                          value={createdFromDate || new Date()}
                          mode="date"
                          display="inline"
                          onChange={(event, date) => {
                            if (date) setCreatedFromDate(date);
                            setShowCreatedFromDatePicker(false);
                          }}
                        />
                      )}
                      {showCreatedToDatePicker && (
                        <DateTimePicker
                          value={createdToDate || new Date()}
                          mode="date"
                          display="inline"
                          onChange={(event, date) => {
                            if (date) setCreatedToDate(date);
                            setShowCreatedToDatePicker(false);
                          }}
                        />
                      )}
                    </Block>
                  )}
                </Block>
                <Block className="mb-6">
                  <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                    Vị trí
                  </Text>
                  {locationOptions.map((option) => (
                    <TouchableOpacity
                      key={option}
                      onPress={() => setSelectedLocation(option)}
                      className="flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
                      <Text
                        type="medium12"
                        className={`text-sm ${selectedLocation === option ? 'font-bold text-black' : 'text-gray-600'}`}>
                        {option}
                      </Text>
                      {selectedLocation === option && (
                        <Ionicons name="checkmark" size={18} color="#3b82f6" />
                      )}
                    </TouchableOpacity>
                  ))}
                </Block>
                <Block className="mb-6">
                  <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                    Lựa chọn hiển thị
                  </Text>
                  {displayOptions.map((option) => (
                    <TouchableOpacity
                      key={option}
                      onPress={() => setSelectedDisplayOption(option)}
                      className="flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
                      <Text
                        type="medium12"
                        className={`text-sm ${selectedDisplayOption === option ? 'font-bold text-black' : 'text-gray-600'}`}>
                        {option}
                      </Text>
                      {selectedDisplayOption === option && (
                        <Ionicons name="checkmark" size={18} color="#3b82f6" />
                      )}
                    </TouchableOpacity>
                  ))}
                </Block>
              </ScrollView>
              <Block className="flex-row justify-between space-x-2">
                <TouchableOpacity
                  onPress={() => {
                    onResetFilters();
                  }}
                  className="h-10 flex-1 items-center justify-center rounded-md bg-gray-500">
                  <Text type="bold18" className="text-white">
                    Đặt lại
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleApplyFilters}
                  className="h-10 flex-1 items-center justify-center rounded-md bg-green-500">
                  <Text type="bold18" className="text-white">
                    Đồng ý
                  </Text>
                </TouchableOpacity>
              </Block>
            </Block>
          </Block>
        </Modal>
        <BrandSelectModal
          visible={brandModalVisible}
          onClose={() => setBrandModalVisible(false)}
          onSelectBrands={handleBrandSelect}
          selectedBrands={selectedBrand ? [selectedBrand] : []}
        />
      </>
    );
  }
);

export default FilterModal;
