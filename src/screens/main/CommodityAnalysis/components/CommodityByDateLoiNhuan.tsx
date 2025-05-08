import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ScrollView, Pressable, ActivityIndicator, View } from 'react-native';
import { Table } from '@components/common/Table';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { Picker } from '@react-native-picker/picker';
import { useAppSelector } from '@hooks';
import reportService from '../../../../firebase/service/reports/goods/GoodsReportService';
import { ConcernType } from '../../../../firebase/service/reports/goods/type';

interface CommodityByDateLoiNhuanProps {
  onDataChange?: (data: any[]) => void;
}

const CommodityByDateLoiNhuan = ({ onDataChange }: CommodityByDateLoiNhuanProps) => {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [rawData, setRawData] = useState<any>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string>('profit'); // Bộ lọc mặc định: lợi nhuận
  
  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch;

  const getLastMonthDates = () => {
    const today = new Date();
    const firstDayOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const lastDayOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    return { firstDayOfLastMonth, lastDayOfLastMonth };
  };

  const { firstDayOfLastMonth, lastDayOfLastMonth } = getLastMonthDates();
  
  const startDate = new Date(firstDayOfLastMonth.setHours(0, 0, 0, 0));
  const endDate = new Date(lastDayOfLastMonth.setHours(23, 59, 59, 999));

  const fetchSummaryReport = useCallback(async () => {
    if (rawData?.productAnalysis) return;  // Nếu đã có dữ liệu, không gọi API nữa
    
    setLoading(true);
    setError(null);
    try {
      if (branchId) {
        const filters = {
          branchId,
          startDate,
          endDate,
          concern: filterType === 'profit' ? ConcernType.PROFIT : ConcernType.REVENUE, // Bộ lọc theo loại
        };

        const { data, lastDoc } = await reportService.getProductAnalysisReport(filters, branchId);
        
        if (!data || data.length === 0) {
          setError("Không có dữ liệu");
          setLoading(false);
          return;
        }

        setRawData({ productAnalysis: data });
        setLoading(false);
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "Lỗi khi lấy dữ liệu từ Firebase");
      setLoading(false);
    }
  }, [branchId, startDate, endDate, rawData, filterType]);

  useEffect(() => {
    if (!rawData?.productAnalysis) {  // Chỉ fetch khi chưa có dữ liệu
      fetchSummaryReport();
    }
  }, [fetchSummaryReport, rawData, filterType]);

  const formatCurrency = (val: number | undefined) => {
    if (typeof val !== 'number') return '-';
    return val.toLocaleString('vi-VN');
  };

  const transformData = useMemo(() => {
    const result: any[] = [];

    if (rawData?.productAnalysis) {
      rawData.productAnalysis.forEach((item: any) => {
        result.push({
          ...item,
          isGroup: true,
          transactionId: item.productId,
          quantity: item.currentStock,
          itemCount: item.currentStock,
          grossProfit: formatCurrency(item.grossProfit),
          profitMargin: item.profitMargin ? `${item.profitMargin.toFixed(2)}%` : '-',
          sellingPrice: formatCurrency(item.sellingPrice),
        });
      });
    }

    const receiptPayment = rawData?.receiptPayment || {};
    const sales = rawData?.sales || {};

    result.push({
      isGroup: false,
      transactionId: 'Tổng hợp',
      quantity: '-',
      itemCount: '-',
      revenue: formatCurrency(sales.total),
      customerPayment: formatCurrency(receiptPayment.total),
      returnAmount: '-',
      vat: '-',
      netRevenue: formatCurrency(sales.total),
      receiptPaymentType: receiptPayment.type,
      grossProfit: '-',
      profitMargin: '-',
    });

    return result;
  }, [rawData]);

  const handleToggleRow = (row: any) => {
    if (row.isGroup) {
      setExpandedRow((prev) => (prev === row.transactionId ? null : row.transactionId));
    }
  };

  const columns = [
    {
      key: 'transactionId',
      title: 'Mã sản phẩm',
      render: (val: any, row: any) => (
        <Pressable onPress={() => handleToggleRow(row)}>
          <Text className="text-sm font-semibold text-left" type={'regular12'}>{row.transactionId}</Text>
        </Pressable>
      ),
      width: 300,
    },
    {
      key: 'quantity',
      title: 'SL',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{row.quantity ?? '-'}</Text>
      ),
    },
    {
      key: 'itemCount',
      title: 'Số lượng sản phẩm',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{row.itemCount ?? '-'}</Text>
      ),
    },
    {
      key: 'grossProfit',
      title: 'Lợi nhuận gộp',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{row.grossProfit}</Text>
      ),
    },
    {
      key: 'profitMargin',
      title: 'Tỷ suất lợi nhuận',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{row.profitMargin}</Text>
      ),
    },
    {
      key: 'sellingPrice',
      title: 'Giá bán',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{row.sellingPrice}</Text>
      ),
    },
    {
      key: 'netRevenue',
      title: 'Thực thu',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{formatCurrency(row.netRevenue)}</Text>
      ),
    },
    {
      key: 'receiptPaymentType',
      title: 'Loại thanh toán',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{row.receiptPaymentType}</Text>
      ),
    },
  ];

  return (
    <Block>
      <ScrollView horizontal  showsHorizontalScrollIndicator={false} contentContainerStyle={{ minWidth: '340%' }}> 
        <View style={{ flexDirection: 'column', width: '100%' }}>
          <Picker
            selectedValue={filterType}
            onValueChange={(itemValue) => setFilterType(itemValue)}
            style={{ marginBottom: 10 }}
          >
            <Picker.Item label="Lợi nhuận" value="profit" />
            <Picker.Item label="Doanh thu" value="revenue" />
          </Picker>

          {loading ? (
            <ActivityIndicator size="large" color="#0000ff" />
          ) : error ? (
            <Text>{error}</Text>
          ) : (
            <Table
              data={transformData}
              columns={columns}
              rowKey="transactionId"
              renderExpandedRow={(row: any) => expandedRow === row.transactionId && (
                <View>
                  <Text className="text-sm">{`Chi tiết cho ${row.transactionId}`}</Text>
                </View>
              )}
            />
          )}
        </View>
      </ScrollView>
    </Block>
  );
};

export default CommodityByDateLoiNhuan;
