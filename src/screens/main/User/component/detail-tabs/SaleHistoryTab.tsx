import React, { useState } from 'react';
import { FlatList, ScrollView, TouchableOpacity } from 'react-native';
import { Block, Text } from '@components';  
import { Feather } from '@expo/vector-icons';

const mockSaleHistory = [
  { id: 'HD001', time: '2024-03-15 10:30', seller: 'Nguyễn Văn A', total: 2000000, status: 'Hoàn tất' },
  { id: 'HD002', time: '2024-03-16 09:00', seller: 'Trần Thị B', total: 1500000, status: 'Hoàn tất' },
  { id: 'HD003', time: '2024-03-17 15:45', seller: 'Nguyễn Văn C', total: -800000, status: 'Trả hàng' },
  { id: 'HD004', time: '2024-03-18 18:00', seller: 'Phạm Thị D', total: 2500000, status: 'Hoàn tất' },
  { id: 'HD005', time: '2024-03-20 14:15', seller: 'Lê Văn E', total: -300000, status: 'Trả hàng' },
  { id: 'HD006', time: '2024-03-22 11:10', seller: 'Trịnh Văn F', total: 3200000, status: 'Hoàn tất' },
  { id: 'HD007', time: '2024-03-23 12:10', seller: 'Nguyễn Hữu G', total: 1000000, status: 'Hoàn tất' },
];

const SaleHistoryTab = () => {
  const [page, setPage] = useState(1);
  const itemsPerPage = 5;
  const totalPages = Math.ceil(mockSaleHistory.length / itemsPerPage);
  const currentItems = mockSaleHistory.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  return (
    <Block className="gap-4">
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <Block className="min-w-[800px] border border-gray-300 rounded-md">
          {/* Header */}
          <Block className="flex-row bg-blue-50 border-b border-gray-300 py-2 px-3">
            <Text className="w-[160px] font-semibold text-[13px] text-gray-700" type={'regular12'}>Mã hóa đơn</Text>
            <Text className="w-[160px] font-semibold text-[13px] text-gray-700" type={'regular12'}>Thời gian</Text>
            <Text className="w-[160px] font-semibold text-[13px] text-gray-700" type={'regular12'}>Người bán</Text>
            <Text className="w-[160px] font-semibold text-[13px] text-gray-700" type={'regular12'}>Tổng cộng</Text>
            <Text className="w-[160px] font-semibold text-[13px] text-gray-700" type={'regular12'}>Trạng thái</Text>
          </Block>

          {/* List */}
          <FlatList
            data={currentItems}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            renderItem={({ item, index }) => (
              <Block
                className={`flex-row px-3 py-2 ${
                  index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                }`}
              >
                <Text className="w-[160px] text-sm text-gray-800" type={'regular12'}>{item.id}</Text>
                <Text className="w-[160px] text-sm text-gray-800" type={'regular12'}>{item.time}</Text>
                <Text className="w-[160px] text-sm text-gray-800" type={'regular12'}>{item.seller}</Text>

                {/* Cột Tổng cộng */}
                <Block className="w-[160px] flex justify-start items-start">
                  <Text
                    className={`text-sm text-nowrap ${
                      item.total < 0 ? 'text-red-500' : 'text-green-600'
                    }`}
                    type={'regular12'}
                  >
                    {item.total.toLocaleString()}₫
                  </Text>
                </Block>

                <Text className="w-[160px] text-sm text-gray-800" type={'regular12'}>{item.status}</Text>
              </Block>
            )}
          />
        </Block>
      </ScrollView>

      {/* Phân trang */}
      <Block className="flex-row justify-center flex-wrap gap-2">
        {Array.from({ length: totalPages }).map((_, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => setPage(i + 1)}
            className={`px-3 py-1 rounded ${
              page === i + 1 ? 'bg-green-600' : 'bg-gray-300'
            }`}
          >
            <Text className="text-white text-sm" type={'regular12'}>{i + 1}</Text>
          </TouchableOpacity>
        ))}
      </Block>

      {/* Nút xuất file */}
      <Block className="flex-row justify-end mt-2">
        <TouchableOpacity className="bg-gray-700 px-4 py-2 rounded flex-row items-center">
          <Feather name="download" size={16} color="white" />
          <Text className="ml-2 text-white font-semibold text-sm" type={'regular12'}>Xuất file</Text>
        </TouchableOpacity>
      </Block>
    </Block>
  );
};

export default SaleHistoryTab;
