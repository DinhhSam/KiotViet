import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import CustomerByDateTable from './components/CustomerByDateTable'; 
import CustomerReportTemplate from './components/CustomerReportTemplate';
import CustomerModeFilter from './components/CustomerModeFilter';
import CustomerByDateLoiNhuan from './components/CustomerByDateLoiNhuan';
import CustomerByDateCongNo from './components/CustomerByDateCongNo';
import CustomerByDateHangHoaTheoKH from './components/CustomerByDateHangHoaTheoKH';
import { useAppSelector } from '@hooks'; // Đảm bảo bạn đã có hook để lấy thông tin từ Redux

const CustomerAnalysis = () => {
  const [showFilter, setShowFilter] = useState(false); 
  const [selectedInterest, setSelectedInterest] = useState('Bán hàng'); 
  const [tableData, setTableData] = useState<any[]>([]);
  
  // Lấy thông tin người dùng từ Redux
  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch || 'THUAN TIN';  // Nếu không có chi nhánh, mặc định là 'THUAN TIN'

  // Cập nhật reportInfo với thông tin lấy từ authState
  const reportInfo = {
    createdAt: '',
    saleDate: '',
    paymentDate: '',
    branch: branchId, // Sử dụng chi nhánh từ authState
  };

  // Hàm render báo cáo dựa trên mối quan tâm đã chọn
  const renderReportPage = () => {
    switch (selectedInterest) {
      case 'Bán hàng':
        return <CustomerByDateTable />;
      case 'Lợi nhuận':
        return <CustomerByDateLoiNhuan />;
      case 'Công nợ':
        return <CustomerByDateCongNo />;
      case 'Hàng bán theo khách hàng':
        return <CustomerByDateHangHoaTheoKH />;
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
        <CustomerModeFilter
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
        <CustomerReportTemplate reportInfo={reportInfo}>
          {renderReportPage()}
        </CustomerReportTemplate>
      </ScrollView>
    </Block>
  );
};

export default CustomerAnalysis;
