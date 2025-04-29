import React, { useState, useEffect } from 'react';
import { ScrollView, Pressable } from 'react-native';
import { Table } from '@components/common/Table';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';

interface EndOfDayReportTableProps {
  onDataChange?: (data: any[]) => void;
}

const EndOfDayReportTable = ({ onDataChange }: EndOfDayReportTableProps) => {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const rawData = [
    {
      id: 'invoice',
      label: 'Hóa đơn',
      time: '-',
      quantity: 258.8,
      revenue: 29593000,
      otherIncome: 0,
      vat: 0,
      returnFee: 0,
      netRevenue: 25637000,
      details: [
        {
          code: 'HD249381.01',
          time: '09:18',
          quantity: 5,
          revenue: 720000,
          vat: 0,
          net: 575000,
        },
        {
          code: 'HD249380',
          time: '09:11',
          quantity: 5,
          revenue: 1375000,
          vat: 0,
          net: 1375000,
        },
      ],
    },
    {
      id: 'return',
      label: 'Trả hàng',
      time: '-',
      quantity: 1,
      revenue: -165000,
      otherIncome: 0,
      vat: 0,
      returnFee: 0,
      netRevenue: -165000,
      details: [
        {
          code: 'HD249379',
          time: '09:10',
          quantity: 1,
          revenue: -165000,
          vat: 0,
          net: -165000,
        },
      ],
    },
  ];

  const formatCurrency = (val: number) => {
    if (typeof val !== 'number') return '-';
    return val.toLocaleString('vi-VN');
  };

  const transformData = () => {
    const result: any[] = [];

    rawData.forEach((group) => {
      result.push({ ...group, isGroup: true });

      if (expandedRow === group.id) {
        group.details.forEach((detail) => {
          result.push({
            ...detail,
            parentId: group.id,
            isChild: true,
          });
        });
      }
    });

    return result;
  };

  const handleToggleRow = (row: any) => {
    if (row.isGroup) {
      setExpandedRow((prev) => (prev === row.id ? null : row.id));
    }
  };

  const columns = [
    {
      key: 'label',
      title: 'Loại',
      render: (val: any, row: any) => {
        if (row.isGroup) {
          return (
            <Pressable onPress={() => handleToggleRow(row)}>
              <Text className="text-sm font-semibold text-left" type={'regular12'}>{row.label}</Text>
            </Pressable>
          );
        }
        if (row.isChild) {
          return (
            <Text className="text-sm text-blue-600 text-left" type={'regular12'}>{row.code}</Text>
          );
        }
        return <Text className="text-sm text-left" type={'regular12'}>{val}</Text>;
      },
    },
    {
      key: 'time',
      title: 'Thời gian',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{row.time || '-'}</Text>
      ),
    },
    {
      key: 'quantity',
      title: 'SL',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{row.quantity ?? '-'}</Text>
      ),
    },
    {
      key: 'revenue',
      title: 'Doanh thu',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{formatCurrency(row.revenue)}</Text>
      ),
    },
    {
      key: 'otherIncome',
      title: 'Thu khác',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{row.otherIncome !== undefined ? formatCurrency(row.otherIncome) : '-'}</Text>
      ),
    },
    {
      key: 'vat',
      title: 'VAT',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{formatCurrency(row.vat)}</Text>
      ),
    },
    {
      key: 'returnFee',
      title: 'Phí trả',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{row.returnFee !== undefined ? formatCurrency(row.returnFee) : '-'}</Text>
      ),
    },
    {
      key: 'netRevenue',
      title: 'Thực thu',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{formatCurrency(row.netRevenue || row.net)}</Text>
      ),
    },
  ];

  // Gửi dữ liệu ra ngoài cho Export
  useEffect(() => {
    if (onDataChange) {
      const flatData: any[] = [];
      rawData.forEach((group) => {
        flatData.push({ ...group, isGroup: true });
        group.details.forEach((detail) => {
          flatData.push({
            ...detail,
            parentId: group.id,
            isChild: true,
          });
        });
      });
      onDataChange(flatData);
    }
  }, []);
  
  return (
    <Block className="flex-1 w-full">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ minWidth: 1000 }}>
        <Table
          columns={columns}
          data={transformData()}
          itemsPerPage={10}
          containerClassName="min-w-[700]"
          headerRowClassName="bg-gray-100 border-b border-gray-300"
          headerCellClassName="text-sm font-semibold px-4 py-3 text-center whitespace-nowrap"
          rowClassName="bg-white border-b border-gray-200"
          cellClassName="text-sm px-4 py-3 text-center whitespace-nowrap"
        />
      </ScrollView>
    </Block>
  );
};

export default EndOfDayReportTable;
