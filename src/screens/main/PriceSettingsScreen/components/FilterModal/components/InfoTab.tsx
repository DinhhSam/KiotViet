import React from 'react';
import { TouchableOpacity } from 'react-native';
import { Block, Text, TextField } from '@components';
import { AntDesign, Ionicons } from '@expo/vector-icons';
import { colors } from '@themes';

interface InfoTabProps {
  priceListName: string;
  setPriceListName: (value: string) => void;
  status: 'apply' | 'not_apply';
  setStatus: (value: 'apply' | 'not_apply') => void;
  effectiveStartDate: Date | null;
  effectiveEndDate: Date | null;
  openDateTimePicker: (target: 'effectiveStartDate' | 'effectiveEndDate', mode: 'date' | 'time') => void;
}

const formatDateDisplay = (date: Date | null): string => {
  if (!date) return 'Chưa chọn ngày';
  return date.toLocaleDateString('vi-VN');
};

const formatTimeDisplay = (date: Date | null): string => {
  if (!date) return 'Chưa chọn giờ';
  return date.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
};

const InfoTab = ({
  priceListName,
  setPriceListName,
  status,
  setStatus,
  effectiveStartDate,
  effectiveEndDate,
  openDateTimePicker,
}: InfoTabProps) => {
  return (
    <Block className="px-4 pb-4">
      <Block className="mb-4">
        <TextField
          label="Tên bảng giá"
          value={priceListName}
          onChangeText={setPriceListName}
          placeholder="Nhập tên bảng giá"
          containerClassName="bg-white"
        />
      </Block>
      <Block className="mb-4">
        <Text type="bold14" className="text-gray-700 mb-1">
          Hiệu lực từ
        </Text>
        <Block className="border border-gray-300 rounded-lg bg-white p-3 mb-3">
          <TouchableOpacity
            onPress={() => openDateTimePicker('effectiveStartDate', 'date')}
            className="flex-row items-center justify-between py-2 border-b border-gray-100"
          >
            <Block className="flex-row items-center">
              <AntDesign name="calendar" size={20} color={colors.gray[600]} />
              <Text type="regular14" className="text-gray-700 ml-2">
                {formatDateDisplay(effectiveStartDate)}
              </Text>
            </Block>
            <AntDesign name="right" size={16} color={colors.gray[400]} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => openDateTimePicker('effectiveStartDate', 'time')}
            className="flex-row items-center justify-between py-2"
          >
            <Block className="flex-row items-center">
              <Ionicons name="time-outline" size={20} color={colors.gray[600]} />
              <Text type="regular14" className="text-gray-700 ml-2">
                {formatTimeDisplay(effectiveStartDate)}
              </Text>
            </Block>
            <AntDesign name="right" size={16} color={colors.gray[400]} />
          </TouchableOpacity>
        </Block>
        <Text type="bold14" className="text-gray-700 mb-1">
          Hiệu lực đến
        </Text>
        <Block className="border border-gray-300 rounded-lg bg-white p-3">
          <TouchableOpacity
            onPress={() => openDateTimePicker('effectiveEndDate', 'date')}
            className="flex-row items-center justify-between py-2 border-b border-gray-100"
          >
            <Block className="flex-row items-center">
              <AntDesign name="calendar" size={20} color={colors.gray[600]} />
              <Text type="regular14" className="text-gray-700 ml-2">
                {formatDateDisplay(effectiveEndDate)}
              </Text>
            </Block>
            <AntDesign name="right" size={16} color={colors.gray[400]} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => openDateTimePicker('effectiveEndDate', 'time')}
            className="flex-row items-center justify-between py-2"
          >
            <Block className="flex-row items-center">
              <Ionicons name="time-outline" size={20} color={colors.gray[600]} />
              <Text type="regular14" className="text-gray-700 ml-2">
                {formatTimeDisplay(effectiveEndDate)}
              </Text>
            </Block>
            <AntDesign name="right" size={16} color={colors.gray[400]} />
          </TouchableOpacity>
        </Block>
      </Block>
      <Block>
        <Text type="medium14" className="text-gray-700 mb-2">
          Trạng thái
        </Text>
        <Block className="flex-row gap-x-6">
          <TouchableOpacity
            className="flex-row items-center"
            onPress={() => setStatus('apply')}
          >
            <Ionicons
              name={status === 'apply' ? 'radio-button-on' : 'radio-button-off'}
              size={22}
              color={status === 'apply' ? colors.green[500] : colors.gray[400]}
            />
            <Text type="regular14" className="ml-2 text-gray-800">
              Áp dụng
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-row items-center"
            onPress={() => setStatus('not_apply')}
          >
            <Ionicons
              name={status === 'not_apply' ? 'radio-button-on' : 'radio-button-off'}
              size={22}
              color={status === 'not_apply' ? colors.green[500] : colors.gray[400]}
            />
            <Text type="regular14" className="ml-2 text-gray-800">
              Chưa áp dụng
            </Text>
          </TouchableOpacity>
        </Block>
      </Block>
    </Block>
  );
};

export default InfoTab;