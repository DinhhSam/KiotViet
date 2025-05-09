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
import EndOfDayReportFilter from './components/SaleModeFilter';
import { useAppSelector } from '@hooks';
const EndOfDayReportScreen = () => {
  const [showFilter, setShowFilter] = useState(false); 
  const [selectedInterest, setSelectedInterest] = useState('Thời gian'); 
  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch || 'branch10';
  const reportInfo = {
    createdAt: '',
    saleDate: '',
    paymentDate: '',
    branch: branchId,
  };

  // Hàm render báo cáo dựa trên mối quan tâm đã chọn
  const renderReportPage = () => {
    switch (selectedInterest) {
      case 'Thời gian':
        return <EndOfDayReportTable  />;
      case 'Lợi nhuận':
        return <SalesByDateLoiNhuan  />;
      case 'Giảm giá HĐ':
        return <SalesByDateGiamGiaHD />;
      case 'Trả hàng':
        return <SalesByDateTraHang />;
      case 'Nhân viên':
        return <SalesByDateNhanVien  />;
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
      <ScrollView contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
        <EndOfDayReportTemplate reportInfo={reportInfo}>
          {renderReportPage()}
        </EndOfDayReportTemplate>
      </ScrollView>

    </Block>
  );
};

export default EndOfDayReportScreen;
