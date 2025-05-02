import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import CommodityAnalysisHeader from './components/CommodityAnalysisHeader';
import CommodityByProductTable from './components/CommodityByDateTable';
import CommodityReportTemplate from './components/CommodityReportTemplate';
import ExportCommodityPDFButton from './components/ExportCommodityPDFButton';

const CommodityAnalysis = () => {
  const [tableData, setTableData] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null); 
  const reportInfo = {
    createdAt: '01/05/2025',
    fromDate: '29/04/2025',
    toDate: '01/05/2025',
    branch: 'THUẬN TÍN',
  };

  return (
    <ScrollView className="bg-gray-100">
      <CommodityAnalysisHeader />

      <CommodityReportTemplate info={reportInfo}>
        <CommodityByProductTable
          onDataChange={(data) => setTableData(data)}
          onStateChange={({ selectedProduct }) => setSelectedProduct(selectedProduct)}
        />
      </CommodityReportTemplate>

      <ExportCommodityPDFButton
        data={tableData}
        reportInfo={reportInfo}
        selectedProduct={selectedProduct} 
      />
    </ScrollView>
  );
};

export default CommodityAnalysis;
