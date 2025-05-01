import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import SalesAnalyticsHeader from './components/SalesAnalyticsHeader';
import SalesByDateTable from './components/SalesByDateTable';
import SalesReportTemplate from './components/SalesReportTemplate';
import ExportSalesPDFButton from './components/ExportSalesPDFButton';


const SalesAnalyticsScreen = () => {
  const [tableData, setTableData] = useState<any[]>([]); // để lưu rawData


  const reportInfo = {
    createdAt: '01/05/2025',
    fromDate: '29/04/2025',
    toDate: '01/05/2025',
    branch: 'THUẬN TÍN',
  };

  return (
    <ScrollView className="bg-gray-100">
      <SalesAnalyticsHeader />

      <SalesReportTemplate info={reportInfo}>
        <SalesByDateTable onDataChange={(data) => setTableData(data)} />
      </SalesReportTemplate>

      <ExportSalesPDFButton data={tableData} reportInfo={reportInfo} />
    </ScrollView>
  );
};

export default SalesAnalyticsScreen;
