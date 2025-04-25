import React, { useState } from 'react';
import { Modal, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { Block, Text } from '@components';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Ionicons } from '@expo/vector-icons';
import BrandSelectModal from './BrandSelectModal';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Platform } from 'react-native';
import AddGroupModal from './AddGroupModal';
import EditGroupModal from './EditGroupModal';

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
  const [showOutOfStockTimeOptions, setShowOutOfStockTimeOptions] = useState(false);
  const [showOutOfStockFromDate, setShowOutOfStockFromDate] = useState(false);
  const [showOutOfStockToDate, setShowOutOfStockToDate] = useState(false);
  const [outOfStockFromDate, setOutOfStockFromDate] = useState<Date | null>(null);
  const [outOfStockToDate, setOutOfStockToDate] = useState<Date | null>(null);

  // State cho "Liên kết kênh bán"
  const [selectedSalesChannel, setSelectedSalesChannel] = useState<string>('Tất cả');

  // State cho "Lựa chọn hiện thị" (dạng radio)
  const [selectedDisplayOption, setSelectedDisplayOption] = useState<string>('Tất cả');

  // State cho danh sách nhóm hàng, modal "Thêm nhóm hàng", và chỉnh sửa
  const [groups, setGroups] = useState<string[]>([
    'Tất cả',
    'DIỆT CHUỘT',
    'NẤM BỆNH',
    'PHÂN BÓN',
    'PHÂN BÓN LÁ',
    'TRỪ CỎ',
  ]);
  const [addGroupModalVisible, setAddGroupModalVisible] = useState(false);
  const [editGroupModalVisible, setEditGroupModalVisible] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);

  const typeOptions = ['Hàng hóa', 'Dịch vụ', 'Combo - Đóng gói'];
  const stockOptions = [
    'Tất cả',
    'Dưới định mức tồn',
    'Vượt định mức tồn',
    'Còn hàng trong kho',
    'Hết hàng trong kho',
    'Lựa chọn khác',
  ];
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
  const timeOutOptions = [
    { label: 'Hôm nay', group: 'Theo ngày' },
    { label: 'Ngày mai', group: 'Theo ngày' },
    { label: 'Ngày kia', group: 'Theo ngày' },
    { label: '3 ngày tới', group: 'Theo ngày' },
    { label: '5 ngày tới', group: 'Theo ngày' },
    { label: '7 ngày tới', group: 'Theo ngày' },
    { label: 'Tuần này', group: 'Theo tuần' },
    { label: 'Tuần tới', group: 'Theo tuần' },
    { label: '2 tuần tới', group: 'Theo tuần' },
    { label: 'Tháng này', group: 'Theo tháng' },
    { label: 'Tháng tới', group: 'Theo tháng' },
    { label: '30 ngày tới', group: 'Theo tháng' },
    { label: '2 tháng tới', group: 'Theo tháng' },
    { label: '3 tháng tới', group: 'Theo tháng' },
    { label: 'Toàn bộ thời gian', group: 'Theo tháng' },
  ];
  const directSaleOptions = ['Tất cả', 'Được bán trực tiếp', 'Không được bán trực tiếp'];
  const salesChannelOptions = ['Tất cả', 'Có liên kết kênh bán', 'Không liên kết kênh bán'];
  const displayOptions = ['Hàng đang kinh doanh', 'Hàng ngừng kinh doanh', 'Tất cả'];

  const handleBrandSelect = (brands: string[]) => {
    setSelectedBrands(brands);
    setBrandModalVisible(false);
  };

  const handleRemoveBrand = (brand: string) => {
    setSelectedBrands((prev) => prev.filter((b) => b !== brand));
  };

  // Hàm xử lý khi nhấn "Lưu" trong AddGroupModal
  const handleSaveGroup = (groupName: string, parentGroup: string) => {
    if (groupName && !groups.includes(groupName)) {
      setGroups((prev) => [...prev, groupName]);
    }
  };

  // Hàm xử lý khi nhấn "Lưu" trong EditGroupModal
  const handleEditGroup = (oldGroupName: string, newGroupName: string, parentGroup: string) => {
    if (newGroupName && !groups.includes(newGroupName)) {
      setGroups((prev) => prev.map((group) => (group === oldGroupName ? newGroupName : group)));
    }
  };

  // Hàm xử lý khi nhấn "Xóa" trong EditGroupModal
  const handleDeleteGroup = (groupName: string) => {
    if (groupName !== 'Tất cả') {
      // Không cho phép xóa "Tất cả"
      setGroups((prev) => prev.filter((group) => group !== groupName));
    }
  };

  const handleApplyFilters = () => {
    const filters: Filters = {
      selectedType,
      selectedStock,
      selectedBrands,
      selectedDirectSale,
      selectedCreatedTime,
      selectedPresetTime,
      createdFromDate,
      createdToDate,
      selectedOutOfStockTimeMode,
      selectedPresetOutOfStockTime,
      outOfStockFromDate,
      outOfStockToDate,
      selectedSalesChannel,
      selectedDisplayOption,
    };
    // onApplyFilters(filters);
    onClose();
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

              {/* Nhóm hàng - Thêm nút "Thêm" và icon "cây bút" */}
              <Block className="mb-6">
                <Block className="mb-2 flex-row items-center justify-between">
                  <Text type="bold18" className="text-sm font-semibold text-gray-600">
                    Nhóm hàng
                  </Text>
                  <TouchableOpacity onPress={() => setAddGroupModalVisible(true)}>
                    <AntDesign name="pluscircleo" size={20} color="#3b82f6" />
                  </TouchableOpacity>
                </Block>
                <Block className="mb-3 flex-row items-center rounded-lg border border-gray-300 bg-gray-100 px-3">
                  <AntDesign name="search1" size={18} color="#9ca3af" />
                  <TextInput
                    placeholder="Tìm kiếm nhóm hàng"
                    placeholderTextColor="#9ca3af"
                    className="flex-1 p-2 pl-2 text-sm text-gray-700"
                  />
                </Block>

                {groups.map((item) => (
                  <Block
                    key={item}
                    className="flex-row items-center justify-between border-b border-gray-200 px-3 py-2">
                    <TouchableOpacity
                      onPress={() => setSelectedGroup(item === selectedGroup ? null : item)}
                      className="flex-1">
                      <Text type="medium12" className="text-sm text-gray-700">
                        {item}
                      </Text>
                    </TouchableOpacity>
                    {selectedGroup === item && item !== 'Tất cả' && (
                      <TouchableOpacity onPress={() => setEditGroupModalVisible(true)}>
                        <AntDesign name="edit" size={18} color="#3b82f6" />
                      </TouchableOpacity>
                    )}
                  </Block>
                ))}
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
                      className={`text-sm ${
                        selectedStock === option ? 'font-bold text-black' : 'text-gray-600'
                      }`}>
                      {option}
                    </Text>
                    {selectedStock === option && (
                      <Ionicons name="checkmark" size={18} color="#3b82f6" />
                    )}
                  </TouchableOpacity>
                ))}
              </Block>

              <Block className="mb-6">
                <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                  Thương hiệu
                </Text>
                <Block className="mb-2 flex-row flex-wrap">
                  {selectedBrands.map((brand) => (
                    <Block
                      key={brand}
                      className="m-1 flex-row items-center rounded-full bg-gray-200 px-3 py-1">
                      <Text type="medium12" className="mr-2 text-sm">
                        {brand}
                      </Text>
                      <TouchableOpacity onPress={() => handleRemoveBrand(brand)}>
                        <AntDesign name="closecircle" size={16} color="#9ca3af" />
                      </TouchableOpacity>
                    </Block>
                  ))}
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
                    key={option}
                    onPress={() => setSelectedDirectSale(option)}
                    className="flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
                    <Text
                      type="medium12"
                      className={`text-sm ${
                        selectedDirectSale === option ? 'font-bold text-black' : 'text-gray-600'
                      }`}>
                      {option}
                    </Text>
                    {selectedDirectSale === option && (
                      <Ionicons name="checkmark" size={18} color="#3b82f6" />
                    )}
                  </TouchableOpacity>
                ))}
              </Block>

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
                  Ngày dự kiến hết hàng
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setSelectedOutOfStockTimeMode('Toàn thời gian');
                    setShowOutOfStockTimeOptions(!showOutOfStockTimeOptions);
                  }}
                  className="flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
                  <Block className="flex-row items-center">
                    <Ionicons
                      name={
                        selectedOutOfStockTimeMode === 'Toàn thời gian'
                          ? 'radio-button-on'
                          : 'radio-button-off'
                      }
                      size={18}
                      color={
                        selectedOutOfStockTimeMode === 'Toàn thời gian' ? '#3b82f6' : '#9ca3af'
                      }
                      style={{ marginRight: 8 }}
                    />
                    <Text type="medium12" className="text-sm text-gray-800">
                      {selectedPresetOutOfStockTime}
                    </Text>
                  </Block>
                  <AntDesign name="down" size={16} color="#9ca3af" />
                </TouchableOpacity>
                {showOutOfStockTimeOptions && selectedOutOfStockTimeMode === 'Toàn thời gian' && (
                  <ScrollView className="mt-4 max-h-64 rounded-md border border-gray-300 bg-white px-4 py-2 shadow">
                    {['Theo ngày', 'Theo tuần', 'Theo tháng'].map((group) => (
                      <Block key={group} className="mb-3">
                        <Text type="medium12" className="mb-1 text-sm font-semibold text-gray-700">
                          {group}
                        </Text>
                        {timeOutOptions
                          .filter((option) => option.group === group)
                          .map((option) => (
                            <TouchableOpacity
                              key={option.label}
                              onPress={() => {
                                setSelectedPresetOutOfStockTime(option.label);
                                setShowOutOfStockTimeOptions(false);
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
                    setSelectedOutOfStockTimeMode('Lựa chọn khác');
                    setShowOutOfStockTimeOptions(false);
                  }}
                  className="flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
                  <Block className="flex-row items-center">
                    <Ionicons
                      name={
                        selectedOutOfStockTimeMode === 'Lựa chọn khác'
                          ? 'radio-button-on'
                          : 'radio-button-off'
                      }
                      size={18}
                      color={selectedOutOfStockTimeMode === 'Lựa chọn khác' ? '#3b82f6' : '#9ca3af'}
                      style={{ marginRight: 8 }}
                    />
                    <Text type="medium12" className="text-sm text-gray-800">
                      Lựa chọn khác
                    </Text>
                  </Block>
                  <AntDesign name="calendar" size={16} color="#9ca3af" />
                </TouchableOpacity>
                {selectedOutOfStockTimeMode === 'Lựa chọn khác' && (
                  <Block className="mt-2 space-y-2">
                    <TouchableOpacity
                      onPress={() => setShowOutOfStockFromDate(true)}
                      className="rounded-lg border border-gray-300 px-4 py-2">
                      <Text type="medium12" className="text-sm text-gray-700">
                        {outOfStockFromDate
                          ? `Từ ngày: ${outOfStockFromDate.toLocaleDateString()}`
                          : 'Chọn từ ngày'}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => setShowOutOfStockToDate(true)}
                      className="rounded-lg border border-gray-300 px-4 py-2">
                      <Text type="medium12" className="text-sm text-gray-700">
                        {outOfStockToDate
                          ? `Đến ngày: ${outOfStockToDate.toLocaleDateString()}`
                          : 'Chọn đến ngày'}
                      </Text>
                    </TouchableOpacity>
                  </Block>
                )}
                {showOutOfStockFromDate && (
                  <DateTimePicker
                    value={outOfStockFromDate || new Date()}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'inline' : 'default'}
                    onChange={(event, date) => {
                      setShowOutOfStockFromDate(false);
                      if (date) setOutOfStockFromDate(date);
                    }}
                  />
                )}
                {showOutOfStockToDate && (
                  <DateTimePicker
                    value={outOfStockToDate || new Date()}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'inline' : 'default'}
                    onChange={(event, date) => {
                      setShowOutOfStockToDate(false);
                      if (date) setOutOfStockToDate(date);
                    }}
                  />
                )}
              </Block>
              {/* Vị trí */}
              <Block className="mb-6">
                <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                  Vị trí
                </Text>
                <TouchableOpacity className="flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
                  <Text type="medium12" className="text-sm text-gray-700">
                    Chọn vị trí
                  </Text>
                  <AntDesign name="right" size={16} color="#9ca3af" />
                </TouchableOpacity>
              </Block>

              {/* Liên kết kênh bán */}
              <Block className="mb-6">
                <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                  Liên kết kênh bán
                </Text>
                {salesChannelOptions.map((option) => (
                  <TouchableOpacity
                    key={option}
                    onPress={() => setSelectedSalesChannel(option)}
                    className="flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
                    <Text
                      type="medium12"
                      className={`text-sm ${
                        selectedSalesChannel === option ? 'font-bold text-black' : 'text-gray-600'
                      }`}>
                      {option}
                    </Text>
                    {selectedSalesChannel === option && (
                      <Ionicons name="checkmark" size={18} color="#3b82f6" />
                    )}
                  </TouchableOpacity>
                ))}
              </Block>

              <Block className="mb-6">
                <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                  Lựa chọn hiện thị
                </Text>
                {displayOptions.map((option) => (
                  <TouchableOpacity
                    key={option}
                    onPress={() => setSelectedDisplayOption(option)}
                    className="flex-row items-center justify-between border-b border-gray-200 px-2 py-3">
                    <Text
                      type="medium12"
                      className={`text-sm ${
                        selectedDisplayOption === option ? 'font-bold text-black' : 'text-gray-600'
                      }`}>
                      {option}
                    </Text>
                    {selectedDisplayOption === option && (
                      <Ionicons name="checkmark" size={18} color="#3b82f6" />
                    )}
                  </TouchableOpacity>
                ))}
              </Block>
            </ScrollView>

            <TouchableOpacity
              onPress={handleApplyFilters}
              className="h-10 items-center justify-center rounded-md bg-green-500">
              <Text type="bold18" className="color-white">
                Đồng ý
              </Text>
            </TouchableOpacity>
          </Block>
        </Block>
      </Modal>

      <BrandSelectModal
        visible={brandModalVisible}
        onClose={() => setBrandModalVisible(false)}
        onSelectBrands={handleBrandSelect}
        selectedBrands={selectedBrands}
      />

      {/* Thêm AddGroupModal */}
      <AddGroupModal
        visible={addGroupModalVisible}
        onClose={() => setAddGroupModalVisible(false)}
        onSave={handleSaveGroup}
        existingGroups={groups.filter((group) => group !== 'Tất cả')}
      />

      {/* Thêm EditGroupModal */}
      <EditGroupModal
        visible={editGroupModalVisible}
        onClose={() => {
          setEditGroupModalVisible(false);
          setSelectedGroup(null);
        }}
        onSave={handleEditGroup}
        onDelete={handleDeleteGroup}
        groupToEdit={selectedGroup}
        existingGroups={groups.filter((group) => group !== 'Tất cả' && group !== selectedGroup)}
      />
    </>
  );
};

export default FilterModal;
