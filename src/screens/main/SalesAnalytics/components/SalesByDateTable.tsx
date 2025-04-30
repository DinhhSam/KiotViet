import React, { useState, useEffect } from 'react';
import { Pressable } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { Table } from '@components/common/Table';

interface SalesByDateTableProps {
  onDataChange?: (data: any[]) => void;
}

const SalesByDateTable = ({ onDataChange }: SalesByDateTableProps) => {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const rawData = [
    {
      id: '30/04/2025',
      date: '30/04/2025',
      revenue: 7692500,
      refund: -698000,
      net: 6994500,
      details: [
        {
          code: 'HDO1745992405269',
          time: '30/04/2025 12:53',
          customer: 'GIAUI CHU KHOA',
          revenue: 120000,
        },
        {
          code: 'HD249491',
          time: '30/04/2025 12:26',
          customer: 'GIAUI ANH DIEN',
          revenue: 275000,
        },
      ],
    },
    {
      id: '29/04/2025',
      date: '29/04/2025',
      revenue: 36413500,
      refund: 0,
      net: 36413500,
      details: [],
    },
    {
      id: '28/04/2025',
      date: '28/04/2025',
      revenue: 40624000,
      refund: -310000,
      net: 40314000,
      details: [],
    },
  ];

  useEffect(() => {
    onDataChange?.(rawData);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formatCurrency = (val: number) =>
    val?.toLocaleString('vi-VN') ?? '-';

  const subColumns = [
    {
      key: 'code',
      title: 'Mã hóa đơn',
      render: (val: any) => (
        <Text className="text-sm text-blue-600 underline text-left" type={'regular12'}>{val}</Text>
      ),
    },
    {
      key: 'time',
      title: 'Thời gian',
      render: (val: any) => (
        <Text className="text-sm text-left" type={'regular12'}>{val}</Text>
      ),
    },
    {
      key: 'customer',
      title: 'Khách hàng',
      render: (val: any) => (
        <Text className="text-sm text-left" type={'regular12'}>{val}</Text>
      ),
    },
    {
      key: 'revenue',
      title: 'Doanh thu',
      render: (val: any) => (
        <Text className="text-sm text-right" type={'regular12'}>{formatCurrency(val)}</Text>
      ),
    },
  ];

  return (
    <Block className="bg-white p-4 rounded-md border border-gray-300">
      {/* Header */}
      <Block className="flex-row bg-blue-100 py-2 border-b border-gray-300">
        <Text className="flex-1 px-2 text-sm font-semibold" type={'regular12'}>Thời gian</Text>
        <Text className="w-[100px] text-right px-2 text-sm font-semibold" type={'regular12'}>Doanh thu</Text>
        <Text className="w-[100px] text-right px-2 text-sm font-semibold" type={'regular12'}>Giá trị trả</Text>
        <Text className="w-[110px] text-right px-2 text-sm font-semibold" type={'regular12'}>Doanh thu thuần</Text>
      </Block>

      {/* Rows */}
      {rawData.map((row) => (
        <React.Fragment key={row.id}>
          <Pressable
            onPress={() => setExpandedRow(prev => prev === row.id ? null : row.id)}
          >
            <Block className="flex-row py-2 border-b border-gray-200 bg-white">
              <Text className="flex-1 px-2 text-sm text-blue-600 underline" type={'regular12'}>
                {row.date}
              </Text>
              <Text className="w-[100px] text-right px-2 text-sm" type={'regular12'}>
                {formatCurrency(row.revenue)}
              </Text>
              <Text className="w-[100px] text-right px-2 text-sm text-red-500" type={'regular12'}>
                {formatCurrency(row.refund)}
              </Text>
              <Text className="w-[110px] text-right px-2 text-sm text-blue-700 font-semibold" type={'regular12'}>
                {formatCurrency(row.net)}
              </Text>
            </Block>
          </Pressable>

          {/* Bảng chi tiết nếu expand */}
          {expandedRow === row.id && row.details.length > 0 && (
            <Block className="bg-green-50 rounded px-2 pt-2 pb-3">
              <Table
                columns={subColumns}
                data={row.details}
                itemsPerPage={row.details.length}
                headerRowClassName="bg-green-200"
                headerCellClassName="text-xs font-bold px-2 py-2 text-left"
                rowClassName="border-b border-gray-200"
                cellClassName="px-2 py-2 text-sm"
              />
            </Block>
          )}
        </React.Fragment>
      ))}
    </Block>
  );
};

export default SalesByDateTable;
