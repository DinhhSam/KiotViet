import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import EndOfDayReportTable from './components/OrderByDateTable'; 
import EndOfDayReportTemplate from './components/OrderReportTemplate';
import ExportPDFButton from './components/ExportOrderPDFButton';
import EndOfDayReportFilter from './components/OrderModeFilter';
import OrderByDateGiaoDich from './components/OrderByDateGiaoDich';
const EndOfDayReportScreen = () => {
  const [showFilter, setShowFilter] = useState(false); 
  const [selectedInterest, setSelectedInterest] = useState('Hàng hoá'); 
  const [tableData, setTableData] = useState<any[]>([]);
  
  const reportInfo = {
    createdAt: '',
    saleDate: '',
    paymentDate: '',
    branch: 'THUAN TIN',
  };

  // Hàm render báo cáo dựa trên mối quan tâm đã chọn
  const renderReportPage = () => {
    switch (selectedInterest) {
      case 'Hàng hoá':
        return <EndOfDayReportTable onDataChange={setTableData} />;
      case 'Giao dịch':
        return <OrderByDateGiaoDich onDataChange={setTableData} />;
      default:
        return null;
    }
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
            setSelectedInterest(values.interest);
            setShowFilter(false); 
          }}
        />
      )}

      {/* Nội dung */}
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <EndOfDayReportTemplate reportInfo={reportInfo}>
          {renderReportPage()}
        </EndOfDayReportTemplate>
      </ScrollView>

      {/* Nút xuất PDF chỉ xuất dữ liệu của trang hiện tại */}
      <ExportPDFButton
        reportInfo={reportInfo}
        tableData={tableData}  // Truyền dữ liệu của báo cáo hiện tại (dựa trên mối quan tâm)
        selectedInterest={selectedInterest} // Thêm selectedInterest vào đây
      />
    </Block>
  );
};

export default EndOfDayReportScreen;
