import React from 'react';
import { ScrollView } from 'react-native';
import CommodityReportTemplate from './components/FinancialReportTemplate';


const CommodityAnalysis = () => {

 

  return (
    <ScrollView className="bg-gray-100" showsVerticalScrollIndicator={false}>
      <CommodityReportTemplate />
    </ScrollView>
  );
};

export default CommodityAnalysis;
