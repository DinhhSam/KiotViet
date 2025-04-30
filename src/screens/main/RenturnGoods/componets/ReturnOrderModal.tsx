import React, { useState } from 'react';
import { TouchableOpacity, Modal, Platform, ScrollView, TextInput } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Block, Column, Table, Text } from '@components';
import DateTimePicker from '@react-native-community/datetimepicker';

interface ReturnOrderModalProps {
  visible: boolean;
  onClose: () => void;
}

const ReturnOrderModal: React.FC<ReturnOrderModalProps> = ({ visible, onClose }) => {
  // Danh sách tùy chọn cho dropdown bộ lọc
  const filterOptions = [
    'Theo mã hóa đơn',
    'Theo khách hàng học cĐT',
    'Theo mã hàng',
    'Theo tên hàng',
  ];

  // State cho dropdown bộ lọc
  const [selectedFilter, setSelectedFilter] = useState(filterOptions[0]);
  const [isFilterDropdownVisible, setIsFilterDropdownVisible] = useState(false);

  // State cho thời gian và date picker
  const [fromDate, setFromDate] = useState<Date | null>(new Date('2025-03-30')); // Giá trị mặc định
  const [toDate, setToDate] = useState<Date | null>(new Date('2025-03-30')); // Giá trị mặc định
  const [showFromDatePicker, setShowFromDatePicker] = useState(false); // Hiển thị date picker cho "Từ ngày"
  const [showToDatePicker, setShowToDatePicker] = useState(false); // Hiển thị date picker cho "Đến ngày"

  // Cột cho Table
  const tableColumns: Column[] = [
    { key: 'invoiceCode', title: 'Mã hóa đơn' },
    { key: 'time', title: 'Thời gian' },
    { key: 'employee', title: 'Nhân viên' },
    { key: 'customer', title: 'Khách hàng' },
    { key: 'total', title: 'Tổng cộng' },
  ];

  // Dữ liệu bảng (hiện tại để trống)
  const tableData: any[] = [];

  // Xử lý khi chọn ngày cho "Từ ngày"
  const onFromDateChange = (event: any, selectedDate?: Date) => {
    setShowFromDatePicker(false); // Đóng lịch ngay sau khi chọn
    if (selectedDate) {
      setFromDate(selectedDate);
    }
  };

  // Xử lý khi chọn ngày cho "Đến ngày"
  const onToDateChange = (event: any, selectedDate?: Date) => {
    setShowToDatePicker(false); // Đóng lịch ngay sau khi chọn
    if (selectedDate) {
      setToDate(selectedDate);
    }
  };

  return (
    <Modal visible={visible} transparent={true} animationType="fade" onRequestClose={onClose}>
      <Block className="flex-1 justify-center bg-black/50">
        <Block className="mx-4 rounded-lg bg-white p-4">
          {/* Tiêu đề và nút đóng */}
          <Block className="mb-4 flex-row justify-between">
            <Text type="bold20">Chọn hóa đơn trả hàng</Text>
            <TouchableOpacity onPress={onClose}>
              <AntDesign name="close" size={20} color="gray" />
            </TouchableOpacity>
          </Block>

          {/* Bộ lọc */}
          <Block className="mb-4">
            <Text type="bold18" className="mb-2">
              Tìm kiếm
            </Text>
            <TextInput
              placeholder="Theo mã hoá đơn"
              className="mt-3 rounded-lg border border-gray-300 p-3"
            />
            <TextInput
              placeholder="Theo khách hàng hoặc ĐT"
              className="mt-3 rounded-lg border border-gray-300 p-3"
            />
            <TextInput
              placeholder="Theo mã hàng"
              className="mt-3 rounded-lg border border-gray-300 p-3"
            />
            <TextInput
              placeholder="Theo tên hàng"
              className="mt-3 rounded-lg border border-gray-300 p-3"
            />
          </Block>

          {/* Thời gian */}
          <Block className="mb-4">
            <Text type="bold12" className="mb-2">
              Thời gian
            </Text>
            <Block className="space-y-2">
              {/* Từ ngày */}
              <TouchableOpacity
                onPress={() => setShowFromDatePicker(true)}
                className="mt-2 rounded-lg border border-gray-300 p-4">
                <Text type="bold14" className="text-sm text-gray-700">
                  {fromDate ? `Từ ngày: ${fromDate.toLocaleDateString('vi-VN')}` : 'Chọn từ ngày'}
                </Text>
              </TouchableOpacity>
              {showFromDatePicker && (
                <DateTimePicker
                  value={fromDate || new Date()}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'inline' : 'default'}
                  onChange={onFromDateChange}
                  maximumDate={toDate || undefined}
                />
              )}

              {/* Đến ngày */}
              <TouchableOpacity
                onPress={() => setShowToDatePicker(true)}
                className="mt-2 rounded-lg border border-gray-300 p-4">
                <Text type="bold14" className="text-sm text-gray-700">
                  {toDate ? `Đến ngày: ${toDate.toLocaleDateString('vi-VN')}` : 'Chọn đến ngày'}
                </Text>
              </TouchableOpacity>
              {showToDatePicker && (
                <DateTimePicker
                  value={toDate || new Date()}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'inline' : 'default'}
                  onChange={onToDateChange}
                  minimumDate={fromDate || undefined}
                />
              )}
            </Block>
          </Block>

          {/* Bảng dữ liệu sử dụng Table component */}
          <ScrollView horizontal={true}>
            <Block className="mb-4 w-full">
              <Table
                columns={tableColumns}
                data={tableData}
                headerRowClassName="bg-blue-500"
                headerCellClassName="text-white text-sm font-medium mr-4" // Thêm margin right cho header
                rowClassName="border-b border-gray-200 py-2"
                cellClassName="text-gray-700 text-sm mr-4" // Thêm margin right cho ô dữ liệu
                containerClassName="flex-1"
                itemsPerPage={10}
              />
              {tableData.length === 0 && (
                <Block className="items-center py-4">
                  <AntDesign name="inbox" size={40} color="gray" />
                  <Text type="bold12" className="mt-2 text-gray-500">
                    Không tìm thấy kết quả nào phù hợp
                  </Text>
                </Block>
              )}
            </Block>
          </ScrollView>

          {/* Nút "Trả nhanh" */}
          <TouchableOpacity className="w-full items-center justify-center self-end rounded-lg bg-blue-500 p-4">
            <Text type="bold12" className="text-sm font-medium text-white">
              Trả nhanh
            </Text>
          </TouchableOpacity>
        </Block>
      </Block>
    </Modal>
  );
};

export default ReturnOrderModal;
