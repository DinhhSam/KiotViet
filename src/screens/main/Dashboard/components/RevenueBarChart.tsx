import React, { useState, useEffect } from 'react';
import { Dimensions, View, StyleSheet } from 'react-native'; 
import { BarChart } from "react-native-chart-kit";
import { AbstractChartConfig } from 'react-native-chart-kit/dist/AbstractChart';
import { Block, Text, Ripple } from '@components';
import { metrics, colors, spacing } from '@themes'; 
import { AntDesign, Ionicons } from '@expo/vector-icons';
import { FilterDropdown } from '@screens/main/Dashboard/components/FilterDropdown'; 
import clsx from 'clsx';

// --- Dữ liệu mẫu ---
const sampleRevenueData = [
  { day: '09', revenue: 25500000 },
  { day: '10', revenue: 32000000 },
  { day: '11', revenue: 25000000 },
  { day: '12', revenue: 40500000 },
  { day: '13', revenue: 4000000 },
  { day: '14', revenue: 42500000 },
  { day: '15', revenue: 14000000 },
];

// Định nghĩa các lựa chọn cho filter
const timeFilterOptions = ["Hôm nay", "Hôm qua", "7 ngày qua", "Tháng này", "Tháng trước"];

interface ChartKitDataFormat {
  labels: string[];
  datasets: [{ data: number[] }];
}

const screenWidth = Dimensions.get("window").width;
const chartContainerPadding = spacing.xvi * 2; 
const chartWidth = screenWidth - chartContainerPadding;

type ActiveTab = 'day' | 'hour' | 'week';

const chartConfig: AbstractChartConfig = {
  backgroundColor: colors.white,
  backgroundGradientFrom: colors.white,
  backgroundGradientTo: colors.white,
  decimalPlaces: 1,
  color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
  labelColor: (opacity = 1) => colors.black || `rgba(0, 0, 0, ${opacity})`, 
  style: {
    borderRadius: 16,
  },
  propsForDots: {
    r: "0",
    strokeWidth: "0",
  },
  barPercentage: 0.6, 
  propsForBackgroundLines: { 
    stroke: colors.black || '#E5E7EB', 
    strokeDasharray: "",
    strokeWidth: 0.1,   
  },
  fillShadowGradient: colors.blue[500] || '#3B82F6', 
  fillShadowGradientOpacity: 1, 
  propsForLabels: { 
    fontSize: 10, 
  }
};


// Component biểu đồ
export const RevenueBarChart = () => {
  const [selectedTimeFilter, setSelectedTimeFilter] = useState('7 ngày qua'); 
  const [chartKitData, setChartKitData] = useState<ChartKitDataFormat>({
    labels: [],
    datasets: [{ data: [] }]
  });
  const [loading, setLoading] = useState(true);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [activeTab, setActiveTab] = useState<ActiveTab>('day');

  useEffect(() => {
    console.log("RevenueBarChart: Loading data for filter:", selectedTimeFilter); 
    setLoading(true);
    let currentTotal = 0;

    const internalData = sampleRevenueData.map(item => {
      currentTotal += item.revenue;
      return {
        ...item,
        revenueMillions: item.revenue / 1000000, 
      };
    });

    const formattedData: ChartKitDataFormat = {
      labels: internalData.map(item => item.day),
      datasets: [
        {
          data: internalData.map(item => item.revenueMillions)
        }
      ]
    };

    const timer = setTimeout(() => {
      setChartKitData(formattedData);
      setTotalRevenue(currentTotal);
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);

  }, [selectedTimeFilter, activeTab]); 

  const handleTabPress = (tab: ActiveTab) => {
    if (tab === activeTab || loading) return;
    setActiveTab(tab);
  };


  const formattedTotalRevenue = new Intl.NumberFormat('vi-VN').format(totalRevenue);

  if (loading) {
    return (
      <Block className="p-4 bg-white rounded-lg shadow-md my-4 items-center justify-center" style={{ height: 350 }}>
        <Text type="medium14">Đang tải biểu đồ...</Text>
      </Block>
    );
  }

  return (
    <Block className="bg-white rounded-lg shadow-md my-4 overflow-hidden">
      <Block className="p-4">
        {/* Header Row */}
        <Block className="flex-row justify-between items-center mb-2">
          {/* Left Group */}
          <Block className="flex-row items-center gap-1">
            <Text type="semiBold16" className="text-gray-800">DOANH THU THUẦN</Text>
            <Ionicons name="arrow-forward-circle" size={18} color={colors.black || '#6B7280'} />
            <Text type="bold12" className="text-blue-600">{formattedTotalRevenue}</Text>
          </Block>
          {/* Right Group - Sử dụng FilterDropdown */}
          <FilterDropdown
            options={timeFilterOptions}
            selectedValue={selectedTimeFilter}
            onSelect={setSelectedTimeFilter}
            iconColor={colors.black || '#6B7280'}
          />
        </Block>

        {/* Tabs */}
        <Block className="flex-row border-b border-gray-200">
          <Ripple
            onTap={() => handleTabPress('day')}
            disabled={loading}
            className={clsx(
              "py-2 px-4 items-center",
              activeTab === 'day' && "border-b-2 border-blue-600"
            )}
          >
            <Text
              type="medium14"
              className={clsx(
                activeTab === 'day' ? "text-blue-600" : "text-gray-500",
                loading && "opacity-50"
              )}
            >
              Theo ngày
            </Text>
          </Ripple>
          {/* Các tab "Theo giờ", "Theo thứ" giữ nguyên */}
           <Ripple
            onTap={() => handleTabPress('hour')}
            disabled={loading}
            className={clsx(
              "py-2 px-4 items-center",
              activeTab === 'hour' && "border-b-2 border-blue-600"
            )}
          >
            <Text
              type="medium14"
              className={clsx(
                activeTab === 'hour' ? "text-blue-600" : "text-gray-500",
                loading && "opacity-50"
              )}
            >
              Theo giờ
            </Text>
          </Ripple>
           <Ripple
            onTap={() => handleTabPress('week')}
            disabled={loading}
            className={clsx(
              "py-2 px-4 items-center",
              activeTab === 'week' && "border-b-2 border-blue-600"
            )}
          >
            <Text
              type="medium14"
              className={clsx(
                activeTab === 'week' ? "text-blue-600" : "text-gray-500",
                loading && "opacity-50"
              )}
            >
              Theo thứ
            </Text>
          </Ripple>
        </Block>
      </Block>

      {/* Biểu đồ */}
      <View style={styles.chartContainer}>
        <BarChart
          data={chartKitData}
          width={chartWidth} 
          height={220}
          yAxisLabel="" 
          yAxisSuffix=" tr" 
          chartConfig={chartConfig}
          verticalLabelRotation={0} 
          fromZero={true} 
          showBarTops={false} 
          showValuesOnTopOfBars={false} 
          withInnerLines={true} 
          withHorizontalLabels={true} 
        />
      </View>

      <Block className="flex-row items-center justify-center pt-2 pb-4">
        <Block className="w-3 h-3 bg-blue-500 mr-2 rounded-sm"></Block>
        <Text type="regular12">THUẬN TIN</Text>
      </Block>
    </Block>
  );
};


const styles = StyleSheet.create({
  chartContainer: {
    alignItems: 'center', 
  },
});