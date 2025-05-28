import { useAppSelector } from '@hooks';
import KiotVietService from 'firebase/service/reports/main/KiotVietService';
import { ActivityLog } from 'firebase/service/reports/main/type';
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from 'react-native';

const ActivityHistoryScreen: React.FC = () => {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(false);

  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch || 'THUAN TIN';
  const limit = 20;

  const fetchActivityHistory = async () => {
    setLoading(true);
    try {
      const activityLogs = await KiotVietService.getActivityHistory(branchId, limit);
      const sortedLogs = activityLogs.sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
      console.log('lich su nguoi dung logs:', sortedLogs);
      setLogs(sortedLogs);
    } catch (error) {
      console.error('Error fetching activity history:', error);
      Alert.alert('Lỗi', 'Không thể lấy lịch sử hoạt động. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivityHistory();
  }, []);

  const renderLogItem = ({ item, index }: { item: ActivityLog; index: number }) => {
    const isLast = index === logs.length - 1;
    const isThu = item.details.transactionType === 'Thu';
    const isChi = item.details.transactionType === 'Chi';

    return (
      <View key={item.id} className="flex-row">
        {/* Cột trái: icon + đường nối */}
        <View className="items-center w-10">
          <View
            className={`w-6 h-6 rounded-full bg-white border-2 ${
              isThu ? 'border-green-500' : isChi ? 'border-red-500' : 'border-gray-400'
            } z-10 items-center justify-center`}
          >
            <Text className="text-xs">{isThu ? '💰' : isChi ? '💸' : '📄'}</Text>
          </View>
          {!isLast && <View className="w-px flex-1 bg-gray-300 mt-1" />}
        </View>

        {/* Cột phải: nội dung */}
        <View className="flex-1 pb-6 border-b border-gray-200">
          <Text className="text-sm text-gray-800">{item.description}</Text>
          <Text
            className={`text-base font-bold mt-1 ${
              isThu ? 'text-green-600' : isChi ? 'text-red-600' : 'text-black'
            }`}
          >
            {item.details.transactionType} {(item.details.amount ?? 0).toLocaleString('vi-VN')}₫
          </Text>

          <Text className="text-xs text-gray-500 mt-1">
            {new Date(item.timestamp).toLocaleTimeString('vi-VN')} | {item.details.branchId}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View className="flex-1 bg-white">
      <View className="flex-row items-center justify-between px-4 py-2">
        <Text className="text-lg font-semibold text-black">Hoạt động gần đây</Text>
        <TouchableOpacity
          onPress={fetchActivityHistory}
          disabled={loading}
          className="px-3 py-1 bg-blue-500 rounded-full"
        >
          <Text className="text-white text-xs">Làm mới</Text>
        </TouchableOpacity>
      </View>

      {loading && <ActivityIndicator size="large" color="#0000ff" className="my-5" />}

      {!loading && logs.length === 0 && (
        <Text className="text-center mt-5 text-base text-gray-500">
          Không có hoạt động nào trong 24 giờ qua.
        </Text>
      )}

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}>
        {logs.map((item, index) => renderLogItem({ item, index }))}
      </ScrollView>
    </View>
  );
};

export default ActivityHistoryScreen;
