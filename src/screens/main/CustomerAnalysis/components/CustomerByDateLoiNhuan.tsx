import { useAppSelector } from '@hooks'; // Import hook
import React, { useState, useEffect } from 'react';
import { View, Text, Button, ActivityIndicator, ScrollView, TouchableOpacity,Platform ,Pressable} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Table } from '@components/common/Table';
import {
  CustomerSalesReportConcern,
  ReportFilters,
  SalesReport,
  CustomerSalesReport,
} from '../../../../firebase/service/reports/customer/type';
import { TimeFilter } from 'firebase/utils/FillterTimer';
import { calculateDateRange } from 'firebase/utils/DateUtils';
import CustomerReportService from 'firebase/service/reports/customer/CustomerReportService';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import Share from 'react-native-share';
const TestCustomerReportScreen: React.FC = () => {
  // Lấy branchId từ user
  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch || 'NuLL';  // Nếu không có branch, mặc định là 'branch10'

  const [reports, setReports] = useState<CustomerSalesReport[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedTimeFilter, setSelectedTimeFilter] = useState<TimeFilter>(TimeFilter.TODAY);

  const [defaultFilters, setDefaultFilters] = useState<ReportFilters>({
    branchId, // Cập nhật branchId từ user
    concern: CustomerSalesReportConcern.PROFIT,
    timeFilter: TimeFilter.TODAY,
    page: 1,
    limit: 10,
    startDate: new Date(),
    endDate: new Date(),
  });

  const updateDateRange = (timeFilter: TimeFilter) => {
    const { startDate, endDate } = calculateDateRange(timeFilter);
    setDefaultFilters((prev) => ({
      ...prev,
      startDate,
      endDate,
      timeFilter,
    }));
  };

  const handleTimeFilterChange = (value: TimeFilter) => {
    setSelectedTimeFilter(value);
    updateDateRange(value);
  };

  const fetchReports = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await CustomerReportService.generateCustomerSalesReport(defaultFilters);
      console.log('Fetched reports:', data);
      setReports(data);
    } catch (err) {
      setError('Lỗi khi lấy báo cáo khách hàng!');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      key: 'customerId',
      title: 'ID Khách hàng',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-gray-800">{row.customerId || '-'}</Text>
      ),
    },
    {
      key: 'customerName',
      title: 'Tên Khách hàng',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-gray-800">{row.customerName || 'Không xác định'}</Text>
      ),
    },
    {
      key: 'date',
      title: 'Ngày',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-gray-800">{row.date || 'Không xác định'}</Text>
      ),
    },
    {
      key: 'grossProfit',
      title: 'Lợi nhuận gộp',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-green-600">
          {row.grossProfit?.toLocaleString() || '0'}
        </Text>
      ),
    },
    {
      key: 'netRevenue',
      title: 'Doanh thu thuần',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-blue-600">
          {row.netRevenue?.toLocaleString() || '0'}
        </Text>
      ),
    },
    {
      key: 'returnAmount',
      title: 'Giá trị trả',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-red-600">
          {row.returnAmount?.toLocaleString() || '0'}
        </Text>
      ),
    },
    {
      key: 'totalAmount',
      title: 'Tổng số tiền',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-gray-800">
          {row.totalAmount?.toLocaleString() || '0'}
        </Text>
      ),
    },
    {
      key: 'totalCOGS',
      title: 'Tổng chi phí hàng bán',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-gray-800">
          {row.totalCOGS?.toLocaleString() || '0'}
        </Text>
      ),
    },
    {
      key: 'totalDiscount',
      title: 'Tổng khuyến mãi',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-gray-800">
          {row.totalDiscount?.toLocaleString() || '0'}
        </Text>
      ),
    },
    {
      key: 'totalRevenue',
      title: 'Tổng doanh thu',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-green-600">
          {row.totalRevenue?.toLocaleString() || '0'}
        </Text>
      ),
    },
  ];
  const handleExportPDF = async () => {
    if (reports.length === 0) {
      setError('Không có dữ liệu để xuất PDF!');
      return;
    }
  
    try {
      const htmlContent = `
        <h1 style="text-align: center;">Báo Cáo Phân Tích Khách Hàng - Lới Nhuận </h1>
        <table border="1" style="width: 100%; border-collapse: collapse; font-size: 12px;">
          <thead>
            <tr>
              ${columns.map(col => `<th style="padding: 4px;">${col.title}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${reports.map(report => `
              <tr>
                ${columns.map(col => {
                  const value = col.render ? col.render(null, report).props.children : report[col.key];
                  return `<td style="padding: 4px; text-align: center;">${value || '-'}</td>`;
                }).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
  
      const options = {
        html: htmlContent,
        fileName: `bao_cao_san_pham_${Date.now()}`,
        directory: 'Documents',
      };
  
      const file = await RNHTMLtoPDF.convert(options);
  
      await Share.open({
        url: Platform.OS === 'ios' ? file.filePath.replace('file://', '') : `file://${file.filePath}`,
        type: 'application/pdf',
        title: 'Chia sẻ báo cáo PDF',
        failOnCancel: false,
      });
    } catch (error) {
      console.error('Lỗi khi xuất PDF:', error);
      setError('Lỗi khi xuất PDF!');
    }
  };
  return (
    <View className="flex-1 p-4 bg-gray-100">
      {/* Hiển thị lỗi nếu có */}
      {error && (
        <View className="mb-4 rounded-lg bg-red-100 px-4 py-2">
          <Text className="text-red-600 text-center">{error}</Text>
        </View>
      )}
    
      {/* Bộ lọc thời gian */}
      <View className="mb-5 bg-white rounded-xl shadow-sm p-4 border border-gray-200">
        <Text className="text-base font-bold mb-2 text-gray-800">Chọn bộ lọc thời gian:</Text>
        <View className="rounded-lg border border-gray-300 overflow-hidden">
          <Picker
            selectedValue={selectedTimeFilter}
            onValueChange={(value) => handleTimeFilterChange(value as TimeFilter)}
            style={{ height: 50 }}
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
        </View>
      </View>
    
      {/* Nút lấy báo cáo */}
      <Pressable onPress={fetchReports} className="bg-blue-600 rounded-xl py-3 px-4 mb-6 shadow-sm">
          <Text className="text-white text-center text-base font-semibold">Lấy báo cáo</Text>
      </Pressable>
           
      <Pressable onPress={handleExportPDF} className="bg-green-600 rounded-xl py-3 px-4 mb-6 shadow-sm">
          <Text className="text-white text-center text-base font-semibold">Xuất PDF</Text>
      </Pressable>
      {/* Danh sách báo cáo */}
      <View className="flex-1">
        <Text className="text-lg font-bold mb-3 text-gray-800">Danh sách báo cáo MQT lợi nhuận:</Text>
    
        {loading ? (
          <ActivityIndicator size="large" color="#0000ff" />
        ) : (
          <>
            {reports.length === 0 ? (
              <Text className="text-center text-red-500 font-medium py-6">Không có dữ liệu</Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ minWidth: 1400 }}>
                <View className="rounded-xl bg-white border border-gray-200 shadow-md overflow-hidden">
                  <Table
                    columns={columns}
                    data={reports}
                    itemsPerPage={10}
                    containerClassName="min-w-[1400]"
                    headerRowClassName="bg-gray-100 border-b border-gray-300"
                    headerCellClassName="text-sm font-semibold px-4 py-2 text-center text-gray-700"
                    rowClassName="bg-white border-b border-gray-200"
                    cellClassName="text-sm px-4 py-4 text-center"
                  />
                </View>
              </ScrollView>
            )}
          </>
        )}
      </View>
    </View>
  );
};

export default TestCustomerReportScreen;
