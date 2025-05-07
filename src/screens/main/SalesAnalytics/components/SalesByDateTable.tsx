import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ScrollView, ActivityIndicator } from 'react-native';
import { Table } from '@components/common/Table';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';

import SalesReportService from '../../../../firebase/service/reports/sale/SalesReportService';
import { useAppSelector } from '@hooks';
import { SalesReportConcern } from '../../../../firebase/service/reports/sale/type'; // Import Enum Concern

interface SalesByDateTableProps {
  onDataChange?: (data: any[]) => void;
}

const SalesByDateTable = ({ onDataChange }: SalesByDateTableProps) => {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [rawData, setRawData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Lấy branchId từ thông tin người dùng trong Redux
  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch;

  // Hàm tính toán ngày hôm qua
  const getOneMonthAgo = () => {
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1); // Lùi lại một tháng
    oneMonthAgo.setHours(0, 0, 0, 0); // Đặt thời gian về đầu ngày
    return oneMonthAgo;
  };
  
  // Tính toán startDate và endDate
  const startDate = useMemo(() => getOneMonthAgo(), []);  // 1 tháng trước
  const endDate = useMemo(() => new Date(), []);  // Ngày hôm nay
  endDate.setHours(23, 59, 59, 999); // Đặt thời gian về cuối ngày hôm nay

  // Hàm gọi API để lấy báo cáo
  const fetchSaleReport = useCallback(async () => {
    setLoading(true);  // Bắt đầu loading
    setError(null); // Reset lỗi trước khi fetch
    try {
      if (branchId) {
        // Log tham số trước khi gọi API
        console.log("Fetching data for branchId:", branchId);
        console.log("Start date:", startDate);
        console.log("End date:", endDate);
  
        // Gọi API để lấy báo cáo theo thời gian
        const filters = {
          branchId,
          concern: SalesReportConcern.TIME_SALES,  // Báo cáo theo thời gian
          startDate,
          endDate,
        };
  
        const data = await SalesReportService.getSalesReport(filters);  // Truyền filters vào
  
        // Kiểm tra nếu dữ liệu trả về rỗng hoặc không hợp lệ
        if (!data || data.length === 0) {
          setError('Không có dữ liệu báo cáo cho khoảng thời gian này.');
          console.log('No data returned for the given filters');
          return;
        }
  
        // Log dữ liệu trả về từ API
        console.log("Dữ liệu trả về từ API:", data);
  
        if (Array.isArray(data)) {
          setRawData(data);  // Kiểm tra nếu data là mảng hợp lệ
        } else {
          setError('Dữ liệu báo cáo không hợp lệ hoặc không phải mảng');
        }
      } else {
        setError('Branch ID không hợp lệ');
      }
    } catch (error: any) {
      console.error("Error fetching sale report: ", error);  // Log lỗi chi tiết
      setError(`Lỗi khi tải báo cáo bán hàng: ${error.message}`);
    } finally {
      setLoading(false);  // Kết thúc loading
    }
  }, [branchId, startDate, endDate]);  // Đảm bảo fetchSaleReport chỉ thay đổi khi có sự thay đổi trong branchId, startDate, hoặc endDate
  
  // Gọi hàm fetchSaleReport khi component mount và branchId thay đổi, chỉ gọi khi các tham số cần thiết sẵn sàng
  useEffect(() => {
    if (branchId && startDate && endDate) {
      fetchSaleReport();  // Gọi hàm khi component mount và branchId đã có
    }
  }, [branchId, startDate, endDate, fetchSaleReport]);  // Đảm bảo chỉ gọi khi các tham số thay đổi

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

    // Log dữ liệu sau khi chuyển đổi
    console.log("Transformed data:", result);
  
    return result;
  }, [rawData, expandedRow]);

  const handleToggleRow = (row: any) => {
    if (row.isGroup) {
      setExpandedRow((prev) => (prev === row.transactionId ? null : row.transactionId));
    }
  };

  const columns = [
    {
      key: 'time',
      title: 'Ngày',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{new Date(row.time).toLocaleDateString() || '-'}</Text>
      ),
      width: '25%',  // Giảm chiều rộng của cột "Ngày"
      style: { backgroundColor: '#f9f9f9', padding: 8, textAlign: 'center' },  // Đảm bảo căn giữa và padding hợp lý
    },
    {
      key: 'revenue',
      title: 'Doanh thu',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{formatCurrency(row.revenue)}</Text>
      ),
      width: '25%',
      style: { backgroundColor: '#f9f9f9', padding: 8, textAlign: 'center' },  // Đảm bảo căn giữa và padding hợp lý
    },
    {
      key: 'returnAmount',
      title: 'Số tiền trả lại',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{formatCurrency(row.returnAmount)}</Text>
      ),
      width: '25%',
      style: { backgroundColor: '#f9f9f9', padding: 8, textAlign: 'center' },  // Đảm bảo căn giữa và padding hợp lý
    },
    {
      key: 'netRevenue',
      title: 'Thực thu',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{formatCurrency(row.netRevenue)}</Text>
      ),
      width: '25%',
      style: { backgroundColor: '#f9f9f9', padding: 8, textAlign: 'center' },  // Đảm bảo căn giữa và padding hợp lý
    },
  ];

  return (
    <Block className="flex-1 w-full">
      {loading && <ActivityIndicator size="large" color="#0000ff" />}
      {error && <Text className="text-center text-red-600">{error}</Text>}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ minWidth: '100%' }}>
        <Table
          columns={columns}
          data={transformData}
          itemsPerPage={10}
          containerClassName="w-full"
          headerRowClassName="bg-gray-100 text-black border-b-2 border-gray-300"
          headerCellClassName="text-sm font-semibold px-4 py-2 text-left"
          rowClassName="cursor-pointer hover:bg-gray-50"
          cellClassName="text-sm px-4 py-2 text-left"
          
        />
      </ScrollView>
    </Block>
  );
};

export default SalesByDateTable;
