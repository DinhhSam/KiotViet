import React, { useEffect, useState } from 'react';
import { FlatList, ScrollView, TouchableOpacity, Modal, View } from 'react-native';
import { Block, Text } from '@components';
import CustomerService from '../../../../../firebase/service/customerService';
import ReceiptService from '../../../../../firebase/service/receiptService';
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
  const [selectedReceipt, setSelectedReceipt] = useState<any | null>(null);
  const [modalVisible, setModalVisible] = useState(false); // Fixed the typo here
  const itemsPerPage = 5;

  useEffect(() => {
    const fetchHistory = async () => {
      if (!branchId || !customerId) return;

      try {
        const data = await CustomerService.getCustomerTransactionHistory(branchId, customerId);
        setSaleHistory(data);
      } catch (error) {
        console.error('Error fetching sale history:', error);
      }
    };

    fetchHistory();
  }, [branchId, customerId]);

  const fetchReceiptDetails = async (receiptId: string) => {
    try {
      const receipt = await ReceiptService.getReceiptById(branchId, receiptId);
      setSelectedReceipt(receipt);
      setModalVisible(true);
    } catch (error) {
      console.error('Error fetching receipt details:', error);
    }
  };

  const totalPages = Math.ceil(saleHistory.length / itemsPerPage);
  const currentItems = saleHistory.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const renderReceiptDetails = () => {
    if (!selectedReceipt) return null;
    return (
      <ScrollView
        showsVerticalScrollIndicator={true}
        className="max-h-[600px]" // Fixed height for modal content
        nestedScrollEnabled={true}
      >
        <Block className="bg-white p-4 rounded-md">
          <Text className="text-lg font-semibold mb-4">Chi tiết hóa đơn: {selectedReceipt.id}</Text>
          <Text className="text-sm text-gray-700 mb-2">
            Thời gian: {selectedReceipt.createdAt?.seconds
              ? new Date(selectedReceipt.createdAt.seconds * 1000).toLocaleString()
              : '---'}
          </Text>
          <Text className="text-sm text-gray-700 mb-2">Người bán: {selectedReceipt.updatedBy || '---'}</Text>
          <Text className="text-sm text-gray-700 mb-2">
            Tổng cộng: {selectedReceipt.paymentInfo.total?.toLocaleString() ?? 0}₫
          </Text>
          <Text className="text-sm text-gray-700 mb-2">
            Trạng thái: {selectedReceipt.status === 'RETURNED' ? 'Trả hàng' : selectedReceipt.status === 'pending' ? 'Chờ xử lý' : 'Hoàn tất'}
          </Text>
          <Text className="text-sm text-gray-700 mb-2">Kênh bán: {selectedReceipt.chanelSaleName || '---'}</Text>
          <Text className="text-sm text-gray-700 mb-2">Ghi chú: {selectedReceipt.noted || '---'}</Text>

          {selectedReceipt.items && selectedReceipt.items.length > 0 && (
            <Block className="mt-6">
              <Text className="text-sm font-semibold mb-4">Danh sách sản phẩm:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={true} nestedScrollEnabled={true}>
                <Block className="rounded-md border border-gray-300">
                  {/* Header của bảng sản phẩm */}
                  <Block className="flex-row border-b border-gray-300 bg-blue-50 px-3 py-2">
                    <Text className="w-[300px] text-[13px] font-semibold text-gray-700">Tên sản phẩm</Text>
                    <Text className="w-[150px] text-[13px] font-semibold text-gray-700">Số lượng</Text>
                    <Text className="w-[200px] text-[13px] font-semibold text-gray-700">Giá mỗi sản phẩm</Text>
                    <Text className="w-[200px] text-[13px] font-semibold text-gray-700">Tổng giá</Text>
                    <Text className="w-[300px] text-[13px] font-semibold text-gray-700">Ghi chú</Text>
                  </Block>

                  {/* Danh sách sản phẩm */}
                  <FlatList
                    data={selectedReceipt.items}
                    keyExtractor={(item, index) => item.productId + index}
                    scrollEnabled={false}
                    renderItem={({ item, index }: { item: any; index: number }) => (
                      <Block className={`flex-row px-3 py-2 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} border-b border-gray-200`}>
                        <Text className="w-[300px] text-sm text-gray-800" numberOfLines={1} ellipsizeMode="tail">{item.productName || '---'}</Text>
                        <Text className="w-[150px] text-sm text-gray-800">{item.quantity}</Text>
                        <Text className="w-[200px] text-sm text-gray-800" numberOfLines={1} ellipsizeMode="tail">
                          {(item.totalPrice / item.quantity)?.toLocaleString() ?? 0}₫
                        </Text>
                        <Text className="w-[200px] text-sm text-gray-800" numberOfLines={1} ellipsizeMode="tail">
                          {item.totalPrice?.toLocaleString() ?? 0}₫
                        </Text>
                        <Text className="w-[300px] text-sm text-gray-800" numberOfLines={1} ellipsizeMode="tail">{item.notes || '---'}</Text>
                      </Block>
                    )}
                  />
                </Block>
              </ScrollView>
            </Block>
          )}

          <TouchableOpacity
            onPress={() => setModalVisible(false)}
            className="mt-4 bg-blue-600 rounded p-2"
          >
            <Text className="text-white text-center">Đóng</Text>
          </TouchableOpacity>
        </Block>
      </ScrollView>
    );
  };

  return (
    <Block className="gap-4 flex-1">
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <Block className="w-[100%] rounded-md border border-gray-300">
          {/* Header */}
          <Block className="flex-row border-b border-gray-300 bg-blue-50 px-3 py-2">
            <Text className="w-[300px] text-[13px] font-semibold text-gray-700">Mã hóa đơn</Text>
            <Text className="w-[250px] text-[13px] font-semibold text-gray-700">Thời gian</Text>
            <Text className="w-[200px] text-[13px] font-semibold text-gray-700">Người bán</Text>
            <Text className="w-[200px] text-[13px] font-semibold text-gray-700">Tổng cộng</Text>
            <Text className="w-[150px] text-[13px] font-semibold text-gray-700">Trạng thái</Text>
            <Text className="w-[150px] text-[13px] font-semibold text-gray-700 text-center">Hành động</Text>
          </Block>

          {/* List */}
          <FlatList
            data={currentItems}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            renderItem={({ item, index }) => (
              <Block className={`flex-row px-3 py-2 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                <Text className="w-[300px] text-sm text-gray-800" numberOfLines={1} ellipsizeMode="tail">{item.id}</Text>
                <Text className="w-[250px] text-sm text-gray-800" numberOfLines={1} ellipsizeMode="tail">
                  {item.createdAt?.seconds ? new Date(item.createdAt.seconds * 1000).toLocaleString() : '---'}
                </Text>
                <Text className="w-[200px] text-sm text-gray-800" numberOfLines={1} ellipsizeMode="tail">{item.updatedBy || '---'}</Text>
                <Block className="w-[200px] items-start">
                  <Text className={`text-sm ${item.paymentInfo.total < 0 ? 'text-red-500' : 'text-green-600'}`}>
                    {item.paymentInfo.total?.toLocaleString() ?? 0}₫
                  </Text>
                </Block>
                <Text className="w-[150px] text-sm text-gray-800" numberOfLines={1} ellipsizeMode="tail">
                  {item.status === 'RETURNED' ? 'Trả hàng' : item.status === 'pending' ? 'Chờ xử lý' : 'Hoàn tất'}
                </Text>
                <TouchableOpacity
                  onPress={() => fetchReceiptDetails(item.id)}
                  className="w-[150px] items-center"
                >
                  <Text className="text-sm text-blue-600">Xem</Text>
                </TouchableOpacity>
              </Block>
            )}
          />
        </Block>
      </ScrollView>

      {/* Modal để hiển thị chi tiết hóa đơn */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50">
          <Block className="w-11/12 max-w-[800px] max-h-[80%] bg-white rounded-md p-4">
            {renderReceiptDetails()}
          </Block>
        </View>
      </Modal>

      {/* Pagination */}
      <Block className="flex-row flex-wrap justify-center gap-2">
        {Array.from({ length: totalPages }).map((_, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => setPage(i + 1)}
            className={`rounded px-3 py-1 ${page === i + 1 ? 'bg-green-600' : 'bg-gray-300'}`}
          >
            <Text className="text-sm text-white">{i + 1}</Text>
          </TouchableOpacity>
        ))}
      </Block>
    </Block>
  );
};

export default SaleHistoryTab;