import React, { useState } from 'react';
import { Block, Text, Ripple } from '@components';
import clsx from 'clsx';
import TopSellingProductsChartSL from './componentsTOP10/TopSellingProductsChartSL';
import TopSellingProductsChartDT from './componentsTOP10/TopSellingProductsChartDT';

type ActiveTab = 'Số lượng' | 'Doanh thu';

export const TopSellingProductsChart = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('Số lượng');

  const handleTabPress = (tab: ActiveTab) => {
    if (tab === activeTab) return;
    setActiveTab(tab);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'Số lượng':
        return <TopSellingProductsChartSL />; // Hoặc component hiển thị dữ liệu theo số lượng
      case 'Doanh thu':
        return <TopSellingProductsChartDT />; // Hoặc component hiển thị dữ liệu theo doanh thu
      default:
        return null;
    }
  };

  return (
    <Block className="bg-white rounded-lg shadow-md my-4 overflow-hidden">
      {/* Tiêu đề */}
      <Block className="items-center py-4 border-b border-gray-200 bg-gray-50">
        <Text type="semiBold16" className="text-gray-800 tracking-wide">
          TOP 10 SẢN PHẨM BÁN CHẠY NHẤT
        </Text>
      </Block>

      {/* Tabs */}
      <Block className="flex-row border-b border-gray-200 px-4 pt-3">
        <Ripple
          onTap={() => handleTabPress('Số lượng')}
          className={clsx(
            "py-2 px-4 items-center",
            activeTab === 'Số lượng' && "border-b-2 border-blue-600"
          )}
        >
          <Text className={clsx(activeTab === 'Số lượng' ? "text-blue-600" : "text-gray-500")}>
            Số lượng
          </Text>
        </Ripple>
        <Ripple
          onTap={() => handleTabPress('Doanh thu')}
          className={clsx(
            "py-2 px-4 items-center",
            activeTab === 'Doanh thu' && "border-b-2 border-blue-600"
          )}
        >
          <Text className={clsx(activeTab === 'Doanh thu' ? "text-blue-600" : "text-gray-500")}>
            Doanh thu
          </Text>
        </Ripple>
      </Block>

      {/* Nội dung tab hiện tại */}
      <Block  className="p-4 min-h-[300px]">
        {renderContent()}
      </Block>
    </Block>
  );
};
