import React, { useState, useEffect, useMemo } from 'react';
import { ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { Table } from '@components/common/Table';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';

import { useAppSelector } from '@hooks';

interface EndOfDayReportHangHoaProps {
  onDataChange?: (data: any[]) => void;
}

const EndOfDayReportHangHoa = ({ onDataChange }: EndOfDayReportHangHoaProps) => {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [rawData, setRawData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Lấy branchId từ thông tin người dùng trong Redux
  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch;

  // Tính toán ngày hôm qua
  const getYesterdayDate = () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1); // Lùi lại một ngày
    return yesterday;
  };

  const startDate = new Date(getYesterdayDate().setHours(0, 0, 0, 0));  // Bắt đầu từ 00:00 ngày hôm qua
  const endDate = new Date(getYesterdayDate().setHours(23, 59, 59, 999)); // Kết thúc vào 23:59 ngày hôm qua

  // Giả sử bạn đã có dữ liệu trả về từ Firebase
  useEffect(() => {
    const data = [
      {
        netRevenue: -200000,
        productId: "FT7uorVUXRfGrQtYgIpf",
        productName: "xxxxxxx",
        returnQuantity: 4,
        returnValue: 400000,
        revenue: 200000,
        saleQuantity: 2,
      },
    ];

    // Lưu dữ liệu vào rawData
    setRawData(data);
  }, []);

  const formatCurrency = (val: number | undefined) => {
    if (typeof val !== 'number') return '-';
    return val.toLocaleString('vi-VN');
  };

  const transformData = useMemo(() => {
    const result: any[] = [];

    rawData.forEach((group) => {
      result.push({ ...group, isGroup: true });

      if (expandedRow === group.productId) {
        result.push({
          ...group,
          isChild: false, // Đây là hàng chính chứ không phải con
        });
      }
    });

    return result;
  }, [rawData, expandedRow]);

  const handleToggleRow = (row: any) => {
    if (row.isGroup) {
      setExpandedRow((prev) => (prev === row.productId ? null : row.productId));
    }
  };

  const columns = [
    {
      key: 'productId',
      title: 'Product ID',
      render: (val: any, row: any) => (
        <Pressable onPress={() => handleToggleRow(row)}>
          <Text className="text-sm font-semibold text-left" type={'regular12'}>
            {row.productId}
          </Text>
        </Pressable>
      ),
      width: 300,
    },
    {
      key: 'productName',
      title: 'Product Name',
      render: (val: any, row: any) => <Text className="text-sm text-center">{row.productName}</Text>,
    },
    {
      key: 'saleQuantity',
      title: 'Sale Quantity',
      render: (val: any, row: any) => <Text className="text-sm text-center">{row.saleQuantity}</Text>,
    },
    {
      key: 'revenue',
      title: 'Revenue',
      render: (val: any, row: any) => <Text className="text-sm text-center">{formatCurrency(row.revenue)}</Text>,
    },
    {
      key: 'returnQuantity',
      title: 'Return Quantity',
      render: (val: any, row: any) => <Text className="text-sm text-center">{row.returnQuantity}</Text>,
    },
    {
      key: 'returnValue',
      title: 'Return Value',
      render: (val: any, row: any) => <Text className="text-sm text-center">{formatCurrency(row.returnValue)}</Text>,
    },
    {
      key: 'netRevenue',
      title: 'Net Revenue',
      render: (val: any, row: any) => <Text className="text-sm text-center">{formatCurrency(row.netRevenue)}</Text>,
    },
  ];

  useEffect(() => {
    if (onDataChange) {
      const flatData: any[] = [];
      rawData.forEach((group) => {
        flatData.push({ ...group, isGroup: true });
        flatData.push({
          ...group,
          isGroup: true,
          isChild: false,
        });
      });
      onDataChange(flatData);
    }
  }, [rawData, onDataChange]);

  return (
    <Block className="flex-1 w-full">
      {loading && <ActivityIndicator size="large" color="#0000ff" />}
      {error && <Text className="text-center text-red-600">{error}</Text>}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ minWidth: 1500 }}>
        <Table
          columns={columns}
          data={transformData}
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

export default EndOfDayReportHangHoa;
