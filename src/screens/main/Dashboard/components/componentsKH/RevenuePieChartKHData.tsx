import KiotVietService from 'firebase/service/reports/main/KiotVietService';
import { calculateDateRange } from 'firebase/utils/DateUtils';
import { TimeFilter } from 'firebase/utils/FillterTimer';
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  Modal,
  FlatList,
  ScrollView
} from 'react-native';
import { BarChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';
import { useAppSelector } from '@hooks';  // Thêm import để lấy branchId

const screenWidth = Dimensions.get('window').width;

// Hàm ánh xạ giá trị TimeFilter
const mapTimeFilterToVietnamese = (filter: TimeFilter): string => {
  const timeFilterMap: Record<string, string> = {
    TODAY: 'Hôm nay',
    YESTERDAY: 'Hôm qua',
    LAST_7_DAYS: '7 ngày qua',
    LAST_30_DAYS: '30 ngày qua',
    THIS_WEEK: 'Tuần này',
    LAST_WEEK: 'Tuần trước',
    THIS_MONTH: 'Tháng này',
    LAST_MONTH: 'Tháng trước',
    THIS_MONTH_LUNAR: 'Tháng này (Âm lịch)',
    LAST_MONTH_LUNAR: 'Tháng trước (Âm lịch)',
    THIS_QUARTER: 'Quý này',
    LAST_QUARTER: 'Quý trước',
    THIS_YEAR: 'Năm nay',
    LAST_YEAR: 'Năm trước',
    CUSTOM: 'Tùy chỉnh',
  };

  return timeFilterMap[filter] || filter;
};

const RevenuePieChartKHData: React.FC = () => {
  const [timeFilter, setTimeFilter] = useState<TimeFilter>(TimeFilter.TODAY);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isTimeFilterModalVisible, setTimeFilterModalVisible] = useState<boolean>(false);

  // Lấy branchId từ Redux store
  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch || 'THUAN TIN';  // Dùng giá trị branchId từ Redux

  const timeFilterOptions = Object.values(TimeFilter).map((value) => ({
    label: mapTimeFilterToVietnamese(value), 
    value: value,
  }));

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    setData(null);

    try {
      const { startDate, endDate } = calculateDateRange(timeFilter);
      const result = await KiotVietService.getTopCustomers(startDate, endDate, branchId);
      setData(result);
      console.log('Customer data:', result);
    } catch (err: any) {
      setError(err.message || 'Đã xảy ra lỗi khi gọi API');
      Alert.alert('Lỗi', err.message || 'Đã xảy ra lỗi khi gọi API');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [timeFilter]);

  const renderOptionItem = (
    item: { label: string; value: string },
    onSelect: (value: string) => void
  ) => (
    <TouchableOpacity
      className="py-3 border-b border-gray-200"
      onPress={() => {
        onSelect(item.value);
      }}
    >
      <Text className="text-base text-black">{item.label}</Text>
    </TouchableOpacity>
  );

  const prepareChartData = (data: { customerName: string; purchaseAmount: number }[] = []) => {
    if (!Array.isArray(data) || data.length === 0) {
      console.warn('Không có dữ liệu khách hàng');
      return {
        labels: [],
        datasets: [],
        legend: ['Doanh thu'],
      };
    }
  
    const labels = data.map(item => item.customerName);
    const revenues = data.map(item => item.purchaseAmount);
  
    return {
      labels,
      datasets: [
        {
          data: revenues,
          color: (opacity = 1) => `rgba(30, 144, 255, ${opacity})`, // Màu xanh
          strokeWidth: 2,
        },
      ],
      legend: ['Doanh thu'],
    };
  };
  
  
  

  const formatValue = (value: number) => {
    const absValue = Math.abs(value);
    if (absValue >= 1_000_000) {
      return (value / 1_000_000).toFixed(1) + 'M';
    }
    return value.toString();
  };


  return (
    <View className="flex-1 p-4 bg-gray-50">
    <View className="mb-4">
      <TouchableOpacity
        className="py-2 px-4 border border-gray-300 rounded-lg bg-white shadow-md hover:shadow-lg"
        onPress={() => setTimeFilterModalVisible(true)}
      >
        <Text className="text-sm text-gray-700 font-medium">{mapTimeFilterToVietnamese(timeFilter)}</Text> 
      </TouchableOpacity>
  
      <Modal
        visible={isTimeFilterModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setTimeFilterModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/40">
          <View className="w-4/5 max-h-2/3 bg-white rounded-xl shadow-lg">
            <FlatList
              data={timeFilterOptions}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) =>
                renderOptionItem(item, (value) => {
                  setTimeFilter(value as TimeFilter);
                  setTimeFilterModalVisible(false);
                })
              }
            />
            <TouchableOpacity
              className="mt-4 py-2 bg-blue-600 rounded-lg mx-4 mb-4"
              onPress={() => setTimeFilterModalVisible(false)}
            >
              <Text className="text-sm text-white font-semibold text-center">Đóng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  
    {loading && <ActivityIndicator size="small" color="#4A90E2" />}
    {error && <Text className="text-sm text-red-500 text-center my-4">{error}</Text>}
  
    {data && Array.isArray(data) && data.length > 0 && !loading ? (
  <View className="mt-4">
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <BarChart
        data={prepareChartData(data)}
        width={Math.max(data.length * 100, screenWidth)} // Mỗi cột 60px
        height={220}
        yAxisLabel=""
        yAxisSuffix=""
        chartConfig={{
          backgroundColor: '#fff',
          backgroundGradientFrom: '#fff',
          backgroundGradientTo: '#fff',
          decimalPlaces: 0,
          color: (opacity = 1) => `rgba(0, 102, 204, ${opacity})`,
          labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
          formatYLabel: (yValue) => formatValue(Number(yValue)),
        }}
        fromZero={true}
        style={{ marginVertical: 8, borderRadius: 8 }}
      />
    </ScrollView>
  </View>
) : !loading && (
  <Text className="text-center text-gray-500 mt-4">Không có dữ liệu khách hàng</Text>
)}

  </View>
  
  );
};

export default RevenuePieChartKHData;
