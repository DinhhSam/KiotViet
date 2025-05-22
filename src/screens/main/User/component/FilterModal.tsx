import React, { useEffect, useState } from 'react';
import {
  Modal,
  TextInput,
  TouchableOpacity,
  Animated,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import CustomerService from '../../../../firebase/service/customerService';
import { Sexual, CustomerGroup } from '../../../../firebase/types/customer';
import { CustomerFilter } from '../../../../firebase/types/customer';
import { useAppSelector } from '@hooks';
type FilterModalProps = {
  visible: boolean;
  onClose: () => void;
  onApply: (filters: CustomerFilter) => void;
  setProducts: (data: any[]) => void;
  originalProducts: any[];
};

const FilterModal = ({
  visible,
  onClose,
  onApply,
  setProducts,
  originalProducts,
}: FilterModalProps) => {
  const [address, setAddress] = useState('');
  const [group, setGroup] = useState('');
  const [gender, setGender] = useState('');
  const [totalSales, setTotalSales] = useState('');
  const [currentDebt, setCurrentDebt] = useState('');
  const [createdBy, setCreatedBy] = useState('');
  const [updatedBy, setUpdatedBy] = useState('');
  const [slideAnim] = useState(new Animated.Value(-300));

  const [createdDateRange, setCreatedDateRange] = useState('');
  const [createdStartDate, setCreatedStartDate] = useState(new Date());
  const [createdEndDate, setCreatedEndDate] = useState(new Date());
  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch;

  const [showPicker, setShowPicker] = useState<{ type: string | null; field: string | null }>({
    type: null,
    field: null,
  });

  const [customerGroups, setCustomerGroups] = useState<CustomerGroup[]>([]);

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: visible ? 0 : -300,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        if (!branchId) {
          console.warn('Không tìm thấy branchId');
          return;
        }

        const groups = await CustomerService.getAllCustomerGroups(branchId);
        if (Array.isArray(groups)) {
          setCustomerGroups(groups);
        } else {
          console.error('Lỗi khi lấy nhóm khách hàng:', groups);
        }
      } catch (err) {
        console.error('Lỗi khi tải nhóm khách hàng:', err);
      }
    };

    fetchGroups();
  }, []);

  const resetFilters = () => {
    setGroup('');
    setGender('');
    setAddress('');
    setTotalSales('');
    setCurrentDebt('');
    setCreatedBy('');
    setUpdatedBy('');
    setCreatedDateRange('');
    setCreatedStartDate(new Date());
    setCreatedEndDate(new Date());
  };

  const handleApply = async () => {
    const parsedTotalSales = totalSales ? parseFloat(totalSales) : undefined;
    const parsedCurrentDebt = currentDebt ? parseFloat(currentDebt) : undefined;

    if (totalSales && isNaN(parsedTotalSales ?? NaN)) {
      Alert.alert('Lỗi', 'Tổng bán phải là một số hợp lệ');
      return;
    }

    if (currentDebt && isNaN(parsedCurrentDebt ?? NaN)) {
      Alert.alert('Lỗi', 'Nợ hiện tại phải là một số hợp lệ');
      return;
    }

    if (createdDateRange === 'custom' && createdStartDate > createdEndDate) {
      Alert.alert('Lỗi', 'Ngày bắt đầu không thể sau ngày kết thúc');
      return;
    }

    let selectedGroupId: string | undefined = undefined;
    if (group) {
      const selectedGroup = customerGroups.find((g) => g.name === group);
      if (!selectedGroup) {
        Alert.alert('Lỗi', 'Nhóm khách không hợp lệ');
        return;
      }
      selectedGroupId = selectedGroup.id;
    }

    const filters: any = {
      customerGroup: selectedGroupId ? { id: selectedGroupId } : undefined,
      gender: gender ? gender.toUpperCase() : undefined,
      createdBy: createdBy || undefined,
      updatedBy: updatedBy || undefined,
    };

    if (parsedTotalSales !== undefined && !isNaN(parsedTotalSales)) {
      filters.totalPurchasesFrom = parsedTotalSales;
      filters.totalPurchasesTo = parsedTotalSales;
    }

    if (parsedCurrentDebt !== undefined && !isNaN(parsedCurrentDebt)) {
      filters.currentDebtFrom = parsedCurrentDebt;
      filters.currentDebtTo = parsedCurrentDebt;
    }

    // Bỏ undefined
    Object.keys(filters).forEach((key) => {
      if (filters[key] === undefined) {
        delete filters[key];
      }
    });

    // Log filters
    console.log('📤 Filters gửi đi:', filters);

    try {
      // Lấy branchId từ user hiện tại
      const branchId = user?.branch;

      if (!branchId) {
        Alert.alert('Lỗi', 'Không tìm thấy thông tin chi nhánh');
        return;
      }

      const result = await CustomerService.filterCustomers(branchId, filters, 1, 30);

      if (result.data.length === 0) {
        Alert.alert('Không có dữ liệu phù hợp', 'Không tìm thấy khách hàng với bộ lọc này.', [
          { text: 'OK', onPress: () => setProducts(originalProducts) },
        ]);
      } else {
        setProducts(result.data);
      }

      // ✅ Gọi onApply để báo cha biết filters đang dùng
      onApply(filters);
      onClose();
    } catch (err) {
      console.error('Lỗi khi lọc khách:', err);
      Alert.alert('Có lỗi xảy ra', 'Vui lòng thử lại sau.');
    }
  };

  const showDatePicker = (type: string, field: string) => {
    setShowPicker({ type, field });
  };

  const handleDateChange = (_event: any, selectedDate: Date | undefined) => {
    if (selectedDate) {
      if (showPicker.type === 'created') {
        if (showPicker.field === 'start') {
          setCreatedStartDate(selectedDate);
        } else {
          setCreatedEndDate(selectedDate);
        }
      }
    }
    setShowPicker({ type: null, field: null });
  };

  const renderDateRange = (
    label: string,
    rangeValue: string,
    setRangeValue: React.Dispatch<React.SetStateAction<string>>,
    startDate: Date,
    setStartDate: React.Dispatch<React.SetStateAction<Date>>,
    endDate: Date,
    setEndDate: React.Dispatch<React.SetStateAction<Date>>,
    type: string
  ) => (
    <Block className="mb-6">
      <Text className="mb-2 text-lg font-semibold">{label}</Text>
      <Picker selectedValue={rangeValue} onValueChange={setRangeValue}>
        <Picker.Item label="Toàn thời gian" value="" />
        <Picker.Item label="Tùy chỉnh" value="custom" />
      </Picker>
      {rangeValue === 'custom' && (
        <>
          <TouchableOpacity
            onPress={() => showDatePicker(type, 'start')}
            className="mb-3 rounded-md bg-gray-200 p-2">
            <Text>{startDate.toLocaleDateString()}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => showDatePicker(type, 'end')}
            className="rounded-md bg-gray-200 p-2">
            <Text>{endDate.toLocaleDateString()}</Text>
          </TouchableOpacity>
        </>
      )}
    </Block>
  );

  return (
    <Modal transparent visible={visible} onRequestClose={onClose}>
      <Block className="flex-1 justify-center bg-black/50">
        <Animated.View
          className="mx-auto  w-[90%] overflow-hidden rounded-3xl bg-white shadow-2xl"
          style={{ transform: [{ translateX: slideAnim }] }}>
          <Block className="p-5">
            {/* Header */}
            <Block className="mb-4 flex-row items-center justify-between">
              <Text className="text-xl font-bold text-gray-800">🎯 Bộ lọc khách hàng</Text>
              <TouchableOpacity onPress={onClose}>
                <Text className="text-2xl text-gray-400">✖</Text>
              </TouchableOpacity>
            </Block>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Block className="gap-5">
                {/* Nhóm khách hàng */}
                <Block>
                  <Text className="mb-2 font-medium text-gray-700">Nhóm khách hàng</Text>
                  <Block className="overflow-hidden rounded-lg border border-gray-300 bg-white">
                    <Picker selectedValue={group} onValueChange={setGroup}>
                      <Picker.Item label="Tất cả các nhóm" value="" />
                      {customerGroups.map((g) => (
                        <Picker.Item key={g.id} label={g.name} value={g.name} />
                      ))}
                    </Picker>
                  </Block>
                </Block>

                {/* Ngày tạo */}
                {renderDateRange(
                  '📅 Ngày tạo',
                  createdDateRange,
                  setCreatedDateRange,
                  createdStartDate,
                  setCreatedStartDate,
                  createdEndDate,
                  setCreatedEndDate,
                  'created'
                )}

                {/* Tổng bán & Nợ */}
                <Block className="flex-row gap-4">
                  <Block className="flex-1">
                    <Text className="mb-2 font-medium text-gray-700">Tổng bán</Text>
                    <TextInput
                      value={totalSales}
                      onChangeText={setTotalSales}
                      placeholder="Nhập tổng bán"
                      keyboardType="numeric"
                      className="rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-gray-700"
                    />
                  </Block>
                  <Block className="flex-1">
                    <Text className="mb-2 font-medium text-gray-700">Nợ hiện tại</Text>
                    <TextInput
                      value={currentDebt}
                      onChangeText={setCurrentDebt}
                      placeholder="Nhập nợ hiện tại"
                      keyboardType="numeric"
                      className="rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-gray-700"
                    />
                  </Block>
                </Block>

                {/* Giới tính */}
                <Block>
                  <Text className="mb-2 font-medium text-gray-700">Giới tính</Text>
                  <Block className="overflow-hidden rounded-lg border border-gray-300 bg-white">
                    <Picker selectedValue={gender} onValueChange={setGender}>
                      <Picker.Item label="Tất cả" value="" />
                      <Picker.Item label="Nam" value={Sexual.MALE} />
                      <Picker.Item label="Nữ" value={Sexual.FEMALE} />
                    </Picker>
                  </Block>
                </Block>

                {/* Người tạo / cập nhật */}
                <Block>
                  <Text className="mb-2 font-medium text-gray-700">Người tạo</Text>
                  <TextInput
                    value={createdBy}
                    onChangeText={setCreatedBy}
                    placeholder="Tên người tạo"
                    className="rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-gray-700"
                  />
                </Block>
                <Block>
                  <Text className="mb-2 font-medium text-gray-700">Người cập nhật</Text>
                  <TextInput
                    value={updatedBy}
                    onChangeText={setUpdatedBy}
                    placeholder="Tên người cập nhật"
                    className="rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-gray-700"
                  />
                </Block>

                {/* Nút hành động */}
                <Block className="mt-6 flex-row gap-3">
                  <TouchableOpacity
                    onPress={resetFilters}
                    className="flex-1 rounded-full border border-gray-300 bg-gray-100 py-3">
                    <Text className="text-center font-semibold text-gray-600">Đặt lại</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleApply}
                    className="flex-1 rounded-full bg-blue-600 py-3">
                    <Text className="text-center font-semibold text-white">Áp dụng</Text>
                  </TouchableOpacity>
                </Block>
              </Block>
            </ScrollView>
          </Block>
        </Animated.View>
        {showPicker.type && (
          <DateTimePicker
            value={showPicker.field === 'start' ? createdStartDate : createdEndDate}
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            onChange={handleDateChange}
          />
        )}
      </Block>
    </Modal>
  );
};

export default FilterModal;
