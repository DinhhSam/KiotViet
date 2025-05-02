import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { ScrollView, View, TouchableOpacity } from 'react-native';
import { Text } from '@components/base/Text';
import { Table } from '@components/common/Table';

type Props = {
  onDataChange?: (data: any[]) => void;
  onStateChange?: (state: { selectedProduct: any }) => void;
};

const CommodityByProductTable = ({ onDataChange, onStateChange }: Props) => {
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const formatCurrency = (value: number) => value.toLocaleString('vi-VN');

  const data = [
    {
      id: 'SP004069',
      name: '16 16 16 HD NGA 25kg',
      quantitySold: 30,
      revenue: 13500000,
      returnQuantity: 0,
      returnValue: 0,
      netRevenue: 13500000,
    },
    {
      id: 'SP000454',
      name: 'VITABASE VAN IPEREN 25KG',
      quantitySold: 40,
      revenue: 11000000,
      returnQuantity: 0,
      returnValue: 0,
      netRevenue: 11000000,
    },
    {
      id: 'SP399927',
      name: '16-16-16 DELTAKON HD 25KG',
      quantitySold: 11,
      revenue: 6160000,
      returnQuantity: 1,
      returnValue: -560000,
      netRevenue: 5600000,
    },
    {
      id: 'SP12511710',
      name: 'BÌNH XỊT ĐIỆN MITSU POWER 20L',
      quantitySold: 5,
      revenue: 4600000,
      returnQuantity: 0,
      returnValue: 0,
      netRevenue: 4600000,
    },
  ];

  const detailData = [
    {
      transactionId: 'HD249600',
      time: '02/05/2025 10:21',
      quantity: 1,
      listedPrice: 450000,
      revenue: 450000,
      difference: 0,
    },
    {
      transactionId: 'HD249557',
      time: '02/05/2025 07:05',
      quantity: 2,
      listedPrice: 900000,
      revenue: 900000,
      difference: 0,
    },
  ];

  // ✅ Gửi data và trạng thái selectedProduct ra ngoài mỗi khi thay đổi
  useEffect(() => {
    if (onDataChange) {
      onDataChange(selectedProduct ? detailData : data);
    }
    if (onStateChange) {
      onStateChange({ selectedProduct });
    }
  }, [selectedProduct]);

  const handleRowPress = useCallback((product: any) => {
    setSelectedProduct(product);
  }, []);

  const columns = useMemo(
    () => [
      {
        key: 'id',
        title: 'Mã hàng',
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
      {
        key: 'name',
        title: 'Tên hàng',
        render: (val: any) => <Text type="regular12">{val}</Text>,
      },
      {
        key: 'quantitySold',
        title: 'SL Bán',
        render: (val: any) => (
          <Text type="regular12" style={{ textAlign: 'right' }}>
            {val}
          </Text>
        ),
      },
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
        key: 'returnQuantity',
        title: 'SL Trả',
        render: (val: any) => (
          <Text type="regular12" style={{ textAlign: 'right' }}>
            {val}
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
      <View className="min-w-[1000px] pr-6">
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
      { key: 'quantity', title: 'SL' },
      {
        key: 'listedPrice',
        title: 'Giá trị niêm yết',
        render: (val: number) => formatCurrency(val),
      },
      {
        key: 'revenue',
        title: 'Doanh thu',
        render: (val: number) => formatCurrency(val),
      },
      {
        key: 'difference',
        title: 'Chênh lệch',
        render: (val: number) => formatCurrency(val),
      },
    ];

    return (
      <View>
        <TouchableOpacity onPress={() => setSelectedProduct(null)} className="mb-2">
          <Text className="text-blue-600 underline">← Quay lại danh sách</Text>
        </TouchableOpacity>

        <Text className="text-center text-base font-semibold mb-1">
          Tên hàng: {selectedProduct?.name} - {selectedProduct?.id}
        </Text>
        <Text className="text-center italic text-xs mb-2">
          (Đã phân bổ giảm giá hóa đơn, giảm giá phiếu trả)
        </Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="min-w-[900px] pr-6">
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
      {selectedProduct ? renderDetailTable() : renderMainTable()}
    </View>
  );
};

export default CommodityByProductTable;
