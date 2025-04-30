import React, { useState } from 'react';
import { Modal, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { Block, Text } from '@components';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Ionicons } from '@expo/vector-icons';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Platform } from 'react-native';

// Định nghĩa kiểu cho các bộ lọc
interface Filters {
  selectedType: string;
  selectedStock: string;
  selectedBrands: string[];
  selectedDirectSale: string;
  selectedCreatedTime: string;
  selectedPresetTime: string;
  createdFromDate: Date | null;
  createdToDate: Date | null;
  selectedOutOfStockTimeMode: string;
  selectedPresetOutOfStockTime: string;
  outOfStockFromDate: Date | null;
  outOfStockToDate: Date | null;
  selectedSalesChannel: string;
  selectedDisplayOption: string;
  selectedSource: string;
  selectedSales: string;
  selectedBrand: string;
  selectedPaymentMethod: string; // Thêm trường Phương thức thanh toán
}

const FilterModal = ({
  visible,
  onClose,
  onApplyFilters,
}: {
  visible: boolean;
  onClose: () => void;
  onApplyFilters: (filters: Filters) => void;
}) => {
  const [selectedType, setSelectedType] = useState<string>('Hàng hóa');
  const [selectedStock, setSelectedStock] = useState<string>('Tất cả');
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedDirectSale, setSelectedDirectSale] = useState<string>('Tất cả');
  const [brandModalVisible, setBrandModalVisible] = useState(false);

  // State cho "Thời gian tạo"
  const [showCreatedFromDate, setShowCreatedFromDate] = useState(false);
  const [showCreatedToDate, setShowCreatedToDate] = useState(false);
  const [createdFromDate, setCreatedFromDate] = useState<Date | null>(null);
  const [createdToDate, setCreatedToDate] = useState<Date | null>(null);
  const [selectedCreatedTime, setSelectedCreatedTime] = useState('Toàn thời gian');
  const [selectedPresetTime, setSelectedPresetTime] = useState<string>('Toàn thời gian');
  const [showTimeOptions, setShowTimeOptions] = useState(false);

  // State cho "Ngày dự kiến hết hàng"
  const [selectedOutOfStockTimeMode, setSelectedOutOfStockTimeMode] = useState('Toàn thời gian');
  const [selectedPresetOutOfStockTime, setSelectedPresetOutOfStockTime] =
    useState<string>('Toàn thời gian');
  const [outOfStockFromDate, setOutOfStockFromDate] = useState<Date | null>(null);
  const [outOfStockToDate, setOutOfStockToDate] = useState<Date | null>(null);

  // State cho "Liên kết kênh bán"
  const [selectedSalesChannel, setSelectedSalesChannel] = useState<string>('Tất cả');

  // State cho "Lựa chọn hiện thị" (dạng radio)
  const [selectedDisplayOption, setSelectedDisplayOption] = useState<string>('Tất cả');

  // State cho "Người tạo"
  const [selectedSource, setSelectedSource] = useState<string>('Chọn người tạo');
  const [showSourceOptions, setShowSourceOptions] = useState(false);
  const sourceOptions = ['Thanh Trung', 'ĐẠI LÝ BẢ THƯ'];

  // State cho "Người bán"
  const [selectedSales, setSelectedSales] = useState<string>('Chọn người bán');
  const [showSaleOptions, setShowSaleOptions] = useState(false);
  const saleOptions = ['Thanh Trung', 'ĐẠI LÝ BẢ THƯ'];

  // State cho "Kênh bán"
  const [selectedBrand, setSelectedBrand] = useState<string>('Chọn kênh bán');
  const [showBrandOptions, setShowBrandOptions] = useState(false);
  const brandOptions = ['Bán trực tiếp', 'Facebook', 'Instagram', 'Khác'];

  // State cho "Phương thức thanh toán"
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>(
    'Chọn phương thức chuyển khoản'
  );
  const [showPaymentMethodOptions, setShowPaymentMethodOptions] = useState(false);
  const paymentMethodOptions = ['Tiền mặt', 'Thẻ', 'Chuyển khoản', 'Ví'];

  // State cho "bảng giá"
  const [selectedPriceList, setSelectedPriceList] = useState<string>('Chọn bảng giá');
  const [showPriceListOptions, setShowPriceListOptions] = useState(false);
  const PriceListOptions = ['Chọn bảng giá'];

  const typeOptions = ['Hoàn thành', 'Đã huỷ'];

  const timeOptions = [
    { label: 'Hôm nay', group: 'Theo ngày' },
    { label: 'Hôm qua', group: 'Theo ngày' },
    { label: 'Tuần này', group: 'Theo tuần' },
    { label: 'Tuần trước', group: 'Theo tuần' },
    { label: '7 ngày qua', group: 'Theo tuần' },
    { label: 'Tháng này', group: 'Theo tháng' },
    { label: 'Tháng trước', group: 'Theo tháng' },
    { label: 'Tháng này (âm lịch)', group: 'Theo tháng' },
    { label: '30 ngày qua', group: 'Theo tháng' },
    { label: 'Quý này', group: 'Theo quý' },
    { label: 'Quý Trước', group: 'Theo quý' },
    { label: 'Năm nay', group: 'Theo năm' },
    { label: 'Năm trước', group: 'Theo năm' },
    { label: 'Năm này (âm lịch)', group: 'Theo năm' },
    { label: 'Năm trước (âm lịch)', group: 'Theo năm' },
    { label: 'Toàn thời gian', group: 'Theo năm' },
  ];

  const handleApplyFilters = () => {
    onClose();
  };

  // Hàm để lấy icon cho Kênh bán
  const getBrandIcon = (brand: string) => {
    switch (brand) {
      case 'Bán trực tiếp':
        return (
          <FontAwesome6 name="nfc-directional" size={16} color="black" style={{ marginRight: 8 }} />
        );
      case 'Facebook':
        return (
          <AntDesign name="facebook-square" size={16} color="#4b5563" style={{ marginRight: 8 }} />
        );
      case 'Instagram':
        return <AntDesign name="instagram" size={16} color="#4b5563" style={{ marginRight: 8 }} />;
      case 'Khác':
        return (
          <AntDesign name="shoppingcart" size={16} color="#4b5563" style={{ marginRight: 8 }} />
        );
      default:
        return null;
    }
  };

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
                  Thời gian
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setSelectedCreatedTime('Toàn thời gian');
                    setShowTimeOptions(!showTimeOptions);
                  }}
                  className="flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
                  <Block className="flex-row items-center">
                    <Ionicons
                      name={
                        selectedCreatedTime === 'Toàn thời gian'
                          ? 'radio-button-on'
                          : 'radio-button-off'
                      }
                      size={18}
                      color={selectedCreatedTime === 'Toàn thời gian' ? '#3b82f6' : '#9ca3af'}
                      style={{ marginRight: 8 }}
                    />
                    <Text type="medium12" className="text-sm text-gray-800">
                      {selectedPresetTime}
                    </Text>
                  </Block>
                  <AntDesign name="down" size={16} color="#9ca3af" />
                </TouchableOpacity>
                {showTimeOptions && selectedCreatedTime === 'Toàn thời gian' && (
                  <ScrollView className="mt-4 max-h-64 rounded-md border border-gray-300 bg-white px-4 py-2 shadow">
                    {['Theo ngày', 'Theo tuần', 'Theo tháng', 'Theo quý', 'Theo năm'].map(
                      (group) => (
                        <Block key={group} className="mb-3">
                          <Text
                            type="medium12"
                            className="mb-1 text-sm font-semibold text-gray-700">
                            {group}
                          </Text>
                          {timeOptions
                            .filter((option) => option.group === group)
                            .map((option) => (
                              <TouchableOpacity
                                key={option.label}
                                onPress={() => {
                                  setSelectedPresetTime(option.label);
                                  setShowTimeOptions(false);
                                }}
                                className="py-1">
                                <Text type="medium12" className="text-blue-600">
                                  {option.label}
                                </Text>
                              </TouchableOpacity>
                            ))}
                        </Block>
                      )
                    )}
                  </ScrollView>
                )}
                <TouchableOpacity
                  onPress={() => {
                    setSelectedCreatedTime('Lựa chọn khác');
                    setShowTimeOptions(false);
                  }}
                  className="flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
                  <Block className="flex-row items-center">
                    <Ionicons
                      name={
                        selectedCreatedTime === 'Lựa chọn khác'
                          ? 'radio-button-on'
                          : 'radio-button-off'
                      }
                      size={18}
                      color={selectedCreatedTime === 'Lựa chọn khác' ? '#3b82f6' : '#9ca3af'}
                      style={{ marginRight: 8 }}
                    />
                    <Text type="medium12" className="text-sm text-gray-800">
                      Lựa chọn khác
                    </Text>
                  </Block>
                  <AntDesign name="calendar" size={16} color="#9ca3af" />
                </TouchableOpacity>
                {selectedCreatedTime === 'Lựa chọn khác' && (
                  <Block className="mt-2 space-y-2">
                    <TouchableOpacity
                      onPress={() => setShowCreatedFromDate(true)}
                      className="rounded-lg border border-gray-300 px-4 py-2">
                      <Text type="medium12" className="text-sm text-gray-700">
                        {createdFromDate
                          ? `Từ ngày: ${createdFromDate.toLocaleDateString()}`
                          : 'Chọn từ ngày'}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => setShowCreatedToDate(true)}
                      className="rounded-lg border border-gray-300 px-4 py-2">
                      <Text type="medium12" className="text-sm text-gray-700">
                        {createdToDate
                          ? `Đến ngày: ${createdToDate.toLocaleDateString()}`
                          : 'Chọn đến ngày'}
                      </Text>
                    </TouchableOpacity>
                  </Block>
                )}
                {showCreatedFromDate && (
                  <DateTimePicker
                    value={createdFromDate || new Date()}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'inline' : 'default'}
                    onChange={(event, date) => {
                      setShowCreatedFromDate(false);
                      if (date) setCreatedFromDate(date);
                    }}
                  />
                )}
                {showCreatedToDate && (
                  <DateTimePicker
                    value={createdToDate || new Date()}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'inline' : 'default'}
                    onChange={(event, date) => {
                      setShowCreatedToDate(false);
                      if (date) setCreatedToDate(date);
                    }}
                  />
                )}
              </Block>

              <Block className="mb-6">
                <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                  Trạng thái
                </Text>
                <Block className="h-14 flex-row justify-between">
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

              {/* người tạo */}
              <Block className="mb-6">
                <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                  Người tạo
                </Text>
                <TouchableOpacity
                  onPress={() => setShowSourceOptions(!showSourceOptions)}
                  className=" flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
                  <Text type="medium12" className="text-sm text-gray-800">
                    {selectedSource}
                  </Text>
                  <AntDesign name={showSourceOptions ? 'up' : 'down'} size={16} color="#9ca3af" />
                </TouchableOpacity>
                {showSourceOptions && (
                  <Block className="mt-2 rounded-md border border-gray-300 bg-white px-4 py-2 shadow">
                    {sourceOptions.map((source) => (
                      <TouchableOpacity
                        key={source}
                        onPress={() => {
                          setSelectedSource(source);
                          setShowSourceOptions(false);
                        }}
                        className="py-1">
                        <Text type="medium12" className="text-blue-600">
                          {source}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </Block>
                )}
              </Block>

              {/* Người bán */}
              <Block className="mb-6">
                <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                  Người bán
                </Text>
                <TouchableOpacity
                  onPress={() => setShowSaleOptions(!showSaleOptions)}
                  className="flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
                  <Text type="medium12" className="text-sm text-gray-800">
                    {selectedSales}
                  </Text>
                  <AntDesign name={showSaleOptions ? 'up' : 'down'} size={16} color="#9ca3af" />
                </TouchableOpacity>
                {showSaleOptions && (
                  <Block className="mt-2 rounded-md border border-gray-300 bg-white px-4 py-2 shadow">
                    {saleOptions.map((sale) => (
                      <TouchableOpacity
                        key={sale}
                        onPress={() => {
                          setSelectedSales(sale);
                          setShowSaleOptions(false);
                        }}
                        className="py-1">
                        <Text type="medium12" className="text-blue-600">
                          {sale}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </Block>
                )}
              </Block>

              {/* Kênh bán */}
              <Block className="mb-6">
                <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                  Kênh bán
                </Text>
                <TouchableOpacity
                  onPress={() => setShowBrandOptions(!showBrandOptions)}
                  className="flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
                  <Text type="medium12" className="text-sm text-gray-800">
                    {selectedBrand}
                  </Text>
                  <AntDesign name={showBrandOptions ? 'up' : 'down'} size={16} color="#9ca3af" />
                </TouchableOpacity>
                {showBrandOptions && (
                  <Block className="mt-2 rounded-md border border-gray-300 bg-white px-4 py-2 shadow">
                    {brandOptions.map((brand) => (
                      <TouchableOpacity
                        key={brand}
                        onPress={() => {
                          setSelectedBrand(brand);
                          setShowBrandOptions(false);
                        }}
                        className="flex-row items-center py-1">
                        {getBrandIcon(brand)}
                        <Text type="medium14" className="text-blue-600">
                          {brand}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </Block>
                )}
              </Block>

              {/* Phương thức thanh toán */}
              <Block className="mb-6">
                <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                  Phương thức thanh toán
                </Text>
                <TouchableOpacity
                  onPress={() => setShowPaymentMethodOptions(!showPaymentMethodOptions)}
                  className="flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
                  <Text type="medium12" className="text-sm text-gray-800">
                    {selectedPaymentMethod}
                  </Text>
                  <AntDesign
                    name={showPaymentMethodOptions ? 'up' : 'down'}
                    size={16}
                    color="#9ca3af"
                  />
                </TouchableOpacity>
                {showPaymentMethodOptions && (
                  <Block className="mt-2 rounded-md border border-gray-300 bg-white px-4 py-2 shadow">
                    {paymentMethodOptions.map((method) => (
                      <TouchableOpacity
                        key={method}
                        onPress={() => {
                          setSelectedPaymentMethod(method);
                          setShowPaymentMethodOptions(false);
                        }}
                        className="py-1">
                        <Text type="medium12" className="text-blue-600">
                          {method}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </Block>
                )}
              </Block>

              {/* bảng gia */}
              <Block className="mb-6">
                <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                  Nguồn tạo
                </Text>
                <TouchableOpacity
                  onPress={() => setShowPriceListOptions(!showPriceListOptions)}
                  className="flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
                  <Text type="medium12" className="text-sm text-gray-800">
                    {selectedPriceList}
                  </Text>
                  <AntDesign
                    name={showPriceListOptions ? 'up' : 'down'}
                    size={16}
                    color="#9ca3af"
                  />
                </TouchableOpacity>
                {showPriceListOptions && (
                  <Block className="mt-2 rounded-md border border-gray-300 bg-white px-4 py-2 shadow">
                    {PriceListOptions.map((source) => (
                      <TouchableOpacity
                        key={source}
                        onPress={() => {
                          setSelectedPriceList(source);
                          setShowPriceListOptions(false);
                        }}
                        className="py-1">
                        <Text type="medium12" className="text-blue-600">
                          {source}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </Block>
                )}
              </Block>
            </ScrollView>

            <TouchableOpacity
              onPress={handleApplyFilters}
              className="h-10 items-center justify-center rounded-md bg-green-500">
              <Text type="bold18" className="color-white">
                Hoàn tất
              </Text>
            </TouchableOpacity>
          </Block>
        </Block>
      </Modal>
    </>
  );
};

export default FilterModal;
