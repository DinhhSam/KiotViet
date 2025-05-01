import React from 'react';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';

interface EndOfDayReportTemplateProps {
  reportInfo: {
    createdAt?: string;
    saleDate?: string;
    paymentDate?: string;
    branch: string;
  };
  children: React.ReactNode;
}

const EndOfDayReportTemplate = ({ reportInfo, children }: EndOfDayReportTemplateProps) => {
  const getToday = () => {
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, '0');
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const yyyy = today.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  };

  const createdAt = reportInfo?.createdAt?.trim() ? reportInfo.createdAt : getToday();
  const saleDate = reportInfo?.saleDate?.trim() ? reportInfo.saleDate : getToday();
  const paymentDate = reportInfo?.paymentDate?.trim() ? reportInfo.paymentDate : getToday();
  const branch = reportInfo?.branch || '';

  return (
    <Block className="bg-white">
      <Block className="mb-4">
        <Text className="text-xs mb-1">Ngày lập: {createdAt}</Text>
        <Text className="text-xs mb-1">Ngày bán: {saleDate}</Text>
        <Text className="text-xs mb-1">Ngày thanh toán: {paymentDate}</Text>
        <Text className="text-xs mb-1">Chi nhánh: {branch}</Text>
      </Block>
      <Block className="items-center mb-4">
        <Text className="text-lg font-bold text-primary">Báo cáo cuối ngày về bán hàng</Text>
      </Block>
      <Block>
        {children}
      </Block>
    </Block>
  );
};

export default EndOfDayReportTemplate;
