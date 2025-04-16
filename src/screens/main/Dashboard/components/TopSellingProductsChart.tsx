import React from 'react'; 
import { Dimensions, TouchableOpacity } from 'react-native'; 
import { BarChart } from 'react-native-chart-kit';
import { AbstractChartConfig } from 'react-native-chart-kit/dist/AbstractChart';
import { BarChartProps } from 'react-native-chart-kit/dist/BarChart';
import { ChartData } from 'react-native-chart-kit/dist/HelperTypes'; 
import { MaterialIcons } from '@expo/vector-icons';


import { Block, Text } from '@components'; 

const screenWidth = Dimensions.get('window').width;

// Interface props 
interface TopSellingProductsChartProps {
    title?: string;
    width?: number;
    height?: number;
    chartConfig?: AbstractChartConfig;
    barChartProps?: Omit<BarChartProps, 'data' | 'width' | 'height' | 'chartConfig'>;
    onSortFilterPress?: () => void;
    onTimeRangeFilterPress?: () => void;
    currentSortFilter?: string;
    currentTimeFilter?: string;
}

// Dữ liệu mẫu
const sampleChartData: ChartData = {
    labels: ['B.keo', 'Dây cốt', 'D.sun', 'K-Bomb', 'V7 C.Đỏ', '15-5 B', 'Vua rầy', 'Diệt rầy', '15-5 Đ', 'Ammeri'],
    datasets: [{
        data: [120, 85, 80, 75, 55, 50, 40, 35, 33, 30],
    }],
};

const TopSellingProductsChart: React.FC<TopSellingProductsChartProps> = ({
    title = 'TOP 10 HÀNG HÓA BÁN CHẠY',
    width = screenWidth * 0.8, 
    height = 250,
    chartConfig,
    barChartProps,
    onSortFilterPress,
    onTimeRangeFilterPress,
    currentSortFilter = 'Theo số lượng',
    currentTimeFilter = '7 ngày qua',
}) => {

    const baseBlueColor = `rgba(0, 122, 255`;
    const filterTextBlue = '#007AFF';

    const defaultChartConfig: AbstractChartConfig = {
        backgroundColor: '#ffffff',
        backgroundGradientFrom: '#ffffff',
        backgroundGradientTo: '#ffffff',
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
            stroke: "#e0e0e0",
            strokeWidth: 0.5
        },
        fillShadowGradientOpacity: 0,
        fillShadowGradientFrom: `${baseBlueColor}, 1)`,
        fillShadowGradientTo: `${baseBlueColor}, 1)`,
        fillShadowGradientFromOpacity: 1, 
        fillShadowGradientToOpacity: 0,     
        
    };

    const finalChartConfig = { ...defaultChartConfig, ...chartConfig };

    const renderFilters = () => (
        <Block className="flex-row justify-between w-[90%] mb-3">
            <TouchableOpacity
                className="flex-row items-center p-1 rounded"
                onPress={onSortFilterPress}
            >
                <Text type="medium14" className="text-blue-500 mr-1">
                    {currentSortFilter}
                </Text>
                <MaterialIcons name="keyboard-arrow-down" size={18} color={filterTextBlue} />
            </TouchableOpacity>
            <TouchableOpacity
                className="flex-row items-center p-1 rounded"
                onPress={onTimeRangeFilterPress}
            >
                <Text type="medium14" className="text-blue-500 mr-1">
                    {currentTimeFilter}
                </Text>
                <MaterialIcons name="keyboard-arrow-down" size={18} color={filterTextBlue} />
            </TouchableOpacity>
        </Block>
    );

    return (
        <Block className="bg-white items-center py-4 px-1 rounded-lg my-2 shadow">
            <Text type="semiBold16" className="mb-1 text-gray-800">{`${title} (${currentTimeFilter})`}</Text>
            {renderFilters()}
            <BarChart
                data={sampleChartData}
                width={width} 
                height={height}
                chartConfig={finalChartConfig}
                yAxisLabel=""
                yAxisSuffix=""
                fromZero={true}
                showValuesOnTopOfBars={true}
                verticalLabelRotation={-30}
                showBarTops={false}
                withInnerLines={true}
                style={{ paddingRight: 25 }} 
                {...barChartProps}
            />
        </Block>
    );
};

export default TopSellingProductsChart;