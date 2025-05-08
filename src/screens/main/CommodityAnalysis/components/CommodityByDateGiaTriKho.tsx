import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { Table } from '@components/common/Table';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';

import EndOfDayReportService from '../../../../firebase/service/reports/end-of-day/EndOfDayReportService';
import { useAppSelector } from '@hooks';

interface EndOfDayReportTongHopProps {
  onDataChange?: (data: any[]) => void;
}

const EndOfDayReportTongHop = ({ onDataChange }: EndOfDayReportTongHopProps) => {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [rawData, setRawData] = useState<any>({});  // Giữ dữ liệu dưới dạng object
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

  // Hàm gọi API hoặc lấy dữ liệu từ service
  const fetchSummaryReport = useCallback(async () => {
    setLoading(true);  // Bắt đầu loading
    setError(null); // Reset lỗi trước khi fetch
    try {
      if (branchId) {
        const filters = {
          branchId,
          startDate,
          endDate,
          concern: 'SUMMARY',  // Mối quan tâm là "Tổng hợp"
        };

        const data = await EndOfDayReportService.getEndOfDayReport(filters);
        
        // Kiểm tra dữ liệu trả về
        console.log("Dữ liệu trả về từ Firebase:", data);

        // Kiểm tra nếu dữ liệu trả về là object và có các key cần thiết
        if (data && typeof data === 'object' && data.productSummary) {
          setRawData(data);  // Lưu dữ liệu vào rawData nếu hợp lệ
        } else {
          setError('Dữ liệu báo cáo không hợp lệ');
        }
      } else {
        setError('Branch ID không hợp lệ');
      }
    } catch (error) {
      console.error("Error fetching summary report: ", error);
      setError('Lỗi khi tải báo cáo tổng hợp. Vui lòng thử lại!');
    } finally {
      setLoading(false);  // Kết thúc loading
    }
  }, [branchId, startDate, endDate]);

  // Gọi hàm fetchSummaryReport chỉ một lần khi component mount
  useEffect(() => {
    fetchSummaryReport();  // Gọi hàm khi component mount
  }, []);  // Chỉ chạy một lần khi component mount, không phụ thuộc vào bất kỳ state nào

  const formatCurrency = (val: number | undefined) => {
    if (typeof val !== 'number') return '-';
    return val.toLocaleString('vi-VN');
  };

  const transformData = useMemo(() => {
    // Chuyển đổi dữ liệu để phù hợp với bảng
    const result: any[] = [];

    // productSummary
    if (rawData?.productSummary) {
      rawData.productSummary.forEach((item: any) => {
        result.push({
          ...item,
          isGroup: true,
          transactionId: item.transactionId,  // Sử dụng transactionId từ productSummary
          quantity: item.quantity,
          itemCount: item.itemCount,
        });
      });
    }

    // receiptPayment, sales, transactionCount
    const receiptPayment = rawData?.receiptPayment || {};
    const sales = rawData?.sales || {};
    const transactionCount = rawData?.transactionCount || {};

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
      card: formatCurrency(receiptPayment.card),
      cash: formatCurrency(receiptPayment.cash),
      transfer: formatCurrency(receiptPayment.transfer),
      points: formatCurrency(receiptPayment.points),
      voucher: formatCurrency(receiptPayment.voucher),
      wallet: formatCurrency(receiptPayment.wallet),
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
      title: 'Transaction ID',
      render: (val: any, row: any) => {
        return (
          <Pressable onPress={() => handleToggleRow(row)}>
            <Text className="text-sm font-semibold text-left" type={'regular12'}>{row.transactionId}</Text>
          </Pressable>
        );
      },
      width: 300,
      style: { 
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }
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
      title: 'Số sản phẩm',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{row.itemCount ?? '-'}</Text>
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
      key: 'customerPayment',
      title: 'Thanh toán',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{formatCurrency(row.customerPayment)}</Text>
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
    {
      key: 'card',
      title: 'Thẻ',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{row.card}</Text>
      ),
    },
    {
      key: 'cash',
      title: 'Tiền mặt',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{row.cash}</Text>
      ),
    },
    {
      key: 'transfer',
      title: 'Chuyển khoản',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{row.transfer}</Text>
      ),
    },
    {
      key: 'points',
      title: 'Điểm',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{row.points}</Text>
      ),
    },
    {
      key: 'voucher',
      title: 'Voucher',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{row.voucher}</Text>
      ),
    },
    {
      key: 'wallet',
      title: 'Ví điện tử',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{row.wallet}</Text>
      ),
    },
  ];

  useEffect(() => {
    if (onDataChange) {
      const flatData: any[] = [];
      rawData?.productSummary?.forEach((group: any) => {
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
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ minWidth: 2500 }}>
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

export default EndOfDayReportTongHop;
