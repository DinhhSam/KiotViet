import React, { useState, useEffect } from 'react';
import { Modal, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { Block, Text } from '@components';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Ionicons } from '@expo/vector-icons';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Platform } from 'react-native';
import { ReceiptStatus } from 'firebase/types/receipt';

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
  currentFilters,
}: {
  visible: boolean;
  onClose: () => void;
  onApplyFilters: (filters: Partial<Filters>) => void;
  currentFilters: Partial<Filters>;
}) => {
  // State cho "Thời gian tạo"
  const [showCreatedFromDate, setShowCreatedFromDate] = useState(false);
  const [showCreatedToDate, setShowCreatedToDate] = useState(false);
  const [createdFromDate, setCreatedFromDate] = useState<Date | null>(
    currentFilters.createdFromDate || null
  );
  const [createdToDate, setCreatedToDate] = useState<Date | null>(
    currentFilters.createdToDate || null
  );
  const [selectedCreatedTime, setSelectedCreatedTime] = useState(
    currentFilters.createdFromDate || currentFilters.createdToDate
      ? 'Lựa chọn khác'
      : 'Toàn thời gian'
  );
  const [selectedPresetTime, setSelectedPresetTime] = useState<string>('Toàn thời gian');
  const [showTimeOptions, setShowTimeOptions] = useState(false);

  // State cho "Trạng thái"
  const [selectedType, setSelectedType] = useState<string>(
    currentFilters.status === ReceiptStatus.PENDING
      ? 'Đang chờ'
      : currentFilters.status === ReceiptStatus.PAID
        ? 'Hoàn thành'
        : currentFilters.status === ReceiptStatus.RETURNED
          ? 'Trả hàng'
          : currentFilters.status === ReceiptStatus.CANCELLED
            ? 'Đã hủy'
            : 'Tất cả'
  );
  const typeOptions = ['Tất cả', 'Đang chờ', 'Hoàn thành', 'Trả hàng', 'Đã hủy'];

  // State cho "Người tạo" và "Người bán" (TextInput)
  const [createdBy, setCreatedBy] = useState<string>(currentFilters.createdBy || '');
  const [staffId, setStaffId] = useState<string>(currentFilters.staffId || '');

  // State cho "Kênh bán"
  const [selectedBrand, setSelectedBrand] = useState<string>(
    currentFilters.chanelId === 'CHANNEL_DIRECT'
      ? 'Bán trực tiếp'
      : currentFilters.chanelId === 'CHANNEL_ONLINE'
        ? 'Online'
        : 'Chọn kênh bán'
  );
  const [showBrandOptions, setShowBrandOptions] = useState(false);
  const brandOptions = ['Bán trực tiếp', 'Online'];

  // State cho "Phương thức thanh toán"
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>(
    currentFilters.paymentMethod === 'cash'
      ? 'Tiền mặt'
      : currentFilters.paymentMethod === 'card'
        ? 'Thẻ'
        : currentFilters.paymentMethod === 'transfer'
          ? 'Chuyển khoản'
          : currentFilters.paymentMethod === 'e-wallet'
            ? 'Ví điện tử'
            : currentFilters.paymentMethod === 'points'
              ? 'Điểm'
              : currentFilters.paymentMethod === 'voucher'
                ? 'Phiếu giảm giá'
                : 'Chọn phương thức thanh toán'
  );
  const [showPaymentMethodOptions, setShowPaymentMethodOptions] = useState(false);
  const paymentMethodOptions = [
    'Tiền mặt',
    'Thẻ',
    'Chuyển khoản',
    'Ví điện tử',
    'Điểm',
    'Phiếu giảm giá',
  ];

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
      case 'Đang chờ':
        status = ReceiptStatus.PENDING;
        break;
      case 'Hoàn thành':
        status = ReceiptStatus.PAID;
        break;
      case 'Trả hàng':
        status = ReceiptStatus.RETURNED;
        break;
      case 'Đã hủy':
        status = ReceiptStatus.CANCELLED;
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
      case 'Điểm':
        paymentMethod = 'points';
        break;
      case 'Phiếu giảm giá':
        paymentMethod = 'voucher';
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

    // Log để kiểm tra
    console.log('Applying filters:', {
      createdFromDate: finalFromDate,
      createdToDate: finalToDate,
      status,
      createdBy: createdBy.trim() === '' ? undefined : createdBy.trim(),
      staffId: staffId.trim() === '' ? undefined : staffId.trim(),
      chanelId,
      paymentMethod,
    });

    // Gửi bộ lọc lên component cha
    onApplyFilters({
      createdFromDate: finalFromDate,
      createdToDate: finalToDate,
      status,
      createdBy: createdBy.trim() === '' ? undefined : createdBy.trim(),
      staffId: staffId.trim() === '' ? undefined : staffId.trim(),
      chanelId,
      paymentMethod,
    });

    onClose();
  };

  const handleResetFilters = () => {
    // Đặt lại các trường lọc về giá trị ban đầu
    setCreatedFromDate(null);
    setCreatedToDate(null);
    setSelectedCreatedTime('Toàn thời gian');
    setSelectedPresetTime('Toàn thời gian');
    setShowTimeOptions(false);
    setSelectedType('Tất cả');
    setCreatedBy('');
    setStaffId('');
    setSelectedBrand('Chọn kênh bán');
    setShowBrandOptions(false);
    setSelectedPaymentMethod('Chọn phương thức thanh toán');
    setShowPaymentMethodOptions(false);

    // Gửi bộ lọc rỗng lên component cha để reset bảng
    onApplyFilters({
      createdFromDate: null,
      createdToDate: null,
      status: undefined,
      createdBy: undefined,
      staffId: undefined,
      chanelId: undefined,
      paymentMethod: undefined,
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
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Block className="flex-1 items-center justify-center bg-black/50">
        <Block className="h-[90%] w-[80%] max-w-[1000px] rounded-2xl bg-white p-8">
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
                <ScrollView className="mt-4 max-h-[400px] rounded-md border border-gray-300 bg-white px-4 py-2 shadow">
                  {['Theo ngày', 'Theo tuần', 'Theo tháng', 'Theo quý', 'Theo năm'].map((group) => (
                    <Block key={group} className="mb-3">
                      <Text type="medium12" className="mb-1 text-sm font-semibold text-gray-700">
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
                  ))}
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
                        ? `Từ ngày: ${createdFromDate.toLocaleDateString('vi-VN')}`
                        : 'Chọn ngày từ'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setShowCreatedToDate(true)}
                    className="rounded-lg border border-gray-300 px-4 py-2">
                    <Text type="medium12" className="text-sm text-gray-700">
                      {createdToDate
                        ? `Đến ngày: ${createdToDate.toLocaleDateString('vi-VN')}`
                        : 'Chọn ngày đến'}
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
              <Text type="bold18" className="mb-4 text-sm font-semibold text-gray-600">
                Trạng thái
              </Text>
              <Block className="flex flex-row flex-wrap items-center justify-between gap-3">
                {typeOptions.map((type) => (
                  <TouchableOpacity
                    key={type}
                    activeOpacity={0.7}
                    onPress={() => setSelectedType(type)}
                    className={`flex h-12 min-w-[180px] items-center justify-center rounded-lg border ${
                      selectedType === type
                        ? 'border-green-500 bg-green-500'
                        : 'border-gray-300 bg-white'
                    } transition-all duration-200 hover:bg-gray-100`}>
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
              <TextInput
                placeholder="Nhập mã người tạo"
                placeholderTextColor="#9ca3af"
                className="rounded border border-gray-300 px-4 py-2 text-sm text-gray-800"
                value={createdBy}
                onChangeText={setCreatedBy}
              />
            </Block>

            {/* Người bán */}
            <Block className="mb-6">
              <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                Người bán
              </Text>
              <TextInput
                placeholder="Nhập mã người bán"
                placeholderTextColor="#9ca3af"
                className="rounded border border-gray-300 px-4 py-2 text-sm text-gray-800"
                value={staffId}
                onChangeText={setStaffId}
              />
            </Block>

            {/* Kênh bán */}
            <Block className="mb-6">
              <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                Kênh bán
              </Text>
              <TouchableOpacity
                onPress={() => setShowBrandOptions(!showBrandOptions)}
                className="flex-row items-center justify-between border-b border-gray-200 px-2 py-2">
                <Text type="medium12" className="text-sm text-gray-800">
                  {selectedBrand}
                </Text>
                <AntDesign name={showBrandOptions ? 'up' : 'down'} size={16} color="#9ca3af" />
              </TouchableOpacity>
              {showBrandOptions && (
                <Block className="mt-2 rounded-md border border-gray-300 bg-white px-2 py-4">
                  {brandOptions.map((brand) => (
                    <TouchableOpacity
                      key={brand}
                      onPress={() => {
                        setSelectedBrand(brand);
                        setShowBrandOptions(false);
                      }}
                      className="flex-row items-center py-1">
                      {getBrandIcon(brand)}
                      <Text type="medium12" className="text-blue-600">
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
                className="flex-row items-center justify-between border-b border-gray-200 px-2 py-2">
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
                <Block className="mt-2 rounded-md border border-gray-300 bg-white px-2 py-4">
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

          <Block className="flex-row justify-between">
            <TouchableOpacity
              onPress={handleResetFilters}
              className="h-16 w-[48%] items-center justify-center rounded-md bg-gray-500">
              <Text type="bold18" className="text-white">
                Đặt lại
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleApplyFilters}
              className="h-16 w-[48%] items-center justify-center rounded-md bg-green-500">
              <Text type="bold18" className="text-white">
                Hoàn tất
              </Text>
            </TouchableOpacity>
          </Block>
        </Block>
      </Block>
    </Modal>
  );
};

export default FilterModal;
