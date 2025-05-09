import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { Table } from '@components/common/Table';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';

import OrderPlacementReportService from '../../../../firebase/service/reports/order/OrderPlacementReportService';
import { useAppSelector } from '@hooks';
import { OrderReportConcern } from '../../../../firebase/service/reports/order/type'; // ✅ THÊM DÒNG NÀY
interface OrderByDateGiaoDichProps {
  onDataChange?: (data: any[]) => void;
}

const OrderByDateGiaoDich = ({ onDataChange }: OrderByDateGiaoDichProps) => {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [rawData, setRawData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Lấy branchId từ thông tin người dùng trong Redux
  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch;

  // Tính toán ngày hôm qua
  const getStartOfLastMonth = () => {
    const today = new Date();
    const firstDayOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1); // Lấy ngày đầu tháng trước
    return firstDayOfLastMonth;
  };
  
  const getEndOfToday = () => {
    const today = new Date();
    return new Date(today.setHours(23, 59, 59, 999));  // Lấy thời gian hết ngày hôm nay
  };
  
  const startDate = getStartOfLastMonth();  // Bắt đầu từ ngày đầu tháng trước
  const endDate = getEndOfToday();
  // Hàm gọi API hoặc lấy dữ liệu từ service
  const fetchSaleReport = useCallback(async () => {
    setLoading(true);  // Bắt đầu loading
    setError(null); // Reset lỗi trước khi fetch
    try {
      if (branchId) {
        const data = await OrderPlacementReportService.getOrderReport({
            branchId,
            concern: OrderReportConcern.ORDER_LIST, // hoặc ORDER_BY_PRODUCT nếu bạn muốn theo sản phẩm
            startDate,
            endDate,
          }); 
          console.log('branchId:', branchId);
console.log('startDate:', startDate);
console.log('endDate:', endDate);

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
      key: 'orderId',
      title: 'Order ID',
      render: (val: any, row: any) => (
        <Pressable onPress={() => handleToggleRow(row)}>
          <Text className="text-sm font-semibold text-left" type={'regular12'}>{row.orderId}</Text>
        </Pressable>
      ),
      width: 300,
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
      key: 'customerName',
      title: 'Tên khách hàng',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{row.customerName}</Text>
      ),
    },
    {
      key: 'quantity',
      title: 'Số lượng',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{row.quantity ?? '-'}</Text>
      ),
    },
    {
      key: 'totalPrice',
      title: 'Tổng tiền',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{formatCurrency(row.totalPrice)}</Text>
      ),
    },
    {
      key: 'paidAmount',
      title: 'Số tiền đã thanh toán',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{formatCurrency(row.paidAmount)}</Text>
      ),
    },
    {
      key: 'finalPrice',
      title: 'Giá trị cuối cùng',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{formatCurrency(row.finalPrice)}</Text>
      ),
    },
    {
      key: 'discount',
      title: 'Giảm giá',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{formatCurrency(row.discount)}</Text>
      ),
    },
    {
      key: 'status',
      title: 'Trạng thái',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{row.status}</Text>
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
      key: 'remainingAmount',
      title: 'Số tiền còn lại',
      render: (val: any, row: any) => (
        <Text className="text-sm text-center" type={'regular12'}>{formatCurrency(row.remainingAmount)}</Text>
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
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ minWidth: 2200 }}>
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

export default OrderByDateGiaoDich;
