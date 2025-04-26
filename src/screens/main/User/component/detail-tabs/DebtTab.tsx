import React, { useState } from 'react';
import { ScrollView, FlatList, View, TouchableOpacity } from 'react-native';
import { Text } from '@components/base/Text';
import { Feather } from '@expo/vector-icons';

const mockDebtHistory = [
  {
    id: 'TTHD205451',
    time: '24/06/2024 06:36',
    type: 'Thanh toán',
    value: -360000,
    balance: -700000,
  },
  {
    id: 'HD205451',
    time: '24/06/2024 06:36',
    type: 'Bán hàng',
    value: 360000,
    balance: -340000,
  },
  {
    id: 'TTHD205039',
    time: '21/06/2024 13:59',
    type: 'Thanh toán',
    value: -2200000,
    balance: -700000,
  },
  {
    id: 'HD205039',
    time: '21/06/2024 13:59',
    type: 'Bán hàng',
    value: 2200000,
    balance: 1500000,
  },
  {
    id: 'TTHD200011',
    time: '01/06/2024 09:19',
    type: 'Thanh toán',
    value: -375000,
    balance: -700000,
  },
  {
    id: 'HD200011',
    time: '01/06/2024 09:19',
    type: 'Bán hàng',
    value: 375000,
    balance: -325000,
  },
  {
    id: 'TTHD195661',
    time: '14/05/2024 10:51',
    type: 'Thanh toán',
    value: -455000,
    balance: -700000,
  },
];

const DebtTab = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const totalPages = Math.ceil(mockDebtHistory.length / itemsPerPage);
  const currentItems = mockDebtHistory.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const renderItem = ({ item, index }: { item: any; index: number }) => (
    <View
      className={`flex-row py-2 px-2 ${
        index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
      }`}
    >
      <Text className="w-[160px] text-xs text-blue-600" type={'regular12'}>{item.id}</Text>
      <Text className="w-[140px] text-xs text-gray-800" type={'regular12'}>{item.time}</Text>
      <Text className="w-[120px] text-xs text-gray-800" type={'regular12'}>{item.type}</Text>
      <Text className="w-[120px] text-xs text-gray-800 text-right" type={'regular12'}>
        {item.value.toLocaleString()}₫
      </Text>
      <Text className="w-[120px] text-xs text-gray-800 text-right" type={'regular12'}>
        {item.balance.toLocaleString()}₫
      </Text>
    </View>
  );

  return (
    <View className="gap-4">
      {/* Bọc cả bảng trong scroll ngang */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="min-w-[680px]">
          {/* Header */}
          <View className="flex-row bg-blue-50 border border-gray-300 px-2 py-2">
            <Text className="w-[160px] text-[13px] font-semibold text-gray-800" type={'regular12'}>Mã phiếu</Text>
            <Text className="w-[140px] text-[13px] font-semibold text-gray-800" type={'regular12'}>Thời gian</Text>
            <Text className="w-[120px] text-[13px] font-semibold text-gray-800" type={'regular12'}>Loại</Text>
            <Text className="w-[120px] text-[13px] font-semibold text-gray-800 text-right" type={'regular12'}>Giá trị</Text>
            <Text className="w-[120px] text-[13px] font-semibold text-gray-800 text-right" type={'regular12'}>Dư nợ KH</Text>
          </View>

          {/* Danh sách */}
          <FlatList
            data={currentItems}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            scrollEnabled={false}
          />
        </View>
      </ScrollView>

      {/* Phân trang */}
      <View className="flex-row justify-center mt-2">
        {Array.from({ length: totalPages }).map((_, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => setCurrentPage(i + 1)}
            className={`px-3 py-1 mx-1 rounded ${
              currentPage === i + 1 ? 'bg-green-600' : 'bg-gray-300'
            }`}
          >
            <Text className="text-white text-sm" type={'regular12'}>{i + 1}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Nút chức năng */}
      <View className="flex-row justify-end gap-2 mt-3 flex-wrap">
        <TouchableOpacity className="bg-green-600 px-4 py-2 rounded flex-row items-center">
          <Feather name="edit" size={16} color="white" />
          <Text className="ml-2 text-white font-semibold text-sm" type={'regular12'}>Điều chỉnh</Text>
        </TouchableOpacity>

        <TouchableOpacity className="bg-green-700 px-4 py-2 rounded flex-row items-center">
          <Feather name="dollar-sign" size={16} color="white" />
          <Text className="ml-2 text-white font-semibold text-sm" type={'regular12'}>Thanh toán</Text>
        </TouchableOpacity>

        <TouchableOpacity className="bg-gray-700 px-4 py-2 rounded flex-row items-center">
          <Feather name="file-text" size={16} color="white" />
          <Text className="ml-2 text-white font-semibold text-sm" type={'regular12'}>Xuất file công nợ</Text>
        </TouchableOpacity>

        <TouchableOpacity className="bg-gray-700 px-4 py-2 rounded flex-row items-center">
          <Feather name="download" size={16} color="white" />
          <Text className="ml-2 text-white font-semibold text-sm" type={'regular12'}>Xuất file</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default DebtTab;
