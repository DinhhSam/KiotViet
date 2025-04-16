import React, { useState, useEffect } from 'react';
import { Dimensions, View, TouchableOpacity } from 'react-native';
import { BarChart } from "react-native-chart-kit";
import { Block, Text, Ripple } from '@components';
import { metrics, colors } from '@themes';
import { AntDesign, Ionicons } from '@expo/vector-icons'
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


interface ChartKitDataFormat {
  labels: string[];
  datasets: [{ data: number[] }];
}

const screenWidth = Dimensions.get("window").width;
const chartWidth = screenWidth - 32 - 16;

type ActiveTab = 'day' | 'hour' | 'week';
// Component biểu đồ
export const RevenueBarChart = () => {
  const [chartKitData, setChartKitData] = useState<ChartKitDataFormat>({
    labels: [],
    datasets: [{ data: [] }]
  });
  const [loading, setLoading] = useState(true);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [activeTab, setActiveTab] = useState<ActiveTab>('day');

  useEffect(() => {
    // --- Sử dụng dữ liệu mẫu ---
    setLoading(true);
    let currentTotal = 0;

    // Xử lý dữ liệu mẫu
    const internalData = sampleRevenueData.map(item => {
      currentTotal += item.revenue;
      return {
        ...item,
        revenueMillions: item.revenue / 1000000,
      };
    });

    // Format cho react-native-chart-kit
    const formattedData: ChartKitDataFormat = {
      labels: internalData.map(item => item.day),
      datasets: [
        {
          data: internalData.map(item => item.revenueMillions)
        }
      ]
    };

    // Giả lập độ trễ load dữ liệu (có thể bỏ nếu muốn hiển thị ngay)
    const timer = setTimeout(() => {
      setChartKitData(formattedData);
      setTotalRevenue(currentTotal);
      setLoading(false);
    }, 500);


    return () => clearTimeout(timer);



  }, []);
  const handleFilterPress = () => {
    console.log("Nhấn vào bộ lọc thời gian!");
  };
  const handleTabPress = (tab: ActiveTab) => {
    if (tab === activeTab || loading) return; 
    setActiveTab(tab);
    console.log("Chuyển sang tab:", tab);
};

  // Cấu hình giao diện biểu đồ
  const chartConfig = {
    backgroundColor: "#ffffff",
    backgroundGradientFrom: "#ffffff",
    backgroundGradientTo: "#ffffff",
    decimalPlaces: 1,
    color: (opacity = 1) => `rgba(236, 236, 236, ${opacity})`, 
    labelColor: (opacity = 1) => `rgba(102, 112, 133, ${opacity})`, 
    propsForDots: { r: "0", strokeWidth: "0" },
    fillShadowGradient: '#007AFF', 
    fillShadowGradientOpacity: 1, 
    barPercentage: 0.6, 
    propsForBackgroundLines: { 
      stroke: "#ECECEC", 
      strokeDasharray: "", 
      strokeWidth: 1,
    }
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
    // Container chính 
    <Block className="bg-white rounded-lg shadow-md my-4 overflow-hidden">
      <Block className="p-4">
        {/* Header Row */}
        <Block className="flex-row justify-between items-center mb-2">
          {/* Left Group */}
          <Block className="flex-row items-center" style={{ gap: 4 }}>
            <Text type="semiBold16" className="text-gray-800">DOANH THU THUẦN</Text>
            <Ionicons name="arrow-forward-circle" size={18} color="#667085" />
            <Text type="bold12" className="text-blue-600">{formattedTotalRevenue}</Text>
          </Block>
          {/* Right Group */}
          <TouchableOpacity onPress={handleFilterPress} className='flex-row items-center' style={{ gap: 4 }}>
            <Text type="bold12" className="text-blue-600">7 ngày qua</Text>
            <AntDesign name="down" size={14} color="#667085" />
          </TouchableOpacity>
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
                 {/* --- End Tabs Section --- */}
            </Block>
      <BarChart
        style={{
        }}
        data={chartKitData}
        width={chartWidth + 16} 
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

   
      <Block className="flex-row items-center justify-center pt-2 pb-4">
        <Block className="w-3 h-3 bg-blue-500 mr-2 rounded-sm"></Block>
        <Text type="regular12">THUẬN TIN</Text>
      </Block>
    </Block>
  );
};