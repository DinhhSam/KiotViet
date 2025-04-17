import React, { useState, useEffect } from 'react';
import { Dimensions, View, ActivityIndicator, StyleSheet } from 'react-native'; 
import { PieChart } from "react-native-chart-kit";
import { AbstractChartConfig } from 'react-native-chart-kit/dist/AbstractChart'; 
import { Block, Text, Ripple } from '@components'; 
import { metrics, colors, spacing } from '@themes';
import { AntDesign, Ionicons } from '@expo/vector-icons';
import clsx from 'clsx';
import { FilterDropdown } from '@screens/main/Dashboard/components/FilterDropdown';

const samplePieData = [
    {
        name: "THUAN TIN",
        population: 20884000,
        color: colors.blue[500] || '#007AFF', 
        legendFontColor: colors.black || '#6B7280', 
        legendFontSize: 12
    },
    
];


const chartConfig: AbstractChartConfig = {
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`, 
    labelColor: (opacity = 1) => colors.black || `rgba(0, 0, 0, ${opacity})`,
};

// Định nghĩa các lựa chọn cho filter
const timeFilterOptions = ["Hôm nay", "Hôm qua", "7 ngày qua", "Tháng này", "Tháng trước"];

const screenWidth = Dimensions.get("window").width;
// Tính toán chiều rộng container chart 
const chartContainerPadding = spacing.xvi * 2; 
const chartContainerWidth = screenWidth - chartContainerPadding;

export const RevenuePieChart = () => {
    const [pieChartData, setPieChartData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [totalRevenue, setTotalRevenue] = useState(20884000);
    const [selectedFilter, setSelectedFilter] = useState('Hôm nay'); 

    useEffect(() => {
        console.log("[RevenuePieChart] Filter changed to:", selectedFilter); 
        setLoading(true);
        const timer = setTimeout(() => {
            setPieChartData(samplePieData);
            setLoading(false);
        }, 500);

        return () => clearTimeout(timer);
    }, [selectedFilter]); 


    const formattedTotalRevenue = new Intl.NumberFormat('vi-VN').format(totalRevenue);

    // Render Loading
    if (loading) {
        return (
            <Block className="p-4 bg-white rounded-lg shadow-md my-4 items-center justify-center" style={{ minHeight: 300 }}>
                <ActivityIndicator size="large" color={colors.blue[500] || '#007AFF'} />
                <Text type="medium14" className="mt-2 text-gray-500">Đang tải biểu đồ...</Text>
            </Block>
        );
    }

    // Render khi không có dữ liệu
    if (!pieChartData || pieChartData.length === 0) {
        return (
            <Block className="p-4 bg-white rounded-lg shadow-md my-4 items-center justify-center" style={{ minHeight: 300 }}>
                <Text type="medium14">Không có dữ liệu doanh thu.</Text>
            </Block>
        );
    }


    return (
        // Container chính
        <Block className="bg-white rounded-lg shadow-md my-4 overflow-hidden">
            <Block className="p-4 flex-row justify-between items-center border-b border-gray-100">
                {/* Left Group */}
                <Block className="flex-row items-center gap-1">
                    <Text type="semiBold16" className="text-gray-800">DOANH THU</Text>
                    <Ionicons name="arrow-forward-circle" size={18} color={colors.black || '#6B7280'} />
                    <Text type="bold12" className="text-blue-600">{formattedTotalRevenue}</Text>
                </Block>
                {/* Right Group  */}
                <FilterDropdown
                    options={timeFilterOptions}
                    selectedValue={selectedFilter}
                    onSelect={setSelectedFilter} 
                    iconColor={colors.black || '#6B7280'} 
                />
            </Block>

            {/* Biểu đồ Pie */}
            <Block className="items-center py-4">
                <PieChart
                    data={pieChartData}
                    width={chartContainerWidth} 
                    height={200}
                    chartConfig={chartConfig}
                    accessor={"population"} 
                    backgroundColor={"transparent"} 
                    paddingLeft={"0"} 
                    center={[chartContainerWidth / 4, 0]} 
                    absolute={false} 
                    hasLegend={false}
                />
            </Block>

         
            <Block className="flex-row items-center justify-center pb-4">
                {pieChartData.map((item) => (
                    <Block key={item.name} className="flex-row items-center mx-2">
                        <View style={[styles.legendColorBox, { backgroundColor: item.color }]} />
                        <Text type="regular12" style={{ color: item.legendFontColor }}>
                            {item.name}
                        </Text>
                    </Block>
                ))}
            </Block>
        </Block>
    );
};

// Thêm StyleSheet cho legend
const styles = StyleSheet.create({
    legendColorBox: {
        width: 12,
        height: 12,
        marginRight: spacing.vi, 
        borderRadius: 2,
    }
});