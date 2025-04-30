import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, TextInput, TouchableOpacity } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Block, Text, Button } from '@components';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';

type Props = {
  visible: boolean;
  onClose: () => void;
};

const FilterModal = ({ visible, onClose }: Props) => {
  const [selectedCreatedTime, setSelectedCreatedTime] = useState('Toàn thời gian');
  const [showTimeOptions, setShowTimeOptions] = useState(false);
  const [selectedPresetTime, setSelectedPresetTime] = useState<string>('Toàn thời gian');
  const [showCreatedFromDate, setShowCreatedFromDate] = useState(false);
  const [createdFromDate, setCreatedFromDate] = useState<Date | null>(null);
  const [showCreatedToDate, setShowCreatedToDate] = useState(false);
  const [createdToDate, setCreatedToDate] = useState<Date | null>(null);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);

  // State cho "Nguồn tạo"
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
  ];
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <Block className="flex-1 justify-end bg-black/50 bg-opacity-50">
        <Block className="relative h-[80%] rounded-t-2xl bg-white p-4">
          {/* Nút đóng */}
          <Pressable onPress={onClose} className="absolute right-4 top-4 z-10">
            <AntDesign name="closecircle" size={24} color="gray" />
          </Pressable>

          <Text type="bold20" className="mb-4 text-xl font-bold">
            Phiếu Trả hàng
          </Text>
          <ScrollView>
            {/* Thời gian */}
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
            {/* Trạng thái */}
            <Block className="mb-4">
              <Text type="bold16" className="mb-2 font-medium">
                Trạng thái
              </Text>
              <Block className="flex-row flex-wrap gap-2">
                {['Đã trả', 'Đã hủy'].map((status, index) => {
                  const isSelected = selectedStatuses.includes(status);
                  return (
                    <Pressable
                      key={index}
                      onPress={() => {
                        setSelectedStatuses((prev) =>
                          prev.includes(status)
                            ? prev.filter((s) => s !== status)
                            : [...prev, status]
                        );
                      }}
                      className={`rounded border px-3 py-2 ${
                        isSelected ? 'border-green-500 bg-green-500' : 'border-slate-400 bg-white'
                      }`}>
                      <Text
                        type="medium14"
                        className={`${isSelected ? 'text-white' : 'text-black'}`}>
                        {status}
                      </Text>
                    </Pressable>
                  );
                })}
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

            {/* Trạng thái */}
            <Block className="mb-4">
              <Text type="bold16" className="mb-2 font-medium">
                Loại phiếu
              </Text>
              <Block className="flex-row flex-wrap gap-2">
                {['Theo hoá đơn', 'Trả nhanh', 'Chuyển khoản'].map((status, index) => {
                  const isSelected = selectedStatuses.includes(status);
                  return (
                    <Pressable
                      key={index}
                      onPress={() => {
                        setSelectedStatuses((prev) =>
                          prev.includes(status)
                            ? prev.filter((s) => s !== status)
                            : [...prev, status]
                        );
                      }}
                      className={`rounded border px-3 py-2 ${
                        isSelected ? 'border-green-500 bg-green-500' : 'border-slate-400 bg-white'
                      }`}>
                      <Text
                        type="medium14"
                        className={`${isSelected ? 'text-white' : 'text-black'}`}>
                        {status}
                      </Text>
                    </Pressable>
                  );
                })}
              </Block>
            </Block>
          </ScrollView>
          {/* Nút hoàn tất */}
          <TouchableOpacity onPress={onClose} className="mt-2 rounded-xl bg-green-500 py-3">
            <Text type="bold14" className="text-center font-medium text-white">
              Hoàn tất
            </Text>
          </TouchableOpacity>
        </Block>
      </Block>
    </Modal>
  );
};

export default FilterModal;
