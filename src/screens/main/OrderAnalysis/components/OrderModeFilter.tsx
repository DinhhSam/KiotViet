import React, { useState } from 'react';
import { Modal, TouchableOpacity,  KeyboardAvoidingView, Platform,ScrollView, } from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { Block, Text } from '@components';
import { TextField } from '@components';

const OrderModeFilterModal = ({
  visible,
  onClose,
  onApply,
}: {
  visible: boolean;
  onClose: () => void;
  onApply: (filters: any) => void;
}) => {
  const [viewType, setViewType] = useState<'chart' | 'report'>('report');
  const [timeFilter, setTimeFilter] = useState<'week' | 'custom'>('week');
  const [customFromDate, setCustomFromDate] = useState('');
  const [customToDate, setCustomToDate] = useState('');
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [dateField, setDateField] = useState<'from' | 'to' | null>(null);

  const [filters, setFilters] = useState({
    interest: '',
    priceList: '',
    method: '',
    channel: '',
  });

  const handleApply = () => {
    onApply({
      ...filters,
      viewType,
      timeFilter,
      customFromDate,
      customToDate,
    });
    onClose();
  };
  React.useEffect(() => {
    if (visible) {
      setViewType('report');
      setTimeFilter('week');
      setCustomFromDate('');
      setCustomToDate('');
      setFilters({
        interest: '',
        priceList: '',
        method: '',
        channel: '',
      });
    }
  }, [visible]);
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <Block className="flex-1 justify-end bg-black/30">
        <KeyboardAvoidingView
          behavior="padding"
          className="bg-white rounded-t-2xl max-h-[90%]"
        >
          <ScrollView
            contentContainerStyle={{ padding: 16 }}
            keyboardShouldPersistTaps="handled"
          >
            {/* Header */}
            <Block className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-bold">Bộ lọc phân tích đặt hàng</Text>
              <TouchableOpacity onPress={onClose}>
                <Text className="text-primary">Đóng</Text>
              </TouchableOpacity>
            </Block>
  
            {/* Nút Xuất tất cả */}
            <TouchableOpacity
              onPress={() => console.log('Xuất tất cả')}
              className="items-center justify-center rounded bg-blue-600 py-3 mb-4"
              activeOpacity={0.8}
            >
              <Text className="text-white font-semibold text-base">📄 Xuất tất cả</Text>
            </TouchableOpacity>
  
            {/* Kiểu hiển thị */}
            <Block className="mb-4">
              <Text className="text-sm font-medium mb-2">Kiểu hiển thị</Text>
              <Block className="flex-row space-x-2">
                <TouchableOpacity
                  onPress={() => setViewType('chart')}
                  className={`px-4 py-2 rounded-full border ${
                    viewType === 'chart' ? 'bg-white border-blue-500' : 'bg-gray-100'
                  }`}
                >
                  <Text className={`${viewType === 'chart' ? 'text-blue-500 font-semibold' : 'text-gray-600'}`}>
                    Biểu đồ
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setViewType('report')}
                  className={`px-4 py-2 rounded-full ${
                    viewType === 'report' ? 'bg-blue-600' : 'bg-gray-100'
                  }`}
                >
                  <Text className={`${viewType === 'report' ? 'text-white font-semibold' : 'text-gray-600'}`}>
                    Báo cáo
                  </Text>
                </TouchableOpacity>
              </Block>
            </Block>
  
            {/* Mối quan tâm */}
            <Block className="mb-4">
              <Text className="text-sm font-medium mb-2">Mối quan tâm</Text>
              <TextField
                placeholder="Thời gian"
                value={filters.interest}
                onChangeText={(v) => setFilters({ ...filters, interest: v })}
              />
            </Block>
  
            {/* Bảng giá */}
            <Block className="mb-4">
              <Text className="text-sm font-medium mb-2">Bảng giá</Text>
              <TextField
                placeholder="Chọn bảng giá"
                value={filters.priceList}
                onChangeText={(v) => setFilters({ ...filters, priceList: v })}
              />
            </Block>
  
            {/* Thời gian */}
            <Block className="mb-4">
              <Text className="text-sm font-medium mb-2">Thời gian</Text>
              <Block className="space-y-2">
                {/* Tuần này */}
                <TouchableOpacity
                  onPress={() => setTimeFilter('week')}
                  className="flex-row items-center space-x-2"
                >
                  <Block className={`h-5 w-5 rounded-full border-2 ${
                    timeFilter === 'week' ? 'border-blue-500' : 'border-gray-300'
                  } items-center justify-center`}>
                    {timeFilter === 'week' && <Block className="h-2.5 w-2.5 bg-blue-500 rounded-full" />}
                  </Block>
                  <Text>Tuần này</Text>
                </TouchableOpacity>
  
                {/* Tùy chỉnh */}
                <TouchableOpacity
                  onPress={() => setTimeFilter('custom')}
                  className="flex-row items-center space-x-2"
                >
                  <Block className={`h-5 w-5 rounded-full border-2 ${
                    timeFilter === 'custom' ? 'border-blue-500' : 'border-gray-300'
                  } items-center justify-center`}>
                    {timeFilter === 'custom' && <Block className="h-2.5 w-2.5 bg-blue-500 rounded-full" />}
                  </Block>
                  <Text>Tùy chỉnh</Text>
                </TouchableOpacity>
              </Block>
  
              {/* Chọn từ ngày - đến ngày */}
              {timeFilter === 'custom' && (
                <Block className="flex-row space-x-2 mt-3">
                  <TouchableOpacity
                    onPress={() => {
                      setDateField('from');
                      setDatePickerVisible(true);
                    }}
                    className="flex-1 border border-gray-300 rounded p-3 bg-gray-50"
                  >
                    <Text>{customFromDate || 'Từ ngày'}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      setDateField('to');
                      setDatePickerVisible(true);
                    }}
                    className="flex-1 border border-gray-300 rounded p-3 bg-gray-50"
                  >
                    <Text>{customToDate || 'Đến ngày'}</Text>
                  </TouchableOpacity>
                </Block>
              )}
            </Block>
          {/* Trạng thái */}
            <Block className="mb-4">
              <Text className="text-sm font-medium mb-2">Trạng thái</Text>
              <TextField
                placeholder="Chọn trạng thái"
                value={filters.status}
                onChangeText={(v) => setFilters({ ...filters, status: v })}
              />
            </Block>

            {/* Khách hàng */}
            <Block className="mb-4">
              <Text className="text-sm font-medium mb-2">Khách hàng</Text>
              <TextField
                placeholder="Nhập khách hàng"
                value={filters.customer}
                onChangeText={(v) => setFilters({ ...filters, customer: v })}
              />
            </Block>

            {/* Loại hàng */}
            <Block className="mb-4">
              <Text className="text-sm font-medium mb-2">Loại hàng</Text>
              <TextField
                placeholder="Chọn loại hàng"
                value={filters.productType}
                onChangeText={(v) => setFilters({ ...filters, productType: v })}
              />
            </Block>

            {/* Thương hiệu */}
            <Block className="mb-4">
              <Text className="text-sm font-medium mb-2">Thương hiệu</Text>
              <TextField
                placeholder="Chọn thương hiệu"
                value={filters.brand}
                onChangeText={(v) => setFilters({ ...filters, brand: v })}
              />
            </Block>

            {/* Nhân viên */}
            <Block className="mb-4">
              <Text className="text-sm font-medium mb-2">Nhân viên</Text>
              <TextField
                placeholder="Chọn nhân viên"
                value={filters.staff}
                onChangeText={(v) => setFilters({ ...filters, staff: v })}
              />
            </Block>

            {/* Phương thức bán hàng */}
            <Block className="mb-4">
              <Text className="text-sm font-medium mb-2">Phương thức bán hàng</Text>
              <TextField
                placeholder="Chọn phương thức bán hàng"
                value={filters.method}
                onChangeText={(v) => setFilters({ ...filters, method: v })}
              />
            </Block>
  
            {/* Kênh bán */}
            <Block className="mb-4">
              <Text className="text-sm font-medium mb-2">Kênh bán</Text>
              <TextField
                placeholder="Chọn kênh bán"
                value={filters.channel}
                onChangeText={(v) => setFilters({ ...filters, channel: v })}
              />
            </Block>
  
            {/* Nút áp dụng */}
            <TouchableOpacity
              onPress={handleApply}
              className="items-center justify-center rounded bg-blue-600 py-3 mt-2"
              activeOpacity={0.8}
            >
              <Text className="text-white font-semibold text-base">Áp dụng</Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </Block>
  
      {/* Date Picker */}
      <DateTimePickerModal
        isVisible={datePickerVisible}
        mode="date"
        onConfirm={(date) => {
          const formatted = date.toLocaleDateString('vi-VN');
          if (dateField === 'from') setCustomFromDate(formatted);
          else if (dateField === 'to') setCustomToDate(formatted);
          setDateField(null);
          setDatePickerVisible(false);
        }}
        onCancel={() => {
          setDateField(null);
          setDatePickerVisible(false);
        }}
      />
    </Modal>
  );
}  

export default OrderModeFilterModal;
