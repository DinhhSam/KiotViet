import React, { useState } from 'react';
import { ScrollView } from 'react-native';

import OrderAnalysisHeader from './components/OrderAnalysisHeader';
import OrderByDateTable from './components/OrderByDateTable';
import OrderReportTemplate from './components/OrderReportTemplate';
import ExportOrderPDFButton from './components/ExportOrderPDFButton';

const OrderAnalysisScreen = () => {
  const [tableData, setTableData] = useState<any[]>([]); // Nhận data từ bảng

  const reportInfo = {
    createdAt: '01/05/2025',
    fromDate: '29/04/2025',
    toDate: '01/05/2025',
    branch: 'THUẬN TÍN',
  };

  return (
    <ScrollView className="bg-gray-100">
      <OrderAnalysisHeader />

      <OrderReportTemplate info={reportInfo}>
        <OrderByDateTable onDataChange={setTableData} />
      </OrderReportTemplate>

      <ExportOrderPDFButton data={tableData} reportInfo={reportInfo} />

    </ScrollView>
    
  );
};

export default OrderAnalysisScreen;
