import React, { useEffect, useState } from 'react';
import { FlatList, ScrollView, TouchableOpacity } from 'react-native';
import { Block, Text } from '@components';
import { Feather } from '@expo/vector-icons';
import CustomerService from '../../../../../firebase/service/customerService';

const DebtTab: React.FC<{ customer: any }> = ({ customer }) => {
  const customerId = customer.id; // Lấy customerId từ props customer
  const branchId = customer.branchId; // Lấy branchId từ props customer

  const [debtData, setDebtData] = useState<{ totalDebt: number; transactions: any[] }>({ totalDebt: 0, transactions: [] });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Log customerId và branchId
  useEffect(() => {
    console.log('Customer ID:', customerId);
    console.log('Branch ID:', branchId);

    const fetchDebtData = async () => {
      if (!branchId || !customerId) return;
      try {
        const data = await CustomerService.getCustomerDebtDetails(branchId, customerId);
        if (data && data.transactions) {
          setDebtData(data);
        }
      } catch (error) {
        console.error('Lỗi khi lấy dữ liệu nợ:', error);
      }
    };

    fetchDebtData();
  }, [branchId, customerId]);

  const totalPages = Math.ceil(debtData.transactions.length / itemsPerPage);
  const currentItems = debtData.transactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const renderItem = ({ item, index }: { item: any; index: number }) => (
    <Block className={`flex-row px-3 py-2 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
      <Text className="w-[200px] text-sm text-gray-800">{item.id}</Text>
      <Text className="w-[160px] text-sm text-gray-800">
        {item.createdAt?.seconds
          ? new Date(item.createdAt.seconds * 1000).toLocaleString()
          : '---'}
      </Text>
      <Text className="w-[160px] text-sm text-gray-800">{item.sellerName || '---'}</Text>
      <Block className="w-[160px] items-start">
        <Text
          className={`text-sm ${item.total < 0 ? 'text-red-500' : 'text-green-600'}`}
        >
          {item.total?.toLocaleString() ?? 0}₫
        </Text>
      </Block>
      <Text className="w-[160px] text-sm text-gray-800">
        {item.status === 'RETURNED' ? 'Trả hàng' : 'Hoàn tất'}
      </Text>
    </Block>
  );

  return (
    <Block className="gap-4">
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <Block className="min-w-[800px] border border-gray-300 rounded-md">
          {/* Header */}
          <Block className="flex-row bg-blue-50 border-b border-gray-300 py-2 px-3">
            <Text className="w-[200px] font-semibold text-[13px] text-gray-700">Mã hóa đơn</Text>
            <Text className="w-[160px] font-semibold text-[13px] text-gray-700">Thời gian</Text>
            <Text className="w-[160px] font-semibold text-[13px] text-gray-700">Người bán</Text>
            <Text className="w-[160px] font-semibold text-[13px] text-gray-700">Tổng cộng</Text>
            <Text className="w-[160px] font-semibold text-[13px] text-gray-700">Trạng thái</Text>
          </Block>

          {/* List */}
          <FlatList
            data={currentItems}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            scrollEnabled={false}
          />
        </Block>
      </ScrollView>

      {/* Pagination */}
      <Block className="flex-row justify-center flex-wrap gap-2">
        {Array.from({ length: totalPages }).map((_, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => setCurrentPage(i + 1)}
            className={`px-3 py-1 rounded ${currentPage === i + 1 ? 'bg-green-600' : 'bg-gray-300'}`}
          >
            <Text className="text-white text-sm">{i + 1}</Text>
          </TouchableOpacity>
        ))}
      </Block>

      {/* Export Button */}
      <Block className="flex-row justify-end mt-2">
        <TouchableOpacity className="bg-gray-700 px-4 py-2 rounded flex-row items-center">
          <Feather name="download" size={16} color="white" />
          <Text className="ml-2 text-white font-semibold text-sm">Xuất file</Text>
        </TouchableOpacity>
      </Block>
    </Block>
  );
};

export default DebtTab;
