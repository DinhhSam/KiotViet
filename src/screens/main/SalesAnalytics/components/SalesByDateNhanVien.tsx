import React, { useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, Pressable } from 'react-native';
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
    concern: 'EMPLOYEE_SALES',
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
      console.log('Nhân viên result', result);
    } catch (err) {
      setError('Lỗi khi lấy báo cáo');
    } finally {
      setLoading(false);
    }
  };
  const generateHTML = () => {
    let html = `
      <h1 style="text-align: center;">Báo cáo Bán hàng - Nhân viên</h1>
      <table border="1" cellspacing="0" cellpadding="5" style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr>
            <th>Mã NV</th>
            <th>Tên NV</th>
            <th>Doanh thu</th>
            <th>Trả lại</th>
            <th>Doanh thu thuần</th>
          </tr>
        </thead>
        <tbody>
    `;
  
    reports.forEach((row) => {
      html += `
        <tr>
          <td style="text-align:center;">${row.employeeId || '-'}</td>
          <td style="text-align:center;">${row.name || '-'}</td>
          <td style="text-align:right;">${row.revenue?.toLocaleString() || '0'}</td>
          <td style="text-align:right;">${row.returnAmount?.toLocaleString() || '0'}</td>
          <td style="text-align:right;">${row.netRevenue?.toLocaleString() || '0'}</td>
        </tr>
      `;
    });
  
    html += `
        </tbody>
      </table>
    `;
  
    return html;
  };
  
  const exportToPDF = async () => {
    try {
      const options = {
        html: generateHTML(),
        fileName: `BaoCaoDoanhThu_${new Date().getTime()}`,
        directory: 'Documents',
      };
  
      const file = await RNHTMLtoPDF.convert(options);
  
      if (file.filePath) {
        await Share.open({
          url: `file://${file.filePath}`,
          type: 'application/pdf',
          failOnCancel: false,
        });
      }
    } catch (error) {
      console.error('Lỗi xuất PDF:', error);
    }
  };
  const columns = [
    {
      key: 'employeeId',
      title: 'Mã nhân viên',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-gray-800">{row.employeeId || '-'}</Text>
      ),
    },
    {
      key: 'name',
      title: 'Tên nhân viên',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-gray-800">{row.name || '-'}</Text>
      ),
    },
    {
      key: 'revenue',
      title: 'Doanh thu',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-green-600 font-medium">
          {row.revenue?.toLocaleString() || '0'}
        </Text>
      ),
    },
    {
      key: 'returnAmount',
      title: 'Tiền trả lại',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-red-500">
          {row.returnAmount?.toLocaleString() || '0'}
        </Text>
      ),
    },
    {
      key: 'netRevenue',
      title: 'Doanh thu thuần',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center text-blue-600 font-semibold">
          {row.netRevenue?.toLocaleString() || '0'}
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
          onPress={exportToPDF}
          className="bg-green-600 rounded-xl py-3 px-4 mb-6 shadow-sm"
        >
          <Text className="text-white text-center text-base font-semibold">Xuất PDF</Text>
      </Pressable>

      {!loading && !error && (
        <>
          {reports.length === 0 ? (
            <Text className="text-center text-red-500 font-medium py-6">Không có dữ liệu</Text>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ minWidth: 800 }}>
              <View className="rounded-xl bg-white border border-gray-200 shadow-sm overflow-hidden">
                <Table
                  columns={columns}
                  data={reports}
                  itemsPerPage={10}
                  containerClassName="min-w-[800]"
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
    </ScrollView>
  );
};

export default SalesByDateGiamGiaHD;
