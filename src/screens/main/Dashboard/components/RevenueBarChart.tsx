import React, { useState } from 'react';
import { Block, Text, Ripple } from '@components';
import clsx from 'clsx';
import RevenueByDay from './componentsDTT2/RevenueByDay';
import RevenueByHour from './componentsDTT2/RevenueByHour';
import RevenueByWeek from './componentsDTT2/RevenueByWeek';

type ActiveTab = 'day' | 'hour' | 'week';

export const RevenueBarChart = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('day');

  const handleTabPress = (tab: ActiveTab) => {
    if (tab === activeTab) return;
    setActiveTab(tab);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'day':
        return <RevenueByDay />;
      case 'hour':
        return <RevenueByHour />;
      case 'week':
        return <RevenueByWeek />;
      default:
        return null;
    }
  };

  return (
    <Block className="bg-white rounded-lg shadow-md my-4 overflow-hidden">
      {/* Tiêu đề DOANH THU THUẦN */}
      <Block className="items-center py-4 border-b border-gray-200 bg-gray-50">
        <Text type="semiBold16" className="text-gray-800 tracking-wide">
          DOANH THU THUẦN
        </Text>
      </Block>

      {/* Tabs */}
      <Block className="flex-row border-b border-gray-200 px-4 pt-3">
        <Ripple
          onTap={() => handleTabPress('day')}
          className={clsx(
            "py-2 px-4 items-center",
            activeTab === 'day' && "border-b-2 border-blue-600"
          )}
        >
          <Text className={clsx(activeTab === 'day' ? "text-blue-600" : "text-gray-500")}>
            Theo ngày
          </Text>
        </Ripple>
        <Ripple
          onTap={() => handleTabPress('hour')}
          className={clsx(
            "py-2 px-4 items-center",
            activeTab === 'hour' && "border-b-2 border-blue-600"
          )}
        >
          <Text className={clsx(activeTab === 'hour' ? "text-blue-600" : "text-gray-500")}>
            Theo giờ
          </Text>
        </Ripple>
        <Ripple
          onTap={() => handleTabPress('week')}
          className={clsx(
            "py-2 px-4 items-center",
            activeTab === 'week' && "border-b-2 border-blue-600"
          )}
        >
          <Text className={clsx(activeTab === 'week' ? "text-blue-600" : "text-gray-500")}>
            Theo tuần
          </Text>
        </Ripple>
      </Block>

      {/* Nội dung tab hiện tại */}
      <Block className="p-4 min-h-[300px]">
        {renderContent()}
      </Block>
    </Block>
  );
};
