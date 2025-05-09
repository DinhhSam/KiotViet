import React, { useState } from 'react';
import { Modal, TouchableOpacity, ScrollView } from 'react-native';
import { Block, Text } from '@components';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Ionicons } from '@expo/vector-icons';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Platform } from 'react-native';

// Định nghĩa kiểu cho các bộ lọc
interface Filters {
  createdFromDate: Date | null;
  createdToDate: Date | null;
  status: string | undefined;
  createdBy: string | undefined;
  staffId: string | undefined;
  chanelId: string | undefined;
  paymentMethod: string | undefined;
}

const FilterModal = ({
  visible,
  onClose,
  onApplyFilters,
}: {
  visible: boolean;
  onClose: () => void;
  onApplyFilters: (filters: Partial<Filters>) => void;
}) => {
  // State cho "Thời gian tạo"
  const [showCreatedFromDate, setShowCreatedFromDate] = useState(false);
  const [showCreatedToDate, setShowCreatedToDate] = useState(false);
  const [createdFromDate, setCreatedFromDate] = useState<Date | null>(null);
  const [createdToDate, setCreatedToDate] = useState<Date | null>(null);
  const [selectedCreatedTime, setSelectedCreatedTime] = useState('Toàn thời gian');
  const [selectedPresetTime, setSelectedPresetTime] = useState<string>('Toàn thời gian');
  const [showTimeOptions, setShowTimeOptions] = useState(false);

  // State cho "Trạng thái"
  const [selectedType, setSelectedType] = useState<string>('Tất cả');
  const typeOptions = ['Tất cả', 'Chờ xử lý', 'Hoàn thành', 'Đã trả hàng'];

  // State cho "Người tạo"
  const [selectedSource, setSelectedSource] = useState<string>('Chọn người tạo');
  const [showSourceOptions, setShowSourceOptions] = useState(false);
  const sourceOptions = ['NV000003', 'NV000005', 'NV000004'];

  // State cho "Người bán"
  const [selectedSales, setSelectedSales] = useState<string>('Chọn người bán');
  const [showSaleOptions, setShowSaleOptions] = useState(false);
  const saleOptions = ['NV000003', 'NV000005', 'NV000004'];

  // State cho "Kênh bán"
  const [selectedBrand, setSelectedBrand] = useState<string>('Chọn kênh bán');
  const [showBrandOptions, setShowBrandOptions] = useState(false);
  const brandOptions = ['Bán trực tiếp', 'Online'];

  // State cho "Phương thức thanh toán"
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>(
    'Chọn phương thức thanh toán'
  );
  const [showPaymentMethodOptions, setShowPaymentMethodOptions] = useState(false);
  const paymentMethodOptions = ['Tiền mặt', 'Thẻ', 'Chuyển khoản', 'Ví điện tử'];

  const timeOptions = [
    { label: 'Hôm nay', group: 'Theo ngày' },
    { label: 'Hôm qua', group: 'Theo ngày' },
    { label: 'Tuần này', group: 'Theo tuần' },
    { label: 'Tuần trước', group: 'Theo tuần' },
    { label: '7 ngày qua', group: 'Theo tuần' },
    { label: 'Tháng này', group: 'Theo tháng' },
    { label: 'Tháng trước', group: 'Theo tháng' },
    { label: '30 ngày qua', group: 'Theo tháng' },
    { label: 'Quý này', group: 'Theo quý' },
    { label: 'Quý Trước', group: 'Theo quý' },
    { label: 'Năm nay', group: 'Theo năm' },
    { label: 'Năm trước', group: 'Theo năm' },
    { label: 'Toàn thời gian', group: 'Theo năm' },
  ];

  // Hàm tính toán khoảng thời gian dựa trên lựa chọn
  const calculateDateRange = (preset: string): { from: Date | null; to: Date | null } => {
    const now = new Date();
    let from: Date | null = null;
    let to: Date | null = now;

    switch (preset) {
      case 'Hôm nay':
        from = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'Hôm qua':
        from = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
        to = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
        break;
      case 'Tuần này':
        const firstDayOfWeek = now.getDate() - now.getDay();
        from = new Date(now.getFullYear(), now.getMonth(), firstDayOfWeek);
        break;
      case 'Tuần trước':
        const firstDayOfLastWeek = now.getDate() - now.getDay() - 7;
        from = new Date(now.getFullYear(), now.getMonth(), firstDayOfLastWeek);
        to = new Date(now.getFullYear(), now.getMonth(), firstDayOfLastWeek + 6);
        break;
      case '7 ngày qua':
        from = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
        break;
      case 'Tháng này':
        from = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'Tháng trước':
        from = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        to = new Date(now.getFullYear(), now.getMonth(), 0);
        break;
      case '30 ngày qua':
        from = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);
        break;
      case 'Quý này':
        const quarter = Math.floor(now.getMonth() / 3);
        from = new Date(now.getFullYear(), quarter * 3, 1);
        break;
      case 'Quý Trước':
        const lastQuarter = Math.floor(now.getMonth() / 3) - 1;
        from = new Date(now.getFullYear(), lastQuarter * 3, 1);
        to = new Date(now.getFullYear(), (lastQuarter + 1) * 3, 0);
        break;
      case 'Năm nay':
        from = new Date(now.getFullYear(), 0, 1);
        break;
      case 'Năm trước':
        from = new Date(now.getFullYear() - 1, 0, 1);
        to = new Date(now.getFullYear() - 1, 11, 31);
        break;
      case 'Toàn thời gian':
        from = null;
        to = null;
        break;
      default:
        from = null;
        to = null;
    }
    return { from, to };
  };

  const handleApplyFilters = () => {
    // Ánh xạ các giá trị từ UI sang định dạng Firestore
    let status: string | undefined;
    switch (selectedType) {
      case 'Chờ xử lý':
        status = 'pending';
        break;
      case 'Hoàn thành':
        status = 'paid';
        break;
      case 'Đã trả hàng':
        status = 'returned';
        break;
      default:
        status = undefined;
    }

    let chanelId: string | undefined;
    switch (selectedBrand) {
      case 'Bán trực tiếp':
        chanelId = 'CHANNEL_DIRECT';
        break;
      case 'Online':
        chanelId = 'CHANNEL_ONLINE';
        break;
      default:
        chanelId = undefined;
    }

    let paymentMethod: string | undefined;
    switch (selectedPaymentMethod) {
      case 'Tiền mặt':
        paymentMethod = 'cash';
        break;
      case 'Thẻ':
        paymentMethod = 'card';
        break;
      case 'Chuyển khoản':
        paymentMethod = 'transfer';
        break;
      case 'Ví điện tử':
        paymentMethod = 'e-wallet';
        break;
      default:
        paymentMethod = undefined;
    }

    // Xử lý khoảng thời gian
    let finalFromDate: Date | null = createdFromDate;
    let finalToDate: Date | null = createdToDate;
    if (selectedCreatedTime === 'Toàn thời gian' && selectedPresetTime !== 'Toàn thời gian') {
      const { from, to } = calculateDateRange(selectedPresetTime);
      finalFromDate = from;
      finalToDate = to;
    }

    // Gửi bộ lọc lên component cha
    onApplyFilters({
      createdFromDate: finalFromDate,
      createdToDate: finalToDate,
      status,
      createdBy: selectedSource === 'Chọn người tạo' ? undefined : selectedSource,
      staffId: selectedSales === 'Chọn người bán' ? undefined : selectedSales,
      chanelId,
      paymentMethod,
    });

    onClose();
  };

  // Hàm để lấy icon cho Kênh bán
  const getBrandIcon = (brand: string) => {
    switch (brand) {
      case 'Bán trực tiếp':
        return (
          <FontAwesome6 name="nfc-directional" size={16} color="black" style={{ marginRight: 8 }} />
        );
      case 'Online':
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
                Bộ lọc hóa đơn
              </Text>
              <TouchableOpacity onPress={onClose}>
                <AntDesign name="close" size={24} color="black" />
              </TouchableOpacity>
            </Block>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Block className="mb-6">
                <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                  Thời gian tạo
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

              {/* Người tạo */}
              <Block className="mb-6">
                <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                  Người tạo
                </Text>
                <TouchableOpacity
                  onPress={() => setShowSourceOptions(!showSourceOptions)}
                  className="flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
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
