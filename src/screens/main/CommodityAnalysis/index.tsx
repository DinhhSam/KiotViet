import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { useAppSelector } from '@hooks'; // ✅ Đảm bảo bạn đã có hook này

import EndOfDayReportTable from './components/CommodityByDateTable'; 
import CommodityByDateGiaTriKho from './components/CommodityByDateGiaTriKho';
import CommodityByDateLoiNhuan from './components/CommodityByDateLoiNhuan';
import CommodityByDateXuatNhapTon from './components/CommodityByDateXuatNhapTon';
import CommodityByDateXuatNhapTonChiTiet from './components/CommodityByDateXuatNhapTonChiTiet';
import EndOfDayReportTemplate from './components/CommodityReportTemplate';
import EndOfDayReportFilter from './components/CommodityModeFilter';
import CommodityByDateXuatHuy from './components/CommodityByDateXuatHuy';
import CommodityByDateNhanVienTheoBanHang from './components/CommodityByDateNhanVienTheoBanHang';
import CommodityByDateKhacHangTheoHangBan from './components/CommodityByDateKhachHangTheoHangBan';
import CommodityByDateNhaCungCapTheoNhapHang from './components/CommodityByDateNhaCungCapTheoNhapHang';

const EndOfDayReportScreen = () => {
  const [showFilter, setShowFilter] = useState(false); 
  const [selectedInterest, setSelectedInterest] = useState('Bán hàng'); 
  const [tableData, setTableData] = useState<any[]>([]);

  // ✅ Lấy thông tin người dùng từ Redux
  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch || 'THUAN TIN';

  const reportInfo = {
    createdAt: '',
    saleDate: '',
    paymentDate: '',
    branch: branchId, // ✅ dùng branchId động
  };

  const renderReportPage = () => {
    switch (selectedInterest) {
      case 'Bán hàng':
        return <EndOfDayReportTable onDataChange={setTableData} />;
      case 'Lợi nhuận':
        return <CommodityByDateLoiNhuan onDataChange={setTableData} />;
      case 'Giá trị kho':
        return <CommodityByDateGiaTriKho onDataChange={setTableData} />;
      case 'Xuất nhập tồn':
        return <CommodityByDateXuatNhapTon  onDataChange={setTableData} />;
      case 'Xuất nhập tồn chi tiết':
        return <CommodityByDateXuatNhapTonChiTiet onDataChange={setTableData} />;
      case 'Xuất hủy':
        return <CommodityByDateXuatHuy onDataChange={setTableData} />;
      case 'Nhân viên theo bán hàng':
        return <CommodityByDateNhanVienTheoBanHang onDataChange={setTableData} />;
      case 'Khách theo hàng bán':
        return <CommodityByDateKhacHangTheoHangBan  onDataChange={setTableData} />;
      case 'Nhà cung cấp theo nhập hàng':
        return <CommodityByDateNhaCungCapTheoNhapHang onDataChange={setTableData} />;
      default:
        return null;
    }
  };

  return (
    <Block className="flex-1 bg-white">
      {/* Header */}
      <Block className="flex-row items-center justify-between p-4 border-b border-gray-200">
        <Text className="text-lg font-bold">Báo cáo cuối ngày hàng hoá</Text>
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
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
        <EndOfDayReportTemplate reportInfo={reportInfo}>
          {renderReportPage()}
        </EndOfDayReportTemplate>
      </ScrollView>
    </Block>
  );
};

export default EndOfDayReportScreen;
