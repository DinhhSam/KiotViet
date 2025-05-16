import React from 'react';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';

interface CommodityReportTemplateProps {
  reportInfo: {
    fromDate?: string;
    toDate?: string;
    createdAt?: string;
    branch?: string;
  };
  children: React.ReactNode;
}

const CommodityReportTemplate = ({ reportInfo, children }: CommodityReportTemplateProps) => {
  const getToday = () => {
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, '0');
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const yyyy = today.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  };

  const createdAt = reportInfo?.createdAt?.trim() || getToday();
  const fromDate = reportInfo?.fromDate?.trim() || getToday();
  const toDate = reportInfo?.toDate?.trim() || getToday();
  const branch = reportInfo?.branch || '';

  return (
    <Block className="bg-white">
      <Block className="items-center mb-4">
        <Text className="text-xs mb-1">Ngày lập báo cáo: {createdAt}</Text>
        <Text className="text-xs mb-1">Từ ngày: {fromDate}</Text>
        <Text className="text-xs mb-1">Đến ngày: {toDate}</Text>
        <Text className="text-xs mb-1">Chi nhánh: {branch}</Text>
      </Block>
      <Block className="items-center mb-4">
        <Text className="text-lg font-bold text-primary">BÁO CÁO THỐNG KÊ KHÁCH HÀNG</Text>
      </Block>
      <Block>{children}</Block>
    </Block>
  );
};

export default CommodityReportTemplate;
