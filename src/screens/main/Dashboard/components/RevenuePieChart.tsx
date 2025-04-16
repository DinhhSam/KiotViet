
import React, { useState, useEffect } from 'react';
import { Dimensions, View, ActivityIndicator, TouchableOpacity } from 'react-native';
import { PieChart } from "react-native-chart-kit";
import { Block, Text, Ripple } from '@components';
import { metrics, colors } from '@themes';
import { AntDesign, Ionicons } from '@expo/vector-icons';
import clsx from 'clsx';

const samplePieData = [
    {
        name: "THUAN TIN",
        population: 20884000,
        color: colors.blue.ios,       
        legendFontColor: colors.gray[500] || '#6B7280', 
        legendFontSize: 12
    },
];

const chartConfig = {
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(102, 112, 133, ${opacity})`,
    style: {
    },
};


const screenWidth = Dimensions.get("window").width;
const chartContainerWidth = screenWidth - 32;

export const RevenuePieChart = () => {
    const [pieChartData, setPieChartData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [totalRevenue, setTotalRevenue] = useState(20884000);
    const [selectedFilter, setSelectedFilter] = useState('Hôm nay');

    useEffect(() => {
        setLoading(true);
        const timer = setTimeout(() => {
            setPieChartData(samplePieData);
            setLoading(false);
        }, 500);

        return () => clearTimeout(timer);
    }, [selectedFilter]);


    const handleFilterPress = () => {
        console.log("Nhấn filter Pie Chart!");
    };




    const formattedTotalRevenue = new Intl.NumberFormat('vi-VN').format(totalRevenue);

    // Render Loading
    if (loading) {
        return (
            <Block className="p-4 bg-white rounded-lg shadow-md my-4 items-center justify-center" style={{ minHeight: 300 }}>
                <ActivityIndicator size="large" color={colors.blue.ios} />
                <Text type="medium14" className="mt-2 text-gray-500">Đang tải biểu đồ...</Text>
            </Block>
        );
    }

    // Render Chart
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
                    <Ionicons name="arrow-forward-circle" size={18} color={colors.gray[600]} />
                    <Text type="bold12" className="text-blue-600">{formattedTotalRevenue}</Text>
                </Block>
                {/* Right Group */}
                <TouchableOpacity onPress={handleFilterPress} disabled={loading} className='flex-row items-center' style={{ gap: 4 }}>
                    <Text type="bold12" className="text-blue-600">{selectedFilter}</Text>
                    <AntDesign name="down" size={14} color={colors.gray[600]} />
                </TouchableOpacity>
            </Block>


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
                    hasLegend={false}
                />
            </Block>

            <Block className="flex-row items-center justify-center pb-4">
                {pieChartData.map((item) => (
                    <Block key={item.name} className="flex-row items-center mx-2">
                        <View style={{ width: 12, height: 12, backgroundColor: item.color, marginRight: 6, borderRadius: 2 }} />
                        <Text type="regular12" style={{ color: item.legendFontColor }}>
                            {item.name}
                        </Text>
                    </Block>
                ))}
            </Block>
        </Block>
    );
};

