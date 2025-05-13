import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import EndOfDayReportTable from './components/EndOfDayReportTable'; 
import EndOfDayReportThuChi from './components/EndOfDayReportThuChi';
import EndOfDayReportHangHoa from './components/EndOfDayReportHangHoa';
import EndOfDayReportTongHop from './components/EndOfDayReportTongHop';
import EndOfDayReportTemplate from './components/EndOfDayReportTemplate';
import EndOfDayReportFilter from './components/EndOfDayReportFilter';
import { useAppSelector } from '@hooks'; // Đảm bảo bạn đã có hook để lấy thông tin từ Redux

const EndOfDayReportScreen = () => {
  const [showFilter, setShowFilter] = useState(false); 
  const [selectedInterest, setSelectedInterest] = useState('Bán hàng');
  const [pendingInterest, setPendingInterest] = useState('Bán hàng');
  const [tableData, setTableData] = useState<any[]>([]);
  const [filterValues, setFilterValues] = useState<any | null>(null);

  // Lấy thông tin người dùng từ Redux
  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch || 'THUAN TIN';  // Nếu không có chi nhánh, mặc định là 'THUAN TIN'

  const reportInfo = {
    createdAt: '',
    saleDate: '',
    paymentDate: '',
    branch: branchId, // Sử dụng chi nhánh từ authState
  };

  const handleFilterSubmit = (values: any) => {
    console.log('📌 Filter applied with:', values);
    setSelectedInterest(pendingInterest); // <-- Quan trọng
    setFilterValues(values);
    setShowFilter(false);
  };

  const renderReportPage = () => {
    const commonProps = {
      onDataChange: setTableData,
      filter: filterValues,
    };

    switch (selectedInterest) {
      case 'Bán hàng':
        return <EndOfDayReportTable {...commonProps} />;
      case 'Thu chi':
        return <EndOfDayReportThuChi {...commonProps} />;
      case 'Hàng hóa':
        return <EndOfDayReportHangHoa {...commonProps} />;
      case 'Tổng hợp':
        return <EndOfDayReportTongHop {...commonProps} />;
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
          onSubmit={handleFilterSubmit}
          interest={pendingInterest}
          onInterestChange={setPendingInterest}
        />
      )}

      {/* Nội dung */}
      <ScrollView contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
        <EndOfDayReportTemplate reportInfo={reportInfo}>
          {renderReportPage()}
        </EndOfDayReportTemplate>
      </ScrollView>

      {/* Nút xuất PDF */}
    </Block>
  );
};

export default EndOfDayReportScreen;
