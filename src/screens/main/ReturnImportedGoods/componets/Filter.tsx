import React, { useState, useEffect } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Block, Text, Button } from '@components';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Ionicons } from '@expo/vector-icons';
import { ImportOrderStatus } from 'firebase/types/import-order';

type Props = {
  visible: boolean;
  onClose: () => void;
  onApplyFilter: (
    filter: {
      startDate?: Date;
      endDate?: Date;
      status?: ImportOrderStatus[];
      createdBy?: string[];
      importedBy?: string[];
    },
    filterState: {
      selectedCreatedTime: string;
      selectedPresetTime: string;
      createdFromDate: Date | null;
      createdToDate: Date | null;
      selectedStatuses: string[];
      createdBy: string;
      importedBy: string;
    }
  ) => void;
  onResetFilter: () => void;
  initialFilterState: {
    selectedCreatedTime: string;
    selectedPresetTime: string;
    createdFromDate: Date | null;
    createdToDate: Date | null;
    selectedStatuses: string[];
    createdBy: string;
    importedBy: string;
  };
};

const FilterModal = ({
  visible,
  onClose,
  onApplyFilter,
  onResetFilter,
  initialFilterState,
}: Props) => {
  const [selectedOption, setSelectedOption] = useState<'this_month' | 'custom'>('this_month');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [customDate, setCustomDate] = useState(new Date());
  const [selectedCreatedTime, setSelectedCreatedTime] = useState(
    initialFilterState.selectedCreatedTime
  );
  const [showTimeOptions, setShowTimeOptions] = useState(false);
  const [selectedPresetTime, setSelectedPresetTime] = useState(
    initialFilterState.selectedPresetTime
  );
  const [showCreatedFromDate, setShowCreatedFromDate] = useState(false);
  const [createdFromDate, setCreatedFromDate] = useState<Date | null>(
    initialFilterState.createdFromDate
  );
  const [showCreatedToDate, setShowCreatedToDate] = useState(false);
  const [createdToDate, setCreatedToDate] = useState<Date | null>(initialFilterState.createdToDate);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>(
    initialFilterState.selectedStatuses
  );
  const [createdBy, setCreatedBy] = useState<string>(initialFilterState.createdBy);
  const [importedBy, setImportedBy] = useState<string>(initialFilterState.importedBy);

  // Đồng bộ state khi modal được mở
  useEffect(() => {
    if (visible) {
      setSelectedCreatedTime(initialFilterState.selectedCreatedTime);
      setSelectedPresetTime(initialFilterState.selectedPresetTime);
      setCreatedFromDate(initialFilterState.createdFromDate);
      setCreatedToDate(initialFilterState.createdToDate);
      setSelectedStatuses(initialFilterState.selectedStatuses);
      setCreatedBy(initialFilterState.createdBy);
      setImportedBy(initialFilterState.importedBy);
    }
  }, [visible, initialFilterState]);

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

  // Logic xử lý thời gian mặc định
  const getDateRangeFromPreset = (preset: string) => {
    const today = new Date();
    const startDate = new Date();
    const endDate = new Date();

    switch (preset) {
      case 'Hôm nay':
        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(23, 59, 59, 999);
        break;
      case 'Hôm qua':
        startDate.setDate(today.getDate() - 1);
        startDate.setHours(0, 0, 0, 0);
        endDate.setDate(today.getDate() - 1);
        endDate.setHours(23, 59, 59, 999);
        break;
      case 'Tuần này':
        startDate.setDate(today.getDate() - today.getDay());
        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(23, 59, 59, 999);
        break;
      case 'Tuần trước':
        startDate.setDate(today.getDate() - today.getDay() - 7);
        startDate.setHours(0, 0, 0, 0);
        endDate.setDate(today.getDate() - today.getDay() - 1);
        endDate.setHours(23, 59, 59, 999);
        break;
      case '7 ngày qua':
        startDate.setDate(today.getDate() - 7);
        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(23, 59, 59, 999);
        break;
      case 'Tháng này':
        startDate.setDate(1);
        startDate.setHours(0, 0, 0, 0);
        endDate.setMonth(today.getMonth() + 1, 0);
        endDate.setHours(23, 59, 59, 999);
        break;
      case 'Tháng trước':
        startDate.setMonth(today.getMonth() - 1, 1);
        startDate.setHours(0, 0, 0, 0);
        endDate.setMonth(today.getMonth(), 0);
        endDate.setHours(23, 59, 59, 999);
        break;
      case '30 ngày qua':
        startDate.setDate(today.getDate() - 30);
        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(23, 59, 59, 999);
        break;
      case 'Quý này':
        startDate.setMonth(Math.floor(today.getMonth() / 3) * 3, 1);
        startDate.setHours(0, 0, 0, 0);
        endDate.setMonth(Math.floor(today.getMonth() / 3) * 3 + 3, 0);
        endDate.setHours(23, 59, 59, 999);
        break;
      case 'Quý Trước':
        startDate.setMonth(Math.floor(today.getMonth() / 3) * 3 - 3, 1);
        startDate.setHours(0, 0, 0, 0);
        endDate.setMonth(Math.floor(today.getMonth() / 3) * 3, 0);
        endDate.setHours(23, 59, 59, 999);
        break;
      case 'Năm nay':
        startDate.setMonth(0, 1);
        startDate.setHours(0, 0, 0, 0);
        endDate.setMonth(11, 31);
        endDate.setHours(23, 59, 59, 999);
        break;
      case 'Năm trước':
        startDate.setFullYear(today.getFullYear() - 1, 0, 1);
        startDate.setHours(0, 0, 0, 0);
        endDate.setFullYear(today.getFullYear() - 1, 11, 31);
        endDate.setHours(23, 59, 59, 999);
        break;
      default:
        return { startDate: undefined, endDate: undefined };
    }
    return { startDate, endDate };
  };

  const handleApplyFilter = () => {
    let filter: {
      startDate?: Date;
      endDate?: Date;
      status?: ImportOrderStatus[];
      createdBy?: string[];
      importedBy?: string[];
    } = {};

    // Xử lý thời gian
    if (selectedCreatedTime === 'Toàn thời gian' && selectedPresetTime !== 'Toàn thời gian') {
      const { startDate, endDate } = getDateRangeFromPreset(selectedPresetTime);
      filter.startDate = startDate;
      filter.endDate = endDate;
    } else if (selectedCreatedTime === 'Lựa chọn khác') {
      if (createdFromDate) filter.startDate = createdFromDate;
      if (createdToDate) filter.endDate = createdToDate;
    }

    // Xử lý trạng thái
    if (selectedStatuses.length > 0) {
      filter.status = selectedStatuses as ImportOrderStatus[];
    }

    // Xử lý người tạo
    if (createdBy.trim()) {
      filter.createdBy = [createdBy];
    }

    // Xử lý người xuất hủy
    if (importedBy.trim()) {
      filter.importedBy = [importedBy];
    }

    // Truyền cả filter và trạng thái các trường lọc
    onApplyFilter(filter, {
      selectedCreatedTime,
      selectedPresetTime,
      createdFromDate,
      createdToDate,
      selectedStatuses,
      createdBy,
      importedBy,
    });
    onClose();
  };

  const handleResetFilter = () => {
    // Reset tất cả các state về giá trị ban đầu
    setSelectedOption('this_month');
    setSelectedCreatedTime('Toàn thời gian');
    setSelectedPresetTime('Toàn thời gian');
    setShowTimeOptions(false);
    setCreatedFromDate(null);
    setCreatedToDate(null);
    setSelectedStatuses([]);
    setCreatedBy('');
    setImportedBy('');

    // Gọi callback để reset danh sách
    onResetFilter();
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <Block className="flex-1 justify-end bg-black/50 bg-opacity-50">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
          className="flex-1 justify-end">
          <Block className="relative h-[80%] rounded-t-2xl bg-white p-4">
            {/* Nút đóng */}
            <Pressable onPress={onClose} className="absolute right-4 top-4 z-10">
              <AntDesign name="closecircle" size={24} color="gray" />
            </Pressable>

            <Text className="mb-4 text-xl font-bold">Phiếu xuất huỷ</Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Thời gian */}
              <Block className="mb-6 mt-3">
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

              {/* Trạng thái */}
              <Block className="mb-4 mt-3">
                <Text type="bold16" className="mb-2 font-medium">
                  Trạng thái
                </Text>
                <Block className="flex-row flex-wrap gap-2">
                  {['Phiếu tạm', 'Hoàn thành', 'Đã hủy'].map((status, index) => {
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

              {/* Người tạo */}
              <Block className="mb-4 mt-3">
                <Text type="bold14" className="mb-2 font-medium">
                  Người tạo
                </Text>
                <TextInput
                  placeholder="Chọn người tạo"
                  className="rounded border border-gray-300 px-3 py-2"
                  value={createdBy}
                  onChangeText={setCreatedBy}
                />
              </Block>

              {/* Người xuất huỷ */}
              <Block className="mb-4 mt-3">
                <Text type="bold14" className="mb-2 font-medium">
                  Người xuất huỷ
                </Text>
                <TextInput
                  placeholder="Người xuất huỷ"
                  className="rounded border border-gray-300 px-3 py-2"
                  value={importedBy}
                  onChangeText={setImportedBy}
                />
              </Block>

              {/* Nút Hoàn tất và Đặt lại */}
              <Block className="mt-2 flex-row justify-between">
                <TouchableOpacity
                  onPress={handleResetFilter}
                  className="mr-2 flex-1 rounded-xl bg-gray-500 py-3">
                  <Text type="bold14" className="text-center font-medium text-white">
                    Đặt lại
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleApplyFilter}
                  className="ml-2 flex-1 rounded-xl bg-green-500 py-3">
                  <Text type="bold14" className="text-center font-medium text-white">
                    Hoàn tất
                  </Text>
                </TouchableOpacity>
              </Block>
            </ScrollView>
          </Block>
        </KeyboardAvoidingView>
      </Block>
    </Modal>
  );
};

export default FilterModal;
