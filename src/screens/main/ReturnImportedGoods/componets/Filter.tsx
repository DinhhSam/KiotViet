import React, { useState } from 'react';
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

type Props = {
  visible: boolean;
  onClose: () => void;
};

const FilterModal = ({ visible, onClose }: Props) => {
  const [selectedOption, setSelectedOption] = useState<'this_month' | 'custom'>('this_month');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [customDate, setCustomDate] = useState(new Date());
  const [selectedCreatedTime, setSelectedCreatedTime] = useState('Toàn thời gian');
  const [showTimeOptions, setShowTimeOptions] = useState(false);
  const [selectedPresetTime, setSelectedPresetTime] = useState<string>('Toàn thời gian');
  const [showCreatedFromDate, setShowCreatedFromDate] = useState(false);
  const [createdFromDate, setCreatedFromDate] = useState<Date | null>(null);
  const [showCreatedToDate, setShowCreatedToDate] = useState(false);
  const [createdToDate, setCreatedToDate] = useState<Date | null>(null);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);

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
                />
              </Block>

              {/* Nút hoàn tất */}
              <TouchableOpacity onPress={onClose} className="mt-2 rounded-xl bg-green-500 py-3">
                <Text type="bold14" className="text-center font-medium text-white">
                  Hoàn tất
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </Block>
        </KeyboardAvoidingView>
      </Block>
    </Modal>
  );
};

export default FilterModal;
