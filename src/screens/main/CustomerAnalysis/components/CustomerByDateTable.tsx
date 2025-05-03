import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { ScrollView, View, TouchableOpacity } from 'react-native';
import { Text } from '@components/base/Text';
import { Table } from '@components/common/Table';

type Props = {
  onDataChange?: (data: any[]) => void;
  onStateChange?: (state: { selectedCustomer: any }) => void;
};

const CustomerRevenueTable = ({ onDataChange, onStateChange }: Props) => {
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);

  const formatCurrency = (value: number) => value.toLocaleString('vi-VN');

  const data = [
    {
      id: 'KH001',
      name: 'Nguyễn Văn A',
      revenue: 12371000,
      returnValue: 0,
      netRevenue: 12371000,
    },
    {
      id: 'KH002',
      name: 'Nguyễn Văn A',
      revenue: 12371000,
      returnValue: 0,
      netRevenue: 12371000,
    },
    {
      id: 'KH003',
      name: 'Nguyễn Văn A',
      revenue: 12371000,
      returnValue: 0,
      netRevenue: 12371000,
    },
  ];

  const detailData = [
    {
      transactionId: 'HD249560',
      time: '02/05/2025 07:18',
      revenue: 11050000,
    },
    {
      transactionId: 'HD249436',
      time: '29/04/2025 17:14',
      revenue: 1321000,
    },
  ];

  useEffect(() => {
    if (onDataChange) {
      onDataChange(selectedCustomer ? detailData : data);
    }
    if (onStateChange) {
      onStateChange({ selectedCustomer });
    }
  }, [selectedCustomer]);

  const handleRowPress = useCallback((customer: any) => {
    setSelectedCustomer(customer);
  }, []);

  const columns = useMemo(
    () => [
      {
        key: 'id',
        title: 'Mã KH',
        render: (val: any, row: any) => (
          <TouchableOpacity onPress={() => handleRowPress(row)}>
            <Text
              type="regular12"
              style={{
                color: '#2563eb',
                fontWeight: '600',
                textDecorationLine: 'underline',
              }}
            >
              {val}
            </Text>
          </TouchableOpacity>
        ),
      },
      { key: 'name', title: 'Khách hàng', render: (val: any) => <Text type="regular12">{val}</Text> },
      {
        key: 'revenue',
        title: 'Doanh thu',
        render: (val: any) => (
          <Text type="regular12" style={{ textAlign: 'right' }}>
            {formatCurrency(val)}
          </Text>
        ),
      },
      {
        key: 'returnValue',
        title: 'Giá trị trả',
        render: (val: any) => (
          <Text type="regular12" style={{ textAlign: 'right' }}>
            {formatCurrency(val)}
          </Text>
        ),
      },
      {
        key: 'netRevenue',
        title: 'Doanh thu thuần',
        render: (val: any) => (
          <Text
            type="regular12"
            style={{ textAlign: 'right', fontWeight: '600', color: '#2563eb' }}
          >
            {formatCurrency(val)}
          </Text>
        ),
      },
    ],
    [handleRowPress]
  );

  const renderMainTable = () => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View className="min-w-[800px] pr-6">
        <Table
          columns={columns}
          data={data}
          itemsPerPage={data.length}
          headerRowClassName="bg-blue-100 border-b border-gray-300"
          headerCellClassName="text-sm font-semibold px-2 py-2"
          rowClassName="border-b border-gray-200"
          cellClassName="px-2 py-2 text-sm"
        />
      </View>
    </ScrollView>
  );

  const renderDetailTable = () => {
    const detailColumns = [
      {
        key: 'transactionId',
        title: 'Mã giao dịch',
        render: (val: any) => (
          <TouchableOpacity>
            <Text className="text-blue-600 underline">{val}</Text>
          </TouchableOpacity>
        ),
      },
      { key: 'time', title: 'Thời gian' },
      {
        key: 'revenue',
        title: 'Doanh thu',
        render: (val: number) => formatCurrency(val),
      },
    ];

    return (
      <View>
        <TouchableOpacity onPress={() => setSelectedCustomer(null)} className="mb-2">
          <Text className="text-blue-600 underline">← Quay lại danh sách</Text>
        </TouchableOpacity>

        <Text className="text-center text-base font-semibold mb-1">
          Khách hàng: {selectedCustomer?.name} - {selectedCustomer?.id}
        </Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="min-w-[700px] pr-6">
            <Table
              columns={detailColumns}
              data={detailData}
              itemsPerPage={detailData.length}
              headerRowClassName="bg-blue-100 border-b border-gray-300"
              headerCellClassName="text-sm font-semibold px-2 py-2"
              rowClassName="border-b border-gray-200"
              cellClassName="px-2 py-2 text-sm"
            />
          </View>
        </ScrollView>
      </View>
    );
  };

  return (
    <View className="bg-white rounded-2xl p-3">
      {selectedCustomer ? renderDetailTable() : renderMainTable()}
    </View>
  );
};

export default CustomerRevenueTable;
