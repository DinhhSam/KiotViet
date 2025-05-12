import React from 'react';
import { ScrollView } from 'react-native';
// import CommodityAnalysisHeader from './components/FinancialAnalysisHeader';
import CommodityReportTemplate from './components/FinancialReportTemplate';
import ExportCommodityPDFButton from './components/ExportFinancialPDFButton';

const CommodityAnalysis = () => {
  const reportInfo = {
    createdAt: '01/05/2025',
    fromDate: '29/04/2025',
    toDate: '01/05/2025',
    branch: 'THUẬN TÍN',
  };

  const reportData = {
    title: 'Tổng',
    rows: [
      { label: 'Doanh thu bán hàng (1)', value: '64,305,000' },
      { label: 'Giảm trừ Doanh thu (2 = 2.1+2.2)', value: '1,310,000' },
      { label: '  Chiết khấu hóa đơn (2.1)', value: '0' },
      { label: '  Giá trị hàng bán bị trả lại (2.2)', value: '1,310,000' },
      { label: 'Doanh thu thuần (3=1-2)', value: '62,995,000' },
      { label: 'Giá vốn hàng bán (4)', value: '48,101,925' },
      { label: 'Lợi nhuận gộp về bán hàng (5=3-4)', value: '14,893,075' },
      { label: 'Chi phí (6)', value: '0' },
      { label: '  Chi phí voucher', value: '0' },
      { label: '  Phí trả ĐTGH', value: '0' },
      { label: '  Xuất huỷ hàng hoá', value: '0' },
      { label: '  Giá trị thanh toán bằng điểm', value: '0' },
      { label: '  Chiết khấu thanh toán cho khách', value: '0' },
      { label: '  Chi trả lương NV', value: '0' },
      { label: 'Lợi nhuận từ hoạt động kinh doanh (7=5-6)', value: '14,893,075' },
      { label: 'Thu nhập khác (8)', value: '0' },
      { label: '  Phí trả hàng', value: '0' },
      { label: '  Chiết khấu thanh toán từ NCC', value: '0' },
      { label: 'Chi phí khác (9)', value: '0' },
      { label: 'Lợi nhuận thuần (10=(7+8)-9)', value: '14,893,075' },
    ],
  };

  return (
    <ScrollView className="bg-gray-100">
      {/* <CommodityAnalysisHeader /> */}

      <CommodityReportTemplate info={reportInfo} data={reportData} />

      <ExportCommodityPDFButton
        reportInfo={reportInfo}
        reportData={reportData}
      />
    </ScrollView>
  );
};

export default CommodityAnalysis;
