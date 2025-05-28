import React, { useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, Pressable, Alert } from 'react-native';
import { Table } from '@components/common/Table';
import SalesReportService from 'firebase/service/reports/sale/SalesReportService';
import { Picker } from '@react-native-picker/picker';
import { TimeFilter } from 'firebase/utils/FillterTimer';
import { calculateDateRange } from 'firebase/utils/DateUtils';
import { useAppSelector } from '@hooks';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import Share from 'react-native-share';

const timeFilterLabels: { [key in TimeFilter]: string } = {
  [TimeFilter.TODAY]: 'Hôm nay',
  [TimeFilter.YESTERDAY]: 'Hôm qua',
  [TimeFilter.LAST_7_DAYS]: '7 ngày qua',
  [TimeFilter.LAST_30_DAYS]: '30 ngày qua',
  [TimeFilter.THIS_WEEK]: 'Tuần này',
  [TimeFilter.LAST_WEEK]: 'Tuần trước',
  [TimeFilter.THIS_MONTH]: 'Tháng này',
  [TimeFilter.LAST_MONTH]: 'Tháng trước',
  [TimeFilter.THIS_MONTH_LUNAR]: 'Tháng này (Lịch âm)',
  [TimeFilter.LAST_MONTH_LUNAR]: 'Tháng trước (Lịch âm)',
  [TimeFilter.THIS_QUARTER]: 'Quý này',
  [TimeFilter.LAST_QUARTER]: 'Quý trước',
  [TimeFilter.THIS_YEAR]: 'Năm nay',
  [TimeFilter.LAST_YEAR]: 'Năm trước',
  [TimeFilter.CUSTOM]: 'Tùy chỉnh',
};

const SalesByDateGiamGiaHD = () => {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedTimeFilter, setSelectedTimeFilter] = useState<TimeFilter>(TimeFilter.TODAY);
  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch || 'branch10';

  const [defaultFilters, setDefaultFilters] = useState({
    startDate: new Date(),
    endDate: new Date(),
    branchId,
    concern: 'INVOICE_RETURN',
  });

  const updateDateRange = (timeFilter: TimeFilter) => {
    const { startDate, endDate } = calculateDateRange(timeFilter);
    setDefaultFilters((prev) => ({
      ...prev,
      startDate,
      endDate,
    }));
  };

  const handleTimeFilterChange = (value: TimeFilter) => {
    setSelectedTimeFilter(value);
    updateDateRange(value);
  };

  const fetchReports = async () => {
    setLoading(true);
    setError(null);
    setReports([]);

    try {
      const result = await SalesReportService.getSalesReport(defaultFilters);
      setReports(result);
      console.log('tra hang result', result);
    } catch (err) {
      setError('Lỗi khi lấy báo cáo');
    } finally {
      setLoading(false);
    }
  };
  const generateAndSharePDF = async () => {
    if (reports.length === 0) {
      Alert.alert('Thông báo', 'Không có dữ liệu để xuất PDF.');
      return;
    }
  
    const htmlContent = `
      <html>
        <head>
          <meta charset="utf-8" />
          <style>
            body { font-family: Arial, sans-serif; font-size: 12px; padding: 20px; }
            h2 { text-align: center; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ccc; padding: 8px; text-align: center; }
            th { background-color: #f0f0f0; }
          </style>
        </head>
        <body>
          <h2>Báo cáo Bán hàng - Trả hàng</h2>
          <table>
            <tr>
              <th>Ngày</th>
              <th>Tổng tiền trả lại</th>
              <th>Số lần trả hàng</th>
            </tr>
            ${reports
              .map(
                (row) => `
              <tr>
                <td>${row.date || '-'}</td>
                <td>${row.totalReturnAmount?.toLocaleString() || '0'}</td>
                <td>${row.returnCount?.toString() || '0'}</td>
              </tr>`
              )
              .join('')}
          </table>
        </body>
      </html>
    `;
  
    try {
      const file = await RNHTMLtoPDF.convert({
        html: htmlContent,
        fileName: `BaoCaoTraHang_${Date.now()}`,
        base64: false,
      });
  
      await Share.open({
        title: 'Chia sẻ báo cáo',
        url: `file://${file.filePath}`,
        type: 'application/pdf',
        failOnCancel: false,
      });
    } catch (error) {
      console.error('PDF Export Error:', error);
      Alert.alert('Lỗi', 'Không thể tạo hoặc chia sẻ PDF.');
    }
  };
  
  const columns = [
    {
      key: 'date',
      title: 'Ngày',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-gray-800">{row.date || '-'}</Text>
      ),
    },
    {
      key: 'totalReturnAmount',
      title: 'Tổng tiền trả lại',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-red-600 font-medium">
          {row.totalReturnAmount?.toLocaleString() || '0'}
        </Text>
      ),
    },
    {
      key: 'returnCount',
      title: 'Số lần trả hàng',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-blue-600 font-semibold">
          {row.returnCount?.toString() || '0'}
        </Text>
      ),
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

  return (
    <ScrollView className="flex-1 bg-gray-50 px-4 py-6">
      <View className="mb-5 bg-white p-4 rounded-xl shadow-md">
        <Text className="text-lg font-semibold mb-2 text-gray-800">Bộ lọc thời gian:</Text>
        <Picker
          selectedValue={selectedTimeFilter}
          onValueChange={(itemValue) => handleTimeFilterChange(itemValue as TimeFilter)}
          className="w-full h-12"
        >
          {Object.values(TimeFilter).map((filter) => (
            <Picker.Item key={filter} label={timeFilterLabels[filter]} value={filter} />
          ))}
        </Picker>
      </View>

      <Pressable
        onPress={fetchReports}
        className="bg-blue-600 rounded-xl py-3 px-4 mb-6 shadow-sm"
      >
        <Text className="text-white text-center text-base font-semibold">Lấy báo cáo</Text>
      </Pressable>
      <Pressable
          onPress={generateAndSharePDF}
          className="bg-green-600 rounded-xl py-3 px-4 mb-6 shadow-sm"
        >
          <Text className="text-white text-center text-base font-semibold">Xuất PDF</Text>
      </Pressable>
      {!loading && !error && (
        <>
          {reports.length === 0 ? (
            <Text className="text-center text-red-500 font-medium py-6">Không có dữ liệu</Text>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ minWidth: 500 }}>
              <View className="rounded-xl bg-white border border-gray-200 shadow-sm overflow-hidden">
                <Table
                  columns={columns}
                  data={reports}
                  itemsPerPage={10}
                  containerClassName="min-w-[500]"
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
    </ScrollView>
  );
};

export default SalesByDateGiamGiaHD;
