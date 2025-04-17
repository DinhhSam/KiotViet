import { setLoginStatus } from '@reduxs';
import { requestOpenDrawer } from '@services/NavigationService';
import { Button, ScrollView, View  } from 'react-native';
import React from 'react';
import { useAppDispatch } from '@hooks';
import { Container, Block } from '@components';
import SalesSummaryCard from './components/SalesSummaryCard';
import { RevenueBarChart } from './components/RevenueBarChart';
import { RevenuePieChart } from './components/RevenuePieChart'; 
import TopSellingProductsChart from './components/TopSellingProductsChart';
import { RecentActivities } from './components/RecentActivities';

export const Dashboard = () => {
  const dispatch = useAppDispatch();

  return (
    <Container className="bg-gray-200">
      {/* Thêm Block này để đặt màu nền */}
      <Block className="flex-1 bg-gray-300">
        <ScrollView showsVerticalScrollIndicator={false}  contentContainerClassName="p-4 gap-4">
          {/* kết quả bán hàng hôm nay */}
          <SalesSummaryCard />
          {/* biểu đồ cột */}
          <RevenueBarChart />
          {/* Biều đồ tròn */}
          <RevenuePieChart />
          <TopSellingProductsChart/>
          <RecentActivities />
        </ScrollView>
      </Block>
    </Container >

  );
};
