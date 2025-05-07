import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import EndOfDayReportTable from './components/EndOfDayReportTable'; 
import EndOfDayReportThuChi from './components/EndOfDayReportThuChi';
import EndOfDayReportHangHoa from './components/EndOfDayReportHangHoa';
import EndOfDayReportTongHop from './components/EndOfDayReportTongHop';
import EndOfDayReportTemplate from './components/EndOfDayReportTemplate';
import ExportPDFButton from './components/ExportPDFButton';
import EndOfDayReportFilter from './components/EndOfDayReportFilter';

const EndOfDayReportScreen = () => {
  const [showFilter, setShowFilter] = useState(false); 
  const [selectedInterest, setSelectedInterest] = useState('Bán hàng'); 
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
      case 'Bán hàng':
        return <EndOfDayReportTable onDataChange={setTableData} />;
      case 'Thu chi':
        return <EndOfDayReportThuChi onDataChange={setTableData} />;
      case 'Hàng hóa':
        return <EndOfDayReportHangHoa onDataChange={setTableData} />;
      case 'Tổng hợp':
        return <EndOfDayReportTongHop onDataChange={setTableData} />;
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
