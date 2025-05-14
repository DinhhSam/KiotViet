import React from 'react';
import { Block, Text } from '@components';
import RevenuePieChartKHData from './componentsKH/RevenuePieChartKHData';

export const RevenuePieChart = () => {
  return (
    <Block className="bg-white rounded-lg shadow-md my-4 overflow-hidden">
      {/* Tiêu đề */}
      <Block className="items-center py-4 border-b border-gray-200 bg-gray-50">
        <Text type="semiBold16" className="text-gray-800 tracking-wide">
          TOP KHÁCH HÀNG MUA NHIỀU NHẤT
        </Text>
      </Block>

      {/* Nội dung */}
      <Block className="p-4 min-h-[300px]">
        <RevenuePieChartKHData />
      </Block>
    </Block>
  );
};
