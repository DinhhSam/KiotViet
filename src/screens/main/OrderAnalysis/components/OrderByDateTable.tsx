import React, { useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, Pressable, Alert } from 'react-native';
import { Table } from '@components/common/Table';
import { Picker } from '@react-native-picker/picker';
import { TimeFilter } from 'firebase/utils/FillterTimer';
import { calculateDateRange } from 'firebase/utils/DateUtils';
import { useAppSelector } from '@hooks';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import Share from 'react-native-share';
import OrderPlacementReportService from 'firebase/service/reports/order/OrderPlacementReportService';
import { ReportFilters, OrderByProductReport, OrderReportConcern } from 'firebase/service/reports/order/type';

const OrderByDateTable = () => {
  const [reports, setReports] = useState<OrderByProductReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeFilter, setTimeFilter] = useState<TimeFilter>(TimeFilter.TODAY);
  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch || 'branch10';

  const [filters, setFilters] = useState<ReportFilters>({
    startDate: new Date(),
    endDate: new Date(),
    branchId: branchId,
    concern: OrderReportConcern.ORDER_BY_PRODUCT, // Mặc định là ORDER_BY_PRODUCT
  });


  const fetchReports = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await OrderPlacementReportService.getOrderReport(filters);
      console.log('data', data);
      setReports(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(`Lỗi khi lấy báo cáo: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleExportPdf = async () => {
    if (reports.length === 0) {
      alert('Không có dữ liệu để xuất PDF');
      return;
    }
  
    const htmlContent = `
      <h1 style="text-align: center;">Báo cáo Đặt Hàng - Hàng hoá</h1>
      <table style="width: 100%; border-collapse: collapse;" border="1">
        <thead>
          <tr>
            <th style="padding: 8px;">Mã sản phẩm</th>
            <th style="padding: 8px;">Tên sản phẩm</th>
            <th style="padding: 8px;">SL đặt</th>
            <th style="padding: 8px;">SL đã nhận</th>
            <th style="padding: 8px;">SL còn lại</th>
            <th style="padding: 8px;">Giá niêm yết</th>
            <th style="padding: 8px;">Giảm giá</th>
            <th style="padding: 8px;">Giá trị đặt hàng</th>
          </tr>
        </thead>
        <tbody>
          ${reports.map(item => `
            <tr>
              <td style="padding: 8px; text-align: center;">${item.productId || '-'}</td>
              <td style="padding: 8px; text-align: center;">${item.productName || '-'}</td>
              <td style="padding: 8px; text-align: center;">${item.orderedQuantity || 0}</td>
              <td style="padding: 8px; text-align: center;">${item.receivedQuantity || 0}</td>
              <td style="padding: 8px; text-align: center;">${item.remainingQuantity || 0}</td>
              <td style="padding: 8px; text-align: right;">${item.listedValue?.toLocaleString() || '0'}</td>
              <td style="padding: 8px; text-align: right;">${item.discount?.toLocaleString() || '0'}</td>
              <td style="padding: 8px; text-align: right;">${
                (typeof item.orderedValue === 'string' ? parseFloat(item.orderedValue) : item.orderedValue)?.toLocaleString() || '0'
              }</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  
    try {
      const options = {
        html: htmlContent,
        fileName: 'bao_cao_dat_hang',
        directory: 'Documents',
      };
  
      const file = await RNHTMLtoPDF.convert(options);
  
      await Share.open({
        url: `file://${file.filePath}`,
        title: 'Chia sẻ báo cáo',
        type: 'application/pdf',
      });
    } catch (error) {
      console.error('Lỗi xuất PDF:', error);
      alert('Xuất PDF thất bại');
    }
  };
  

  const columns = [
    {
      key: 'productId',
      title: 'Mã sản phẩm',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-gray-800">{row.productId || '-'}</Text>
      ),
    },
    {
      key: 'productName',
      title: 'Tên sản phẩm',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-gray-800">{row.productName || 'Không xác định'}</Text>
      ),
    },
    {
      key: 'orderedQuantity',
      title: 'Số lượng đặt',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-gray-800">{row.orderedQuantity || 0}</Text>
      ),
    },
    {
      key: 'receivedQuantity',
      title: 'Số lượng đã nhận',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-gray-800">{row.receivedQuantity || 0}</Text>
      ),
    },
    {
      key: 'remainingQuantity',
      title: 'Số lượng còn lại',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-gray-800">{row.remainingQuantity || 0}</Text>
      ),
    },
    {
      key: 'listedValue',
      title: 'Giá niêm yết',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-yellow-600">{row.listedValue?.toLocaleString() || '0'}</Text>
      ),
    },
    {
      key: 'discount',
      title: 'Giảm giá',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-red-600">{row.discount?.toLocaleString() || '0'}</Text>
      ),
    },
    {
      key: 'orderedValue',
      title: 'Giá trị đặt hàng',
      render: (_: any, row: any) => {
        const value = typeof row.orderedValue === 'string' ? parseFloat(row.orderedValue) : row.orderedValue;
        return (
          <Text className="text-sm text-center text-green-600">{value?.toLocaleString() || '0'}</Text>
        );
      },
    },
  ];
  
  

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-100">
        <ActivityIndicator size="large" />
        <Text className="mt-2 text-gray-600">Đang tải...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-100">
        <Text className="text-red-500 font-medium">{error}</Text>
      </View>
    );
  }

  const handleTimeFilterChange = (value: TimeFilter) => {
    setTimeFilter(value);
    const { startDate, endDate } = calculateDateRange(value);
    setFilters((prev) => ({ ...prev, startDate, endDate }));
  };


  return (
    <ScrollView className="flex-1 bg-gray-50 px-4 py-6">
      <View>
        {/* Picker cho TimeFilter */}
        <Text style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 8 }}>
          Chọn khoảng thời gian
        </Text>
        <Picker
          selectedValue={timeFilter}
          onValueChange={(value) => handleTimeFilterChange(value as TimeFilter)}
          style={{ height: 50, marginBottom: 16 }}
        >
          <Picker.Item label="Hôm nay" value={TimeFilter.TODAY} />
          <Picker.Item label="Hôm qua" value={TimeFilter.YESTERDAY} />
          <Picker.Item label="7 ngày qua" value={TimeFilter.LAST_7_DAYS} />
          <Picker.Item label="30 ngày qua" value={TimeFilter.LAST_30_DAYS} />
          <Picker.Item label="Tuần này" value={TimeFilter.THIS_WEEK} />
          <Picker.Item label="Tuần trước" value={TimeFilter.LAST_WEEK} />
          <Picker.Item label="Tháng này" value={TimeFilter.THIS_MONTH} />
          <Picker.Item label="Tháng trước" value={TimeFilter.LAST_MONTH} />
          <Picker.Item label="Tháng này (âm lịch)" value={TimeFilter.THIS_MONTH_LUNAR} />
          <Picker.Item label="Tháng trước (âm lịch)" value={TimeFilter.LAST_MONTH_LUNAR} />
          <Picker.Item label="Quý này" value={TimeFilter.THIS_QUARTER} />
          <Picker.Item label="Quý trước" value={TimeFilter.LAST_QUARTER} />
          <Picker.Item label="Năm nay" value={TimeFilter.THIS_YEAR} />
          <Picker.Item label="Năm trước" value={TimeFilter.LAST_YEAR} />
          <Picker.Item label="Tùy chỉnh" value={TimeFilter.CUSTOM} />
        </Picker>

        <Pressable onPress={fetchReports} className="bg-blue-600 rounded-xl py-3 px-4 mb-6 shadow-sm">
          <Text className="text-white text-center text-base font-semibold">Lấy báo cáo</Text>
        </Pressable>

        <Pressable onPress={handleExportPdf} className="bg-green-600 rounded-xl py-3 px-4 mb-6 shadow-sm">
          <Text className="text-white text-center text-base font-semibold">Xuất PDF</Text>
        </Pressable>

        {!loading && !error && (
          <>
            {reports.length === 0 ? (
              <Text className="text-center text-red-500 font-medium py-6">Không có dữ liệu</Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ minWidth: 1200 }}>
                <View className="rounded-xl bg-white border border-gray-200 shadow-sm overflow-hidden">
                  <Table
                    columns={columns}
                    data={reports}
                    itemsPerPage={10}
                    containerClassName="min-w-[1200]"
                    headerRowClassName="bg-gray-100 border-b border-gray-300"
                    headerCellClassName="text-sm font-semibold px-4 py-4 text-center text-gray-700"
                    rowClassName="bg-white border-b border-gray-200"
                    cellClassName="text-sm px-4 py-4 text-center"
                  />
                </View>
              </ScrollView>
            )}
          </>
        )}
      </View>
    </ScrollView>
  );
};

export default OrderByDateTable;
