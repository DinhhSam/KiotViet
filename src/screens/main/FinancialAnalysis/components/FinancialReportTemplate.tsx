import React from 'react';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';

interface ReportRow {
  label: string;
  value: string;
}

interface ReportData {
  title: string;
  rows: ReportRow[];
}

interface BusinessPerformanceReportTemplateProps {
  info: {
    fromDate?: string;
    toDate?: string;
    createdAt?: string;
    branch?: string;
  };
  data: ReportData;
}

const BusinessPerformanceReportTemplate = ({
  info,
  data,
}: BusinessPerformanceReportTemplateProps) => {
  const getToday = () => {
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, '0');
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const yyyy = today.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  };

  const createdAt = info?.createdAt?.trim() || getToday();
  const fromDate = info?.fromDate?.trim() || getToday();
  const toDate = info?.toDate?.trim() || getToday();
  const branch = info?.branch || '';

  return (
    <Block className="bg-white p-4 space-y-4">
      {/* Header */}
      <Block className="items-center">
        <Text className="text-xs mb-1">Ngày lập: {createdAt}</Text>
        <Text className="text-center font-bold">Báo cáo kết quả hoạt động kinh doanh</Text>
        <Text className="text-center text-xs">
          Từ ngày {fromDate} đến ngày {toDate}
        </Text>
        <Text className="text-center text-xs">{branch}</Text>
      </Block>

      {/* Table */}
      <Block className="border border-gray-300">
        {/* Header row */}
        <Block className="bg-blue-100 flex flex-row border-b border-gray-300">
          <Text className="w-3/4 px-2 py-1 font-semibold">Tổng</Text>
          <Text className="w-1/4 px-2 py-1 text-right font-semibold"> </Text>
        </Block>

        {/* Rows */}
        {data.rows.map((row, index) => (
          <Block
            key={index}
            className="flex flex-row border-b border-gray-200 last:border-b-0"
          >
            <Text className="w-3/4 px-2 py-1 text-sm">{row.label}</Text>
            <Text className="w-1/4 px-2 py-1 text-right text-sm">{row.value}</Text>
          </Block>
        ))}
      </Block>

      {/* Footer */}
      <Block className="items-center pt-4">
        <Text className="text-xs text-center">{branch}</Text>
      </Block>
    </Block>
  );
};

export default BusinessPerformanceReportTemplate;
