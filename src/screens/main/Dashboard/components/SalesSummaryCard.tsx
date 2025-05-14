import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, Alert } from 'react-native';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { Block, Text } from '@components';
import KiotVietService from 'firebase/service/reports/main/KiotVietService';
import { useAppSelector } from '@hooks';

interface SummaryRowProps {
  icon: React.ReactNode;
  iconBgClass: string;
  value: string;
  valueColorClass: string;
  description1: string;
  description2: string;
}

const SummaryRow: React.FC<SummaryRowProps> = ({
  icon,
  iconBgClass,
  value,
  valueColorClass,
  description1,
  description2,
}) => {
  return (
    <Block className="flex-row items-center gap-3">
      <Block className={`size-10 rounded-full items-center justify-center ${iconBgClass}`}>
        <View>{icon}</View>
      </Block>

      <Block className="flex-1">
        {description1 ? (
          <Text type="regular12" className="text-black">{description1}</Text>
        ) : null}
        <Text type="bold18" className={valueColorClass}>{value}</Text>
        <Text type="regular12" className="text-gray-500">{description2}</Text>
      </Block>
    </Block>
  );
};

const SalesSummaryCard = () => {
  const [summary, setSummary] = useState<null | {
    totalSales: number;
    totalReturns: number;
    percentChangeVsYesterday: number;
    percentChangeVsLastMonth: number;
  }>(null);

  const [loading, setLoading] = useState<boolean>(true);

  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch || 'THUAN TIN';

  useEffect(() => {
    const fetchSalesData = async () => {
      setLoading(true);
      try {
        const result = await KiotVietService.getDailySalesSummary(new Date(), branchId);
        console.log('Kết quả bán hàng hôm nay:', result);
        setSummary(result);
      } catch (error: any) {
        Alert.alert('Lỗi', error?.message || 'Không lấy được dữ liệu');
      } finally {
        setLoading(false);
      }
    };

    fetchSalesData();
  }, [branchId]);

  if (loading) {
    return <ActivityIndicator size="large" color="#0000ff" />;
  }

  if (!summary) {
    return <Text className="text-center text-red-500">Không có dữ liệu</Text>;
  }

  return (
    <Block className="w-full bg-white p-4 rounded-lg shadow-md gap-y-5">
      <Text type="semiBold16" className="mb-1 text-gray-800">
        KẾT QUẢ BÁN HÀNG HÔM NAY
      </Text>

      <SummaryRow
        icon={<MaterialCommunityIcons name="currency-usd" size={20} color="white" />}
        iconBgClass="bg-blue-500"
        value={Number(summary.totalSales).toLocaleString() + 'đ'}
        valueColorClass="text-blue-500"
        description1="" // bạn có thể hiển thị số hóa đơn nếu cần
        description2="Doanh thu"
      />
      <SummaryRow
        icon={<MaterialCommunityIcons name="keyboard-return" size={20} color="white" />}
        iconBgClass="bg-orange-500"
        value={Number(summary.totalReturns || 0).toLocaleString() + 'đ'}
        valueColorClass="text-orange-500"
        description1=""
        description2="Trả hàng"
      />
      <SummaryRow
        icon={<Feather name="arrow-down" size={20} color="white" />}
        iconBgClass="bg-red-500"
        value={summary.percentChangeVsYesterday + '%'}
        valueColorClass="text-red-500"
        description1=""
        description2="So với hôm qua"
      />
      <SummaryRow
        icon={<Feather name="arrow-up" size={20} color="white" />}
        iconBgClass="bg-green-500"
        value={summary.percentChangeVsLastMonth + '%'}
        valueColorClass="text-green-500"
        description1=""
        description2="So với cùng kỳ tháng trước"
      />
    </Block>
  );
};

export default SalesSummaryCard;
