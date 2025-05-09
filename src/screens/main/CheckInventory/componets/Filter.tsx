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
} from 'firebase/types/inventory-transactions.ts';

type StockCheckTransaction = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  stockBefore: number;
  stockAfter: number;
  discrepancy: number;
  reason: string;
  totalActual: number;
  branchId: string;
  increaseDiscrepancy: number;
  decreaseDiscrepancy: number;
};

type Props = {
  visible: boolean;
  onClose: (filters?: {
    branchId: string;
    type: InventoryTransactionType;
    filters: StockCheckTransaction[];
  }) => void;
  branchId: string;
  transactionType: InventoryTransactionType;
  inventories: StockCheckTransaction[];
};

const FilterModal = ({ visible, onClose, branchId, transactionType, inventories }: Props) => {
  const [originalInventories] = useState<StockCheckTransaction[]>(inventories);
  const [selectedCreatedTime, setSelectedCreatedTime] = useState('Toàn thời gian');
  const [showTimeOptions, setShowTimeOptions] = useState(false);
  const [selectedPresetTime, setSelectedPresetTime] = useState<string>('Toàn thời gian');
  const [showCreatedFromDate, setShowCreatedFromDate] = useState(false);
  const [createdFromDate, setCreatedFromDate] = useState<Date | null>(null);
  const [showCreatedToDate, setShowCreatedToDate] = useState(false);
  const [createdToDate, setCreatedToDate] = useState<Date | null>(null);
  const [reasonFilter, setReasonFilter] = useState<string>('');
  const [totalActualFrom, setTotalActualFrom] = useState<string>('');
  const [totalActualTo, setTotalActualTo] = useState<string>('');
  const [discrepancyFrom, setDiscrepancyFrom] = useState<string>('');
  const [discrepancyTo, setDiscrepancyTo] = useState<string>('');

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

  const getDateRange = (preset: string) => {
    const now = new Date();
    switch (preset) {
      case 'Hôm nay':
        return {
          startDate: new Date(now.setHours(0, 0, 0, 0)),
          endDate: new Date(now.setHours(23, 59, 59, 999)),
        };
      case 'Hôm qua':
        const yesterday = new Date(now);
        yesterday.setDate(now.getDate() - 1);
        return {
          startDate: new Date(yesterday.setHours(0, 0, 0, 0)),
          endDate: new Date(yesterday.setHours(23, 59, 59, 999)),
        };
      case 'Tuần này':
        const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
        return {
          startDate: new Date(startOfWeek.setHours(0, 0, 0, 0)),
          endDate: new Date(now.setHours(23, 59, 59, 999)),
        };
      case 'Tuần trước':
        const lastWeek = new Date(now.setDate(now.getDate() - now.getDay() - 7));
        const endOfLastWeek = new Date(now.setDate(now.getDate() - now.getDay() - 1));
        return {
          startDate: new Date(lastWeek.setHours(0, 0, 0, 0)),
          endDate: new Date(endOfLastWeek.setHours(23, 59, 59, 999)),
        };
      case '7 ngày qua':
        const sevenDaysAgo = new Date(now);
        sevenDaysAgo.setDate(now.getDate() - 7);
        return {
          startDate: new Date(sevenDaysAgo.setHours(0, 0, 0, 0)),
          endDate: new Date(now.setHours(23, 59, 59, 999)),
        };
      case 'Tháng này':
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        return {
          startDate: new Date(startOfMonth.setHours(0, 0, 0, 0)),
          endDate: new Date(now.setHours(23, 59, 59, 999)),
        };
      case 'Tháng trước':
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        return {
          startDate: new Date(lastMonth.setHours(0, 0, 0, 0)),
          endDate: new Date(endOfLastMonth.setHours(23, 59, 59, 999)),
        };
      case '30 ngày qua':
        const thirtyDaysAgo = new Date(now);
        thirtyDaysAgo.setDate(now.getDate() - 30);
        return {
          startDate: new Date(thirtyDaysAgo.setHours(0, 0, 0, 0)),
          endDate: new Date(now.setHours(23, 59, 59, 999)),
        };
      case 'Quý này':
        const currentQuarter = Math.floor(now.getMonth() / 3);
        const startOfQuarter = new Date(now.getFullYear(), currentQuarter * 3, 1);
        return {
          startDate: new Date(startOfQuarter.setHours(0, 0, 0, 0)),
          endDate: new Date(now.setHours(23, 59, 59, 999)),
        };
      case 'Quý Trước':
        const lastQuarter = Math.floor(now.getMonth() / 3) - 1;
        const startOfLastQuarter = new Date(now.getFullYear(), lastQuarter * 3, 1);
        const endOfLastQuarter = new Date(now.getFullYear(), lastQuarter * 3 + 3, 0);
        return {
          startDate: new Date(startOfLastQuarter.setHours(0, 0, 0, 0)),
          endDate: new Date(endOfLastQuarter.setHours(23, 59, 59, 999)),
        };
      case 'Năm nay':
        return {
          startDate: new Date(now.getFullYear(), 0, 1),
          endDate: new Date(now.setHours(23, 59, 59, 999)),
        };
      case 'Năm trước':
        const lastYear = new Date(now.getFullYear() - 1, 0, 1);
        const endOfLastYear = new Date(now.getFullYear() - 1, 11, 31);
        return {
          startDate: new Date(lastYear.setHours(0, 0, 0, 0)),
          endDate: new Date(endOfLastYear.setHours(23, 59, 59, 999)),
        };
      default:
        return { startDate: null, endDate: null };
    }
  };

  const handleApplyFilter = () => {
    let filteredData: StockCheckTransaction[] = [...inventories];

    // Lọc theo thời gian
    if (selectedCreatedTime === 'Toàn thời gian' && selectedPresetTime !== 'Toàn thời gian') {
      const { startDate, endDate } = getDateRange(selectedPresetTime);
      if (startDate && endDate) {
        filteredData = filteredData.filter((transaction) => {
          const transactionDate = transaction.createdAt || new Date();
          return transactionDate >= startDate && transactionDate <= endDate;
        });
      }
    } else if (selectedCreatedTime === 'Lựa chọn khác' && createdFromDate && createdToDate) {
      filteredData = filteredData.filter((transaction) => {
        const transactionDate = transaction.createdAt || new Date();
        return transactionDate >= createdFromDate && transactionDate <= createdToDate;
      });
    }

    // Lọc theo lý do
    if (reasonFilter.trim()) {
      filteredData = filteredData.filter((transaction) =>
        transaction.reason.toLowerCase().includes(reasonFilter.toLowerCase())
      );
    }

    // Lọc theo tổng giá trị thực tế
    const totalActualFromNum = totalActualFrom ? parseFloat(totalActualFrom) : null;
    const totalActualToNum = totalActualTo ? parseFloat(totalActualTo) : null;
    if (totalActualFromNum !== null || totalActualToNum !== null) {
      filteredData = filteredData.filter((transaction) => {
        const value = transaction.totalActual || 0;
        const fromCondition = totalActualFromNum !== null ? value >= totalActualFromNum : true;
        const toCondition = totalActualToNum !== null ? value <= totalActualToNum : true;
        return fromCondition && toCondition;
      });
    }

    // Lọc theo chênh lệch
    const discrepancyFromNum = discrepancyFrom ? parseFloat(discrepancyFrom) : null;
    const discrepancyToNum = discrepancyTo ? parseFloat(discrepancyTo) : null;
    if (discrepancyFromNum !== null || discrepancyToNum !== null) {
      filteredData = filteredData.filter((transaction) => {
        const value = transaction.discrepancy || 0;
        const fromCondition = discrepancyFromNum !== null ? value >= discrepancyFromNum : true;
        const toCondition = discrepancyToNum !== null ? value <= discrepancyToNum : true;
        return fromCondition && toCondition;
      });
    }

    // Kiểm tra và áp dụng bộ lọc
    if (filteredData.length === 0) {
      Alert.alert('Không tìm thấy kết quả', 'Không có giao dịch nào khớp với bộ lọc bạn đã chọn.', [
        {
          text: 'OK',
          onPress: () => onClose({ branchId, type: transactionType, filters: originalInventories }),
        },
      ]);
    } else {
      onClose({ branchId, type: transactionType, filters: filteredData });
    }
  };

  const handleResetFilters = () => {
    setSelectedCreatedTime('Toàn thời gian');
    setSelectedPresetTime('Toàn thời gian');
    setCreatedFromDate(null);
    setCreatedToDate(null);
    setReasonFilter('');
    setTotalActualFrom('');
    setTotalActualTo('');
    setDiscrepancyFrom('');
    setDiscrepancyTo('');
    onClose({ branchId, type: transactionType, filters: originalInventories });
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
            {/* Thời gian tạo */}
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

            {/* Lọc theo lý do */}
            <Block className="mb-6">
              <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                Lý do
              </Text>
              <TextInput
                value={reasonFilter}
                onChangeText={setReasonFilter}
                placeholder="Nhập lý do (ví dụ: Lý do 2)"
                placeholderTextColor="#9ca3af"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700"
              />
            </Block>

            {/* Lọc theo tổng giá trị thực tế */}
            <Block className="mb-6">
              <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                Tổng giá trị thực tế
              </Text>
              <Block className="flex-row space-x-2">
                <TextInput
                  value={totalActualFrom}
                  onChangeText={setTotalActualFrom}
                  placeholder="Từ"
                  placeholderTextColor="#9ca3af"
                  keyboardType="numeric"
                  className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700"
                />
                <TextInput
                  value={totalActualTo}
                  onChangeText={setTotalActualTo}
                  placeholder="Đến"
                  placeholderTextColor="#9ca3af"
                  keyboardType="numeric"
                  className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700"
                />
              </Block>
            </Block>

            {/* Lọc theo chênh lệch */}
            <Block className="mb-6">
              <Text type="bold18" className="mb-2 text-sm font-semibold text-gray-600">
                Chênh lệch
              </Text>
              <Block className="flex-row space-x-2">
                <TextInput
                  value={discrepancyFrom}
                  onChangeText={setDiscrepancyFrom}
                  placeholder="Từ"
                  placeholderTextColor="#9ca3af"
                  keyboardType="numeric"
                  className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700"
                />
                <TextInput
                  value={discrepancyTo}
                  onChangeText={setDiscrepancyTo}
                  placeholder="Đến"
                  placeholderTextColor="#9ca3af"
                  keyboardType="numeric"
                  className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700"
                />
              </Block>
            </Block>
          </ScrollView>

          {/* Nút điều khiển */}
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
