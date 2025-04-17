import React, { useState, useEffect } from 'react';
import { Dimensions, StyleSheet, View, ActivityIndicator } from 'react-native';
import { BarChart } from 'react-native-chart-kit';
import { AbstractChartConfig } from 'react-native-chart-kit/dist/AbstractChart';
import { BarChartProps } from 'react-native-chart-kit/dist/BarChart';
import { ChartData } from 'react-native-chart-kit/dist/HelperTypes';
import { colors, spacing } from '@themes';
import { FilterDropdown } from '@screens/main/Dashboard/components/FilterDropdown';
import { Block, Text } from '@components';

const screenWidth = Dimensions.get('window').width;

const cardHorizontalPadding = spacing.xvi * 2;
const chartWidth = screenWidth - cardHorizontalPadding;


const sortFilterOptions = ["Theo số lượng", "Theo doanh thu"];
const timeFilterOptions = ["Hôm nay", "Hôm qua", "7 ngày qua", "Tháng này", "Tháng trước"];

// Interface props 
interface TopSellingProductsChartProps {
    title?: string;
    chartConfig?: AbstractChartConfig;
    barChartProps?: Omit<BarChartProps, 'data' | 'width' | 'height' | 'chartConfig'>;
}

const baseBlueColor = `rgba(0, 122, 255`;
const defaultChartConfig: AbstractChartConfig = {
    backgroundColor: colors.white,
    backgroundGradientFrom: colors.white,
    backgroundGradientTo: colors.white,
    decimalPlaces: 0,
    color: (opacity = 1) => `${baseBlueColor}, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(50, 50, 50, ${opacity})`,
    style: {
        borderRadius: 16,
    },
    propsForLabels: {
        fontSize: 9,
    },
    barPercentage: 0.6,
    propsForBackgroundLines: {
        strokeDasharray: '',
        stroke: colors.gray[700] || '#E5E7EB', 
        strokeWidth: 0.5
    },
    fillShadowGradientOpacity: 0,
    fillShadowGradientFrom: colors.blue.ios,
    fillShadowGradientTo: colors.blue.ios,
    fillShadowGradientFromOpacity: 1,
    fillShadowGradientToOpacity: 0,

};

// Dữ liệu mẫu
const sampleChartData: ChartData = {
    labels: ['B.keo', 'Dây cốt', 'D.sun', 'K-Bomb', 'V7 C.Đỏ', '15-5 B', 'Vua rầy', 'Diệt rầy', '15-5 Đ', 'Ammeri'],
    datasets: [{
        data: [120, 85, 80, 75, 55, 50, 40, 35, 33, 30],
    }],
};

const TopSellingProductsChart: React.FC<TopSellingProductsChartProps> = ({
    title = 'TOP 10 HÀNG HÓA BÁN CHẠY',
    chartConfig: customChartConfig,
    barChartProps,
}) => {
    const [selectedSortFilter, setSelectedSortFilter] = useState(sortFilterOptions[0]);
    const [selectedTimeFilter, setSelectedTimeFilter] = useState(timeFilterOptions[2]);
    const [currentChartData, setCurrentChartData] = useState<ChartData>(sampleChartData);
    const [loading, setLoading] = useState(false); 
    const finalChartConfig = { ...defaultChartConfig, ...customChartConfig };

    useEffect(() => {
        console.log(`[TopSelling] Filters changed: Sort=${selectedSortFilter}, Time=${selectedTimeFilter}`);
        setLoading(true);
        const timer = setTimeout(() => {
            const newData = sampleChartData.datasets[0].data.map(d =>
                selectedSortFilter === "Theo doanh thu" ? d * 1.1 : d * 0.9
            ).map(d => Math.max(0, Math.floor(d))); 

            setCurrentChartData(prev => ({ ...prev, datasets: [{ ...prev.datasets[0], data: newData }] }));
            setLoading(false);
        }, 300);
        return () => clearTimeout(timer);
    }, [selectedSortFilter, selectedTimeFilter]);

    return (
        <Block className="bg-white items-center py-4 px-4 rounded-lg my-2 shadow">
            {/* Tiêu đề */}
            <Text type="semiBold16" className="mb-3 text-gray-800 text-center">
                {`${title} (${selectedTimeFilter.toUpperCase()})`}
            </Text>

            <Block className="flex-row justify-between w-full mb-3 px-1">
                <FilterDropdown
                    options={sortFilterOptions}
                    selectedValue={selectedSortFilter}
                    onSelect={setSelectedSortFilter}
                    iconColor={colors.black}
                    triggerTextStyle={styles.filterTriggerText}
                />
                <FilterDropdown
                    options={timeFilterOptions}
                    selectedValue={selectedTimeFilter}
                    onSelect={setSelectedTimeFilter}
                    iconColor={colors.black}
                    triggerTextStyle={styles.filterTriggerText}
                />
            </Block>

            {/* Khu vực biểu đồ / loading */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.blue[500] || '#007AFF'} />
                </View>
            ) : (
                <View style={styles.chartContainer}>
                    <BarChart
                        data={currentChartData} 
                        width={chartWidth}     
                        height={250}           
                        chartConfig={finalChartConfig}
                        yAxisLabel=""
                        yAxisSuffix=""
                        fromZero={true}
                        showValuesOnTopOfBars={true}
                        verticalLabelRotation={-30}
                        showBarTops={false}
                        withInnerLines={true}
                        style={styles.chartStyle} 
                        {...barChartProps}
                    />
                </View>
            )}
        </Block>
    );
};
const styles = StyleSheet.create({
    filterTriggerText: {
        color: colors.blue[500] || '#007AFF', 
        fontWeight: '500', 
    },
    loadingContainer: {
        height: 250, 
        width: chartWidth, 
        justifyContent: 'center',
        alignItems: 'center',
    },
    chartContainer: {
        width: '100%', 
    },
    chartStyle: {
        alignSelf: 'center',
        paddingRight: spacing.iii, 
    }
});

export default TopSellingProductsChart;