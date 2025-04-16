import React from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { Block, Text } from '@components';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing } from '@themes';
import clsx from 'clsx';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';

// Interface và Data Sample 
interface Activity {
    id: string;
    type: 'inventory_check' | 'sale' | 'other';
    user: string;
    timestamp: Date;
    value?: number;
    actionText: string;
}
const sampleActivities: Activity[] = [
    { id: '1', type: 'inventory_check', user: 'Bùi Xuân Tú', timestamp: new Date(Date.now() - 14 * 60 * 1000), actionText: 'thực hiện kiểm hàng' },
    { id: '2', type: 'inventory_check', user: 'Bùi Xuân Tú', timestamp: new Date(Date.now() - 14 * 60 * 1000), actionText: 'thực hiện kiểm hàng' },
    { id: '3', type: 'inventory_check', user: 'Bùi Xuân Tú', timestamp: new Date(Date.now() - 16 * 60 * 1000), actionText: 'thực hiện kiểm hàng' },
    { id: '4', type: 'inventory_check', user: 'Bùi Xuân Tú', timestamp: new Date(Date.now() - 17 * 60 * 1000), actionText: 'thực hiện kiểm hàng' },
    { id: '5', type: 'sale', user: 'Bùi Xuân Tú', timestamp: new Date(Date.now() - 18 * 60 * 1000), value: 4185000, actionText: 'bán đơn hàng' },
    { id: '6', type: 'inventory_check', user: 'Bùi Xuân Tú', timestamp: new Date(Date.now() - 23 * 60 * 1000), actionText: 'thực hiện kiểm hàng' },
    { id: '7', type: 'sale', user: 'Bùi Xuân Tú', timestamp: new Date(Date.now() - 43 * 60 * 1000), value: 70000, actionText: 'bán đơn hàng' },
    { id: '8', type: 'sale', user: 'Bùi Xuân Tú', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), value: 3080000, actionText: 'bán đơn hàng' },
    { id: '9', type: 'sale', user: 'Bùi Xuân Tú', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), value: 55000, actionText: 'bán đơn hàng' },
    { id: '10', type: 'sale', user: 'Bùi Xuân Tú', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), value: 100000, actionText: 'bán đơn hàng' },
    { id: '11', type: 'inventory_check', user: 'Bùi Xuân Tú', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000 - 5 * 60 * 1000), actionText: 'thực hiện kiểm hàng' },
    { id: '12', type: 'inventory_check', user: 'Bùi Xuân Tú', timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000), actionText: 'thực hiện kiểm hàng' },
    { id: '13', type: 'sale', user: 'Người Khác', timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), value: 120000, actionText: 'bán đơn hàng' },
    { id: '14', type: 'inventory_check', user: 'Bùi Xuân Tú', timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000), actionText: 'thực hiện kiểm hàng' },
    { id: '15', type: 'sale', user: 'Bùi Xuân Tú', timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), value: 99000, actionText: 'bán đơn hàng' },
];
const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('vi-VN').format(value);
};
const formatRelativeTime = (date: Date) => {
    try {
        return formatDistanceToNow(date, { addSuffix: true, locale: vi });
    } catch (error) {
        console.error("Error formatting date:", date, error);
        return "Thời gian không xác định"; 
    }
};


interface ActivityItemProps {
    activity: Activity;
    isLast: boolean;
}

// ActivityItem Component
const ActivityItem: React.FC<ActivityItemProps> = ({ activity, isLast }) => {
    const { type, user, timestamp, value, actionText } = activity;

    let iconName: React.ComponentProps<typeof MaterialCommunityIcons>['name'] = 'help-circle';
    let iconColor = colors.black;
    let bgColor = 'bg-gray-400';

    if (type === 'inventory_check') {
        iconName = 'check'; iconColor = 'white'; bgColor = 'bg-green-500';
    } else if (type === 'sale') {
        iconName = 'receipt'; iconColor = 'white'; bgColor = 'bg-blue-500';
    }

    return (
        <Block className="flex-row pb-4">
            <Block className="items-center w-10 mr-2">
                <Block className={clsx("absolute top-0 h-[50%] w-px bg-gray-300")} style={{ left: '50%', transform: [{ translateX: -0.5 }] }} />
                {!isLast && (
                    <Block className="absolute bottom-0 h-[50%] w-px bg-gray-300" style={{ left: '50%', transform: [{ translateX: -0.5 }] }} />
                )}
                <Block className={clsx("w-7 h-7 rounded-full items-center justify-center z-10", bgColor)}>
                    <MaterialCommunityIcons name={iconName} size={spacing.xvi} color={iconColor} />
                </Block>
            </Block>
            <Block className="flex-1">
                <Text type="regular14" className="text-gray-800 leading-snug">
                    <Text type="medium14">{user}</Text>
                    <Text type="regular14"> vừa </Text>
                    <Text type="medium14" className="text-blue-600">{actionText}</Text>
                    {type === 'sale' && value !== undefined && (
                        <Text type="regular14"> với giá trị</Text>
                    )}
                </Text>
                {type === 'sale' && value !== undefined && (
                    <Text type="semiBold14" className="text-gray-800 mt-1">
                        {formatCurrency(value)}
                    </Text>
                )}
                {timestamp instanceof Date && !isNaN(timestamp.getTime()) ? (
                    <Text type="regular12" className="text-gray-500 mt-1">
                        {formatRelativeTime(timestamp)}
                    </Text>
                ) : (
                    <Text type="regular12" className="text-gray-500 mt-1">
                        Thời gian không hợp lệ
                    </Text>
                )}
            </Block>
        </Block>
    );
};



// RecentActivities Component 
interface RecentActivitiesProps {
    activities?: Activity[];
    title?: string;
    listMaxHeight?: number; 
}

export const RecentActivities: React.FC<RecentActivitiesProps> = ({
    activities = sampleActivities,
    title = "CÁC HOẠT ĐỘNG GẦN ĐÂY",
    listMaxHeight = 400, 
}) => {

    const renderActivityItem = ({ item, index }: { item: Activity, index: number }) => (
        <ActivityItem
            activity={item}
            isLast={index === (activities?.length ?? 0) - 1} 
        />
    );


    const keyExtractor = (item: Activity) => item.id;

    return (
        <Block className="bg-white p-4 rounded-lg shadow-md my-4">
            <Text type="semiBold16" className="mb-4 text-gray-800">{title}</Text>

          
            <FlatList
                data={activities}
                renderItem={renderActivityItem}
                keyExtractor={keyExtractor} 
                style={[styles.listContainer, { maxHeight: listMaxHeight }]} 
                nestedScrollEnabled={true} 
                showsVerticalScrollIndicator={false} 
                ListEmptyComponent={<Text type="regular14" className="text-center text-gray-500 italic">Chưa có hoạt động nào.</Text>} 
           
            />
           

        </Block>
    );
};


const styles = StyleSheet.create({
    listContainer: {
    }
});
