import React, { useEffect, useState } from 'react';
import { FlatList, ScrollView, TouchableOpacity } from 'react-native';
import { Block, Text } from '@components';
import { Feather } from '@expo/vector-icons';
import CustomerService from '../../../../../firebase/service/customerService';
import { useAppSelector } from '@hooks';

interface SaleHistoryTabProps {
  customerId: string;
}

const SaleHistoryTab: React.FC<SaleHistoryTabProps> = ({ customerId }) => {
  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch;

  const [saleHistory, setSaleHistory] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    const fetchHistory = async () => {
      if (!branchId || !customerId) return;
      console.log('Customer ID:', customerId);
      console.log('Branch ID:', branchId);

      try {
        const data = await CustomerService.getCustomerTransactionHistory(branchId, customerId);

        // Log dữ liệu trả về từ Firestore
        console.log('Dữ liệu lịch sử giao dịch: ', data.length);
        console.log('Dữ liệu lịch sử giao dịch: ', data);
        setSaleHistory(data);
      } catch (error) {
        console.error('Lỗi khi lấy lịch sử giao dịch:', error);
      }
    };

    fetchHistory();
  }, [branchId, customerId]);

  const totalPages = Math.ceil(saleHistory.length / itemsPerPage);
  const currentItems = saleHistory.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  return (
    <Block className="gap-4">
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <Block className="w-[100%] rounded-md border border-gray-300">
          {/* Header */}
          <Block className="flex-row border-b border-gray-300 bg-blue-50 px-3 py-2">
            <Text className="w-[300px] text-[13px] font-semibold text-gray-700">Mã hóa đơn</Text>
            <Text className="w-[250px] text-[13px] font-semibold text-gray-700">Thời gian</Text>
            <Text className="w-[200px] text-[13px] font-semibold text-gray-700">Người bán</Text>
            <Text className="w-[200px] text-[13px] font-semibold text-gray-700">Tổng cộng</Text>
            <Text className="w-[250px] text-[13px] font-semibold text-gray-700">Trạng thái</Text>
          </Block>

          {/* List */}
          <FlatList
            data={currentItems}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            renderItem={({ item, index }) => (
              <Block
                className={`flex-row px-3 py-2 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                <Text className="w-[300px] text-sm text-gray-800">{item.id}</Text>
                <Text className="w-[250px] text-sm text-gray-800">
                  {item.createdAt?.seconds
                    ? new Date(item.createdAt.seconds * 1000).toLocaleString()
                    : '---'}
                </Text>
                <Text className="w-[200px] text-sm text-gray-800">{item.updatedBy || '---'}</Text>
                <Block className="w-[200px] items-start">
                  <Text className={`text-sm ${item.paymentInfo.total < 0 ? 'text-red-500' : 'text-green-600'}`}>
                    {item.paymentInfo.total?.toLocaleString() ?? 0}₫
                  </Text>
                </Block>
                <Text className="w-[250px] text-sm text-gray-800">
                  {item.status === 'RETURNED' ? 'Trả hàng' : 'Hoàn tất'}
                </Text>
              </Block>
            )}
          />
        </Block>
      </ScrollView>

      {/* Pagination */}
      <Block className="flex-row flex-wrap justify-center gap-2">
        {Array.from({ length: totalPages }).map((_, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => setPage(i + 1)}
            className={`rounded px-3 py-1 ${page === i + 1 ? 'bg-green-600' : 'bg-gray-300'}`}>
            <Text className="text-sm text-white">{i + 1}</Text>
          </TouchableOpacity>
        ))}
      </Block>
    </Block>
  );
};

export default SaleHistoryTab;
