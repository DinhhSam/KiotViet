import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import EndOfDayReportTable from './components/SalesByDateTable'; 
import SalesByDateLoiNhuan from './components/SalesByDateLoiNhuan';
import SalesByDateGiamGiaHD from './components/SalesByDateGiamGiaHD';
import SalesByDateTraHang from './components/SalesByDateTraHang';
import SalesByDateNhanVien from './components/SalesByDateNhanVien';
import EndOfDayReportTemplate from './components/SalesReportTemplate';
import ExportPDFButton from './components/ExportSalesPDFButton';
import EndOfDayReportFilter from './components/SaleModeFilter';

const EndOfDayReportScreen = () => {
  const [showFilter, setShowFilter] = useState(false); 
  const [selectedInterest, setSelectedInterest] = useState('Thời gian'); 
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
      case 'Thời gian':
        return <EndOfDayReportTable onDataChange={setTableData} />;
      case 'Lợi nhuận':
        return <SalesByDateLoiNhuan onDataChange={setTableData} />;
      case 'Giảm giá HĐ':
        return <SalesByDateGiamGiaHD onDataChange={setTableData} />;
      case 'Trả hàng':
        return <SalesByDateTraHang onDataChange={setTableData} />;
      case 'Nhân viên':
        return <SalesByDateNhanVien onDataChange={setTableData} />;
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
