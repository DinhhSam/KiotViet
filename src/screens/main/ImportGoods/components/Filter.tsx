import React, { useState } from 'react';
import { Modal, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Block, Text } from '@components';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Ionicons } from '@expo/vector-icons';
import { useAppSelector } from '@hooks';
import SupplierService from 'firebase/service/supplyService';

type Props = {
  visible: boolean;
  onClose: () => void;
  onFilter: (orders: any[]) => void;
};

const FilterModal = ({ visible, onClose, onFilter }: Props) => {
  const [selectedCreatedTime, setSelectedCreatedTime] = useState('Toàn thời gian');
  const [showTimeOptions, setShowTimeOptions] = useState(false);
  const [selectedPresetTime, setSelectedPresetTime] = useState<string>('Toàn thời gian');
  const [showCreatedFromDate, setShowCreatedFromDate] = useState(false);
  const [createdFromDate, setCreatedFromDate] = useState<Date | null>(null);
  const [showCreatedToDate, setShowCreatedToDate] = useState(false);
  const [createdToDate, setCreatedToDate] = useState<Date | null>(null);

  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch;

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

  const getDateRangeFromPreset = (preset: string): { from: Date; to: Date } | undefined => {
    const now = new Date();
    const startOfDay = new Date(now.setHours(0, 0, 0, 0));
    const endOfDay = new Date(now.setHours(23, 59, 59, 999));

    switch (preset) {
      case 'Hôm nay':
        return { from: startOfDay, to: endOfDay };
      case 'Hôm qua':
        const yesterday = new Date(startOfDay);
        yesterday.setDate(yesterday.getDate() - 1);
        return { from: yesterday, to: new Date(yesterday.setHours(23, 59, 59, 999)) };
      case 'Tuần này':
        const startOfWeek = new Date(startOfDay);
        startOfWeek.setDate(startOfDay.getDate() - startOfDay.getDay());
        return { from: startOfWeek, to: endOfDay };
      case 'Tuần trước':
        const startOfLastWeek = new Date(startOfDay);
        startOfLastWeek.setDate(startOfDay.getDate() - startOfDay.getDay() - 7);
        const endOfLastWeek = new Date(startOfLastWeek);
        endOfLastWeek.setDate(startOfLastWeek.getDate() + 6);
        return { from: startOfLastWeek, to: new Date(endOfLastWeek.setHours(23, 59, 59, 999)) };
      case '7 ngày qua':
        const sevenDaysAgo = new Date(startOfDay);
        sevenDaysAgo.setDate(startOfDay.getDate() - 7);
        return { from: sevenDaysAgo, to: endOfDay };
      case 'Tháng này':
        const startOfMonth = new Date(startOfDay.getFullYear(), startOfDay.getMonth(), 1);
        return { from: startOfMonth, to: endOfDay };
      case 'Tháng trước':
        const startOfLastMonth = new Date(startOfDay.getFullYear(), startOfDay.getMonth() - 1, 1);
        const endOfLastMonth = new Date(startOfDay.getFullYear(), startOfDay.getMonth(), 0);
        return { from: startOfLastMonth, to: new Date(endOfLastMonth.setHours(23, 59, 59, 999)) };
      case '30 ngày qua':
        const thirtyDaysAgo = new Date(startOfDay);
        thirtyDaysAgo.setDate(startOfDay.getDate() - 30);
        return { from: thirtyDaysAgo, to: endOfDay };
      case 'Quý này':
        const startOfQuarter = new Date(startOfDay.getFullYear(), Math.floor(startOfDay.getMonth() / 3) * 3, 1);
        return { from: startOfQuarter, to: endOfDay };
      case 'Quý Trước':
        const startOfLastQuarter = new Date(startOfDay.getFullYear(), Math.floor(startOfDay.getMonth() / 3) * 3 - 3, 1);
        const endOfLastQuarter = new Date(startOfDay.getFullYear(), Math.floor(startOfDay.getMonth() / 3) * 3, 0);
        return { from: startOfLastQuarter, to: new Date(endOfLastQuarter.setHours(23, 59, 59, 999)) };
      case 'Năm nay':
        const startOfYear = new Date(startOfDay.getFullYear(), 0, 1);
        return { from: startOfYear, to: endOfDay };
      case 'Năm trước':
        const startOfLastYear = new Date(startOfDay.getFullYear() - 1, 0, 1);
        const endOfLastYear = new Date(startOfDay.getFullYear() - 1, 11, 31);
        return { from: startOfLastYear, to: new Date(endOfLastYear.setHours(23, 59, 59, 999)) };
      default:
        return undefined;
    }
  };

  const handleFilter = async () => {
    if (!branchId) {
      console.error('Branch ID is not available');
      return;
    }

    try {
      const filters: {
        dateRange?: { from: Date; to: Date };
      } = {};

      if (selectedCreatedTime === 'Lựa chọn khác' && createdFromDate && createdToDate) {
        filters.dateRange = {
          from: createdFromDate,
          to: createdToDate,
        };
      } else if (selectedCreatedTime === 'Toàn thời gian') {
        const dateRange = getDateRangeFromPreset(selectedPresetTime);
        if (dateRange) {
          filters.dateRange = dateRange;
        }
      }

      const orders = await SupplierService.filterOrder(branchId, filters);
      onFilter(orders);
      onClose();
    } catch (error) {
      console.error('Error filtering orders:', error);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'android' ? 45 : 30}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 100 }} keyboardShouldPersistTaps="handled">
          <Block className="flex-1 justify-end bg-black/50 bg-opacity-50">
            <Block className="relative h-[80%] rounded-t-2xl bg-white p-4">
              <TouchableOpacity onPress={onClose} className="absolute right-4 top-4 z-10">
                <AntDesign name="closecircle" size={24} color="gray" />
              </TouchableOpacity>

              <Text className="mb-4 text-xl font-bold">Phiếu xuất huỷ</Text>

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
                        selectedCreatedTime === 'Lựa chọn khác' ? 'radio-button-on' : 'radio-button-off'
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

              <TouchableOpacity onPress={handleFilter} className="mt-2 rounded-xl bg-green-500 py-3">
                <Text type="bold14" className="text-center font-medium text-white">
                  Hoàn tất
                </Text>
              </TouchableOpacity>
            </Block>
          </Block>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default FilterModal;