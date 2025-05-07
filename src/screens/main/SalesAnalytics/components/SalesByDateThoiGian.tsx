import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { Table } from '@components/common/Table';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';

import EndOfDayReportService from '../../../../firebase/service/reports/end-of-day/EndOfDayReportService';
import { useAppSelector } from '@hooks';

interface EndOfDayReportTableProps {
  onDataChange?: (data: any[]) => void;
}

const EndOfDayReportTable = ({ onDataChange }: EndOfDayReportTableProps) => {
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

  // Hàm gọi API hoặc lấy dữ liệu từ service
  const fetchSaleReport = useCallback(async () => {
    setLoading(true);  // Bắt đầu loading
    setError(null); // Reset lỗi trước khi fetch
    try {
      if (branchId) {
        const data = await EndOfDayReportService.getSaleReport(branchId, [], startDate, endDate);  // Truyền startDate và endDate vào
        console.log("Dữ liệu trả về từ Firebase:", data);
        if (data && Array.isArray(data)) {
          setRawData(data);  // Kiểm tra nếu data là mảng hợp lệ
        } else {
          setError('Dữ liệu báo cáo không hợp lệ');
        }
      } else {
        setError('Branch ID không hợp lệ');
      }
    } catch (error) {
      console.error("Error fetching sale report: ", error);
      setError('Lỗi khi tải báo cáo bán hàng. Vui lòng thử lại!');
    } finally {
      setLoading(false);  // Kết thúc loading
    }
  }, [branchId, startDate, endDate]);

  // Gọi hàm fetchSaleReport chỉ một lần khi component mount
  useEffect(() => {
    fetchSaleReport();  // Gọi hàm khi component mount
  }, []);  // Chỉ chạy một lần khi component mount, không phụ thuộc vào bất kỳ state nào

  const formatCurrency = (val: number | undefined) => {
    if (typeof val !== 'number') return '-';
    return val.toLocaleString('vi-VN');
  };

  const transformData = useMemo(() => {
    const result: any[] = [];
  
    rawData.forEach((group) => {
      result.push({ ...group, isGroup: true });
  
      if (expandedRow === group.transactionId) {
        result.push({
          ...group,
          isChild: false,  // Đây là hàng chính chứ không phải con
        });
      }
    });
  
    return result;
  }, [rawData, expandedRow]);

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
      width: 300,  // Tăng chiều rộng cho Transaction ID
      style: { 
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }
    },
    {
      key: 'createdAt',
      title: 'Thời gian',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{new Date(row.createdAt).toLocaleString() || '-'}</Text>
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
      key: 'customerPayment',
      title: 'Thanh toán',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{formatCurrency(row.customerPayment)}</Text>
      ),
    },
    {
      key: 'returnAmount',
      title: 'Số tiền trả lại',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{formatCurrency(row.returnAmount)}</Text>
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
      key: 'netRevenue',
      title: 'Thực thu',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{formatCurrency(row.netRevenue || row.net)}</Text>
      ),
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

export default EndOfDayReportTable;
