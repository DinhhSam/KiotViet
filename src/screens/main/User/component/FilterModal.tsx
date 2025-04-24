import React, { useState, useEffect } from 'react';
import { Modal, TextInput, TouchableOpacity, Animated, ScrollView } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';

const FilterModal = ({ visible, onClose, onApply }) => {
  const [address, setAddress] = useState('');
  const [group, setGroup] = useState('');
  const [gender, setGender] = useState('');
  const [area, setArea] = useState('');
  const [totalSales, setTotalSales] = useState('');
  const [currentDebt, setCurrentDebt] = useState('');
  const [userCreator, setUserCreator] = useState('');
  const [slideAnim] = useState(new Animated.Value(-300));

  const [createdDateRange, setCreatedDateRange] = useState('');
  const [birthDateRange, setBirthDateRange] = useState('');
  const [transactionDateRange, setTransactionDateRange] = useState('');

  const [createdStartDate, setCreatedStartDate] = useState();
  const [createdEndDate, setCreatedEndDate] = useState();
  const [birthStartDate, setBirthStartDate] = useState();
  const [birthEndDate, setBirthEndDate] = useState();
  const [transStartDate, setTransStartDate] = useState();
  const [transEndDate, setTransEndDate] = useState();

  const [showPicker, setShowPicker] = useState({ type: null, field: null });

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: visible ? 0 : -300,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  const resetFilters = () => {
    setGroup('');
    setGender('');
    setArea('');
    setTotalSales('');
    setCurrentDebt('');
    setUserCreator('');
    setAddress('');
    setCreatedDateRange('');
    setBirthDateRange('');
    setTransactionDateRange('');
    setCreatedStartDate(undefined);
    setCreatedEndDate(undefined);
    setBirthStartDate(undefined);
    setBirthEndDate(undefined);
    setTransStartDate(undefined);
    setTransEndDate(undefined);
  };

  const handleApply = () => {
    onApply({
      group,
      gender,
      area,
      totalSales,
      currentDebt,
      userCreator,
      address,
      createdStartDate,
      createdEndDate,
      birthStartDate,
      birthEndDate,
      transStartDate,
      transEndDate,
    });
    onClose();
  };

  const showDatePicker = (type, field) => {
    setShowPicker({ type, field });
  };

  const handleDateChange = (event, selectedDate) => {
    if (selectedDate) {
      switch (showPicker.type) {
        case 'created':
          showPicker.field === 'start'
            ? setCreatedStartDate(selectedDate)
            : setCreatedEndDate(selectedDate);
          break;
        case 'birth':
          showPicker.field === 'start'
            ? setBirthStartDate(selectedDate)
            : setBirthEndDate(selectedDate);
          break;
        case 'trans':
          showPicker.field === 'start'
            ? setTransStartDate(selectedDate)
            : setTransEndDate(selectedDate);
          break;
      }
    }
    setShowPicker({ type: null, field: null });
  };

  const renderDateRange = (label, rangeValue, setRangeValue, startDate, setStartDate, endDate, setEndDate, type) => (
    <Block className="mb-6">
      <Text className="mb-2 text-lg font-semibold">{label}</Text>
      <Picker selectedValue={rangeValue} onValueChange={setRangeValue} style={{ marginBottom: 10 }}>
        <Picker.Item label="Toàn thời gian" value="" />
        <Picker.Item label="Lựa chọn khác" value="custom" />
      </Picker>
      {rangeValue === 'custom' && (
        <>
          <TouchableOpacity onPress={() => showDatePicker(type, 'start')} className="mb-3 p-2 bg-gray-200 rounded-md">
            <Text className="text-sm">{startDate ? startDate.toLocaleDateString() : 'Chọn ngày bắt đầu'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => showDatePicker(type, 'end')} className="p-2 bg-gray-200 rounded-md">
            <Text className="text-sm">{endDate ? endDate.toLocaleDateString() : 'Chọn ngày kết thúc'}</Text>
          </TouchableOpacity>
        </>
      )}
    </Block>
  );

  return (
    <Modal transparent visible={visible} onRequestClose={onClose}>
      <Block className="flex-1 justify-start bg-black/50">
        <Animated.View
          className="w-[320px] bg-white pt-4 pb-6 px-6 rounded-r-2xl shadow-2xl mt-20 relative"
          style={{ transform: [{ translateX: slideAnim }] }}
        >
          {/* Dấu X ở góc trên */}
          <TouchableOpacity
            onPress={onClose}
            className="absolute top-2 right-3 z-10"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text className="text-2xl text-gray-400">✖</Text>
          </TouchableOpacity>

          <Text className="text-2xl font-extrabold mb-6 text-center text-gray-800">Bộ lọc khách hàng</Text>

          <ScrollView contentContainerStyle={{ paddingBottom: 20 }} showsVerticalScrollIndicator={false}>
            <Block className="gap-5">

              {/* Nhóm khách hàng */}
              <Block className="mb-5">
                <Text className="mb-2 text-lg font-semibold">Nhóm khách hàng</Text>
                <Picker selectedValue={group} onValueChange={setGroup} style={{ marginBottom: 15 }}>
                  <Picker.Item label="Tất cả các nhóm" value="" />
                  <Picker.Item label="Cá nhân" value="Cá nhân" />
                  <Picker.Item label="Công ty" value="Công ty" />
                </Picker>
              </Block>

              {/* Các khoảng thời gian */}
              {renderDateRange("Ngày tạo", createdDateRange, setCreatedDateRange, createdStartDate, setCreatedStartDate, createdEndDate, setCreatedEndDate, 'created')}
              {renderDateRange("Sinh nhật", birthDateRange, setBirthDateRange, birthStartDate, setBirthStartDate, birthEndDate, setBirthEndDate, 'birth')}
              {renderDateRange("Ngày giao dịch cuối", transactionDateRange, setTransactionDateRange, transStartDate, setTransStartDate, transEndDate, setTransEndDate, 'trans')}

              {/* Tổng bán */}
              <Block className="mb-5">
                <Text className="mb-2 text-lg font-semibold">Tổng bán</Text>
                <TextInput value={totalSales} onChangeText={setTotalSales} placeholder="Nhập tổng bán" keyboardType="numeric" className="border-b-2 p-3 text-sm text-gray-700 rounded-md" />
              </Block>

              {/* Nợ hiện tại */}
              <Block className="mb-5">
                <Text className="mb-2 text-lg font-semibold">Nợ hiện tại</Text>
                <TextInput value={currentDebt} onChangeText={setCurrentDebt} placeholder="Nhập nợ hiện tại" keyboardType="numeric" className="border-b-2 p-3 text-sm text-gray-700 rounded-md" />
              </Block>

              {/* Giới tính */}
              <Block className="mb-5">
                <Text className="mb-2 text-lg font-semibold">Giới tính</Text>
                <Picker selectedValue={gender} onValueChange={setGender} style={{ marginBottom: 15 }}>
                  <Picker.Item label="Tất cả" value="" />
                  <Picker.Item label="Nam" value="Nam" />
                  <Picker.Item label="Nữ" value="Nữ" />
                </Picker>
              </Block>

              {/* Khu vực */}
              <Block className="mb-5">
                <Text className="mb-2 text-lg font-semibold">Khu vực giao hàng</Text>
                <TextInput value={area} onChangeText={setArea} placeholder="Nhập khu vực" className="border-b-2 p-3 text-sm text-gray-700 rounded-md" />
              </Block>

              {/* Địa chỉ */}
              <Block className="mb-5">
                <Text className="mb-2 text-lg font-semibold">Địa chỉ</Text>
                <TextInput value={address} onChangeText={setAddress} placeholder="Nhập địa chỉ" className="border-b-2 p-3 text-sm text-gray-700 rounded-md" />
              </Block>

              {/* Người tạo */}
              <Block className="mb-5">
                <Text className="mb-2 text-lg font-semibold">Người tạo</Text>
                <TextInput value={userCreator} onChangeText={setUserCreator} placeholder="Nhập người tạo" className="border-b-2 p-3 text-sm text-gray-700 rounded-md" />
              </Block>

              {/* Action Buttons */}
              <Block className="flex-row justify-between space-x-3 mt-5">
                <TouchableOpacity onPress={resetFilters} className="bg-gray-400 px-6 py-3 rounded-xl flex-1">
                  <Text className="text-black text-center text-base font-semibold">Huỷ bỏ</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleApply} className="bg-blue-600 px-6 py-3 rounded-xl flex-1">
                  <Text className="text-white text-center text-base font-semibold">Áp dụng</Text>
                </TouchableOpacity>
              </Block>
            </Block>
          </ScrollView>

          {showPicker.type && (
            <DateTimePicker
              value={new Date()}
              mode="date"
              display="default"
              onChange={handleDateChange}
            />
          )}
        </Animated.View>
      </Block>
    </Modal>
  );
};

export default FilterModal;
