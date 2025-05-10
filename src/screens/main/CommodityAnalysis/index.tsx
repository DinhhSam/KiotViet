import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import EndOfDayReportTable from './components/CommodityByDateTable'; 
import CommodityByDateGiaTriKho from './components/CommodityByDateGiaTriKho';
import CommodityByDateLoiNhuan from './components/CommodityByDateLoiNhuan';
import CommodityByDateXuatNhapTon from './components/CommodityByDateXuatNhapTon';
import CommodityByDateXuatNhapTonChiTiet from './components/CommodityByDateXuatNhapTonChiTiet';
import EndOfDayReportTemplate from './components/CommodityReportTemplate';
import ExportPDFButton from './components/ExportCommodityPDFButton';
import EndOfDayReportFilter from './components/CommodityModeFilter';
import Featureln from '../../../components/common/FeatureInProgress';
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
      case 'Lợi nhuận':
        return <CommodityByDateLoiNhuan onDataChange={setTableData} />;
      case 'Giá trị kho':
        return <CommodityByDateGiaTriKho onDataChange={setTableData} />;
      case 'Xuất nhập tồn':
        return <CommodityByDateXuatNhapTon onDataChange={setTableData} />;
      case 'Xuất nhập tồn chi tiết':
        return <CommodityByDateXuatNhapTonChiTiet onDataChange={setTableData} />;
      default:
        return null;
    }
  };

  return (
    <Featureln />
    // <Block className="flex-1 bg-white">
    //   {/* Header */}
    //   <Block className="flex-row items-center justify-between p-4 border-b border-gray-200">
    //     <Text className="text-lg font-bold">Báo cáo Cuối Ngày</Text>
    //     <Text
    //       className="text-primary text-sm"
    //       onPress={() => setShowFilter(true)} 
    //     >
    //       Bộ lọc
    //     </Text>
    //   </Block>

    //   {/* Bộ lọc */}
    //   {showFilter && (
    //     <EndOfDayReportFilter
    //       visible={showFilter}
    //       onClose={() => setShowFilter(false)} 
    //       onSubmit={(values) => {
    //         console.log('Filter applied with:', values);
    //         setSelectedInterest(values.interest);
    //         setShowFilter(false); 
    //       }}
    //     />
    //   )}

    //   {/* Nội dung */}
    //   <ScrollView contentContainerStyle={{ padding: 16 }}>
    //     <EndOfDayReportTemplate reportInfo={reportInfo}>
    //       {renderReportPage()}
    //     </EndOfDayReportTemplate>
    //   </ScrollView>

    //   {/* Nút xuất PDF chỉ xuất dữ liệu của trang hiện tại */}
    //   <ExportPDFButton
    //     reportInfo={reportInfo}
    //     tableData={tableData}  // Truyền dữ liệu của báo cáo hiện tại (dựa trên mối quan tâm)
    //     selectedInterest={selectedInterest} // Thêm selectedInterest vào đây
    //   />
    // </Block>
  );
};

export default EndOfDayReportScreen;
