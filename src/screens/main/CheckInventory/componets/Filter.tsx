import React, { useState, useEffect } from 'react';
import { Modal, Pressable, ScrollView, TouchableOpacity, Alert, TextInput } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Block, Text } from '@components';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';
import {
  InventoryTransactionType,
  InventoryTransaction,
  InventoryTransactionStatus,
} from 'firebase/types/inventory-transactions.ts';
import InventoryService from 'firebase/service/inventoryService';
import { TimeFilter } from 'firebase/utils/FillterTimer';
import { calculateDateRange } from 'firebase/utils/DateUtils';

type Props = {
  visible: boolean;
  onClose: (filters?: {
    branchId: string;
    type: InventoryTransactionType;
    filters: InventoryTransaction[];
  }) => void;
  branchId: string;
  transactionType: InventoryTransactionType;
  inventories: InventoryTransaction[];
};

const FilterModal = ({ visible, onClose, branchId, transactionType, inventories }: Props) => {
  const [originalInventories] = useState<InventoryTransaction[]>(inventories);
  const [selectedCreatedTime, setSelectedCreatedTime] = useState('Toàn thời gian');
  const [showTimeOptions, setShowTimeOptions] = useState(false);
  const [selectedPresetTime, setSelectedPresetTime] = useState<string>('Toàn thời gian');
  const [showCreatedFromDate, setShowCreatedFromDate] = useState(false);
  const [createdFromDate, setCreatedFromDate] = useState<Date | null>(null);
  const [showCreatedToDate, setShowCreatedToDate] = useState(false);
  const [createdToDate, setCreatedToDate] = useState<Date | null>(null);
  const [statusFilters, setStatusFilters] = useState({
    [InventoryTransactionStatus.DRAFT]: true,
    [InventoryTransactionStatus.BALANCED]: true,
    [InventoryTransactionStatus.COMPLETED]: true,
    [InventoryTransactionStatus.CANCELLED]: false,
  });
  const [creatorFilter, setCreatorFilter] = useState<string>('');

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
  ];

  const normalizeString = (str: string): string => {
    if (!str) return '';
    return str
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase();
  };

  const mapPresetToTimeFilter = (preset: string): TimeFilter => {
    switch (preset) {
      case 'Hôm nay':
        return TimeFilter.TODAY;
      case 'Hôm qua':
        return TimeFilter.YESTERDAY;
      case 'Tuần này':
        return TimeFilter.THIS_WEEK;
      case 'Tuần trước':
        return TimeFilter.LAST_WEEK;
      case '7 ngày qua':
        return TimeFilter.LAST_7_DAYS;
      case 'Tháng này':
        return TimeFilter.THIS_MONTH;
      case 'Tháng trước':
        return TimeFilter.LAST_MONTH;
      case '30 ngày qua':
        return TimeFilter.LAST_30_DAYS;
      case 'Quý này':
        return TimeFilter.THIS_QUARTER;
      case 'Quý Trước':
        return TimeFilter.LAST_QUARTER;
      case 'Năm nay':
        return TimeFilter.THIS_YEAR;
      case 'Năm trước':
        return TimeFilter.LAST_YEAR;
      default:
        return TimeFilter.CUSTOM;
    }
  };

  const handleApplyFilter = async () => {
    try {
      console.log('Bắt đầu áp dụng bộ lọc...');
      console.log('Tham số đầu vào:', { branchId, transactionType });

      let startDate: Date = new Date(0);
      let endDate: Date = new Date();

      if (selectedCreatedTime === 'Toàn thời gian' && selectedPresetTime !== 'Toàn thời gian') {
        const timeFilter = mapPresetToTimeFilter(selectedPresetTime);
        const { startDate: presetStart, endDate: presetEnd } = calculateDateRange(timeFilter);
        startDate = presetStart;
        endDate = presetEnd;
        console.log('Thời gian từ preset:', { startDate, endDate });
      } else if (selectedCreatedTime === 'Lựa chọn khác') {
        if (createdFromDate && createdToDate) {
          startDate = new Date(createdFromDate.setHours(0, 0, 0, 0));
          endDate = new Date(createdToDate.setHours(23, 59, 59, 999));
          console.log('Thời gian tùy chỉnh:', { startDate, endDate });
        } else {
          console.log('Không có ngày tùy chỉnh, sử dụng mặc định');
        }
      }

      const filterParams: {
        statuses?: InventoryTransactionStatus[];
        startDate?: Date;
        endDate?: Date;
      } = {};

      const statusesToFilter: InventoryTransactionStatus[] = [];
      if (statusFilters[InventoryTransactionStatus.DRAFT])
        statusesToFilter.push(InventoryTransactionStatus.DRAFT);
      if (statusFilters[InventoryTransactionStatus.BALANCED])
        statusesToFilter.push(InventoryTransactionStatus.BALANCED);
      if (statusFilters[InventoryTransactionStatus.COMPLETED])
        statusesToFilter.push(InventoryTransactionStatus.COMPLETED);
      if (statusFilters[InventoryTransactionStatus.CANCELLED])
        statusesToFilter.push(InventoryTransactionStatus.CANCELLED);
      console.log('Trạng thái được chọn:', statusesToFilter);
      if (statusesToFilter.length > 0) {
        filterParams.statuses = statusesToFilter;
      }

      if (
        startDate.getTime() !== new Date(0).getTime() ||
        endDate.getTime() !== new Date().getTime()
      ) {
        filterParams.startDate = startDate;
        filterParams.endDate = endDate;
      }

      let filteredInventories = originalInventories;

      // Lọc cục bộ dựa trên originalInventories
      if (filterParams.statuses && filterParams.statuses.length > 0) {
        filteredInventories = filteredInventories.filter((item) =>
          filterParams.statuses!.includes(item.status as InventoryTransactionStatus)
        );
      }

      if (filterParams.startDate && filterParams.endDate) {
        filteredInventories = filteredInventories.filter((item) => {
          const createdAt = new Date(item.createdAt);
          return createdAt >= filterParams.startDate! && createdAt <= filterParams.endDate!;
        });
      }

      if (creatorFilter.trim()) {
        const normalizedCreatorFilter = normalizeString(creatorFilter.trim());
        console.log('Người tạo (sau chuẩn hóa):', normalizedCreatorFilter);
        filteredInventories = filteredInventories.filter((item) =>
          item.staffId ? normalizeString(item.staffId).includes(normalizedCreatorFilter) : false
        );
        console.log('Dữ liệu sau khi lọc theo người tạo:', filteredInventories);
      }

      if (filteredInventories.length === 0) {
        console.log('Không có giao dịch nào khớp với bộ lọc');
        Alert.alert(
          'Không tìm thấy kết quả',
          'Không có giao dịch nào khớp với bộ lọc bạn đã chọn.',
          [{ text: 'OK', onPress: () => console.log('Người dùng nhấn OK, modal vẫn hiển thị') }]
        );
        return;
      }

      console.log('Dữ liệu đã lọc cục bộ:', filteredInventories);
      onClose({ branchId, type: transactionType, filters: filteredInventories });
    } catch (error) {
      console.error('Lỗi trong handleApplyFilter:', error);
      console.log('Dữ liệu gốc khi lỗi:', originalInventories);
      Alert.alert('Lỗi', 'Đã có lỗi xảy ra khi lọc dữ liệu: ' + (error as Error).message, [
        {
          text: 'OK',
          onPress: () => console.log('Người dùng nhấn OK sau lỗi, modal vẫn hiển thị'),
        },
      ]);
    }
  };

  const handleResetFilters = () => {
    console.log('Đặt lại bộ lọc...');
    setSelectedCreatedTime('Toàn thời gian');
    setSelectedPresetTime('Toàn thời gian');
    setCreatedFromDate(null);
    setCreatedToDate(null);
    setStatusFilters({
      [InventoryTransactionStatus.DRAFT]: true,
      [InventoryTransactionStatus.BALANCED]: true,
      [InventoryTransactionStatus.COMPLETED]: true,
      [InventoryTransactionStatus.CANCELLED]: false,
    });
    setCreatorFilter('');
    console.log('Dữ liệu trả về khi đặt lại:', originalInventories);
    onClose({
      branchId,
      type: transactionType,
      filters: originalInventories,
    });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <Block className="flex-1 justify-end bg-black/50">
        <Block className="relative h-[80%] rounded-t-2xl bg-white p-4">
          <Block className="mb-4 flex-row items-center justify-between">
            <Text className="text-xl font-bold">Bộ lọc phiếu kiểm kho</Text>
            <Pressable onPress={() => onClose()}>
              <AntDesign name="closecircle" size={24} color="gray" />
            </Pressable>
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
                    {createdFromDate && createdToDate
                      ? `${createdFromDate.toLocaleDateString()} - ${createdToDate.toLocaleDateString()}`
                      : 'Lựa chọn khác'}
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
                  value={createdFromDate || new Date('2015-05-09')}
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
                  value={createdToDate || new Date('2025-05-09')}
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
              <TouchableOpacity
                onPress={() =>
                  setStatusFilters({
                    ...statusFilters,
                    [InventoryTransactionStatus.DRAFT]:
                      !statusFilters[InventoryTransactionStatus.DRAFT],
                  })
                }
                className="flex-row items-center border-b border-gray-200 px-2 py-3">
                <Ionicons
                  name={
                    statusFilters[InventoryTransactionStatus.DRAFT] ? 'checkbox' : 'square-outline'
                  }
                  size={18}
                  color={statusFilters[InventoryTransactionStatus.DRAFT] ? '#3b82f6' : '#9ca3af'}
                  style={{ marginRight: 8 }}
                />
                <Text type="medium12" className="text-sm text-gray-800">
                  Phiếu tạm
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  setStatusFilters({
                    ...statusFilters,
                    [InventoryTransactionStatus.BALANCED]:
                      !statusFilters[InventoryTransactionStatus.BALANCED],
                  })
                }
                className="flex-row items-center border-b border-gray-200 px-2 py-3">
                <Ionicons
                  name={
                    statusFilters[InventoryTransactionStatus.BALANCED]
                      ? 'checkbox'
                      : 'square-outline'
                  }
                  size={18}
                  color={statusFilters[InventoryTransactionStatus.BALANCED] ? '#3b82f6' : '#9ca3af'}
                  style={{ marginRight: 8 }}
                />
                <Text type="medium12" className="text-sm text-gray-800">
                  Đã cân bằng kho
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  setStatusFilters({
                    ...statusFilters,
                    [InventoryTransactionStatus.COMPLETED]:
                      !statusFilters[InventoryTransactionStatus.COMPLETED],
                  })
                }
                className="flex-row items-center border-b border-gray-200 px-2 py-3">
                <Ionicons
                  name={
                    statusFilters[InventoryTransactionStatus.COMPLETED]
                      ? 'checkbox'
                      : 'square-outline'
                  }
                  size={18}
                  color={
                    statusFilters[InventoryTransactionStatus.COMPLETED] ? '#3b82f6' : '#9ca3af'
                  }
                  style={{ marginRight: 8 }}
                />
                <Text type="medium12" className="text-sm text-gray-800">
                  Hoàn thành
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  setStatusFilters({
                    ...statusFilters,
                    [InventoryTransactionStatus.CANCELLED]:
                      !statusFilters[InventoryTransactionStatus.CANCELLED],
                  })
                }
                className="flex-row items-center border-b border-gray-200 px-2 py-3">
                <Ionicons
                  name={
                    statusFilters[InventoryTransactionStatus.CANCELLED]
                      ? 'checkbox'
                      : 'square-outline'
                  }
                  size={18}
                  color={
                    statusFilters[InventoryTransactionStatus.CANCELLED] ? '#3b82f6' : '#9ca3af'
                  }
                  style={{ marginRight: 8 }}
                />
                <Text type="medium12" className="text-sm text-gray-800">
                  Đã hủy
                </Text>
              </TouchableOpacity>
            </Block>

            <Block className="mb-6">
              <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                Người tạo
              </Text>
              <TextInput
                value={creatorFilter}
                onChangeText={setCreatorFilter}
                placeholder="Nhập mã hoặc tên người tạo"
                placeholderTextColor="#9ca3af"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700"
              />
            </Block>
          </ScrollView>

          <Block className="mt-4 flex-row justify-between">
            <TouchableOpacity
              onPress={handleResetFilters}
              className="mr-2 flex-1 rounded-xl border border-gray-300 py-3">
              <Text type="bold14" className="text-center font-medium text-gray-600">
                Đặt lại
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleApplyFilter}
              className="flex-1 rounded-xl bg-green-500 py-3">
              <Text type="bold14" className="text-center font-medium text-white">
                Áp dụng
              </Text>
            </TouchableOpacity>
          </Block>
        </Block>
      </Block>
    </Modal>
  );
};

export default FilterModal;
