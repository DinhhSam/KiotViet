// src/screens/endofday/EndOfDayReportScreen.tsx

import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import EndOfDayReportTable from './components/EndOfDayReportTable';
import EndOfDayReportTemplate from './components/EndOfDayReportTemplate';
import ExportPDFButton from './components/ExportPDFButton';
import EndOfDayReportFilter from './components/EndOfDayReportFilter';

const EndOfDayReportScreen = () => {
  const [showFilter, setShowFilter] = useState(false);
  const [tableData, setTableData] = useState<any[]>([]);
  const reportInfo = {
    createdAt: '',
    saleDate: '',
    paymentDate: '',
    branch: 'THUAN TIN',
  };

  const handleExportPDF = () => {
    console.log('Export PDF với dữ liệu:', tableData);
  };

  return (
    <Block className="flex-1 bg-white">
      {/* Header */}
      <Block className="flex-row items-center justify-between p-4 border-b border-gray-200">
        <Text className="text-lg font-bold">Báo cáo Cuối Ngày</Text>
        <Text
          className="text-primary text-sm"
          onPress={() => setShowFilter(true)}
        >
          Bộ lọc
        </Text>
      </Block>

      {/* Bộ lọc */}
      {showFilter && (
        <EndOfDayReportFilter
          visible={showFilter}
          onClose={() => setShowFilter(false)}
          onSubmit={(values) => {
            console.log('Filter applied with:', values);
            setShowFilter(false);
          }}
        />
      )}

      {/* Nội dung */}
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <EndOfDayReportTemplate reportInfo={reportInfo}>
          {/* Bảng dữ liệu */}
          <EndOfDayReportTable onDataChange={setTableData} />

       
        </EndOfDayReportTemplate>
      </ScrollView>
      <ExportPDFButton
  reportInfo={reportInfo}
  tableData={tableData}
/>

    </Block>
  );
};

export default EndOfDayReportScreen;