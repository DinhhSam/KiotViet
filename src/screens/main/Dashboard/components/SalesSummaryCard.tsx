import { Block, Text } from '@components';
import React from 'react';
import { View } from 'react-native'; 
import { MaterialCommunityIcons, Feather, FontAwesome } from '@expo/vector-icons';

interface SummaryRowProps {
  icon: React.ReactNode;
  iconBgClass: string; 
  value: string;
  valueColorClass: string; 
  description1: string; 
  description2: string; 
}

// Component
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
        <Block
          className={`size-10 rounded-full items-center justify-center ${iconBgClass}`}>
          <View>{icon}</View>
        </Block>
  
        <Block className="flex-1">
          {description1 ? (
            <Text type="regular12" className="text-black">
              {description1}
            </Text>
          ) : null}
          <Text type="bold18" className={`${valueColorClass}`}>
            {value}
          </Text>
          <Text type="regular12" className="text-gray-500">
            {description2}
          </Text>
        </Block>
      </Block>
    );
  };

// Component chính 
const SalesSummaryCard = () => {
  return (
    <Block className="w-full bg-white p-4 rounded-lg shadow-md gap-y-5">
      {/* Tiêu đề */}
      <Text type="semiBold16" className="mb-1 text-gray-800">
        KẾT QUẢ BÁN HÀNG HÔM NAY
      </Text>

      {/* Các dòng thông tin */}
      <SummaryRow
        icon={<MaterialCommunityIcons name="currency-usd" size={20} color="white" />} 
        iconBgClass="bg-blue-500"
        value="11,598,000"
        valueColorClass="text-blue-500"
        description1="21 Hóa đơn"
        description2="Doanh thu"
      />
      <SummaryRow
        icon={<MaterialCommunityIcons name="keyboard-return" size={20} color="white" />}
        iconBgClass="bg-orange-500"
        value="165,000"
        valueColorClass="text-orange-500"
        description1="1 phiếu"
        description2="Trả hàng"
      />
       <SummaryRow
        icon={<Feather name="arrow-down" size={20} color="white" />}
        iconBgClass="bg-red-500"
        value="-72.61%"
        valueColorClass="text-red-500"
        description1="" 
        description2="So với hôm qua"
      />
       <SummaryRow
        icon={<Feather name="arrow-up" size={20} color="white" />}
        iconBgClass="bg-green-500"
        value="12.05%"
        valueColorClass="text-green-500"
        description1="" 
        description2="So với cùng kỳ tháng trước"
      />
    </Block>
  );
};

export default SalesSummaryCard;