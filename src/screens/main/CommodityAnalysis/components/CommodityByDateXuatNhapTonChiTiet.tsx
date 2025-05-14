import React, { useState } from 'react';
import { View, Text, Button, ActivityIndicator, ScrollView,Pressable } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import GoodsReportService from 'firebase/service/reports/goods/GoodsReportService';
import { AnalysisFilters, ConcernType, ProfitAnalysisReport, SalesAnalysisReport } from 'firebase/service/reports/goods/type';
import { TimeFilter } from 'firebase/utils/FillterTimer';
import { calculateDateRange } from 'firebase/utils/DateUtils';
import { Table } from '@components/common/Table';
import { useAppSelector } from '@hooks';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import Share from 'react-native-share';
import { Platform } from 'react-native';

const TIME_FILTER_LABELS: Record<TimeFilter, string> = {
  [TimeFilter.TODAY]: 'Hôm nay',
  [TimeFilter.YESTERDAY]: 'Hôm qua',
  [TimeFilter.LAST_7_DAYS]: '7 ngày trước',
  [TimeFilter.LAST_30_DAYS]: '30 ngày trước',
  [TimeFilter.THIS_WEEK]: 'Tuần này',
  [TimeFilter.LAST_WEEK]: 'Tuần trước',
  [TimeFilter.THIS_MONTH]: 'Tháng này',
  [TimeFilter.LAST_MONTH]: 'Tháng trước',
  [TimeFilter.THIS_MONTH_LUNAR]: 'Tháng này (Âm lịch)',
  [TimeFilter.LAST_MONTH_LUNAR]: 'Tháng trước (Âm lịch)',
  [TimeFilter.THIS_QUARTER]: 'Quý này',
  [TimeFilter.LAST_QUARTER]: 'Quý trước',
  [TimeFilter.THIS_YEAR]: 'Năm nay',
  [TimeFilter.LAST_YEAR]: 'Năm trước',
  [TimeFilter.CUSTOM]: 'Tùy chỉnh',
};

const CommodityByDateTable: React.FC = () => {
  const [reports, setReports] = useState<ProfitAnalysisReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedTimeFilter, setSelectedTimeFilter] = useState<TimeFilter>(TimeFilter.TODAY);

  const [filters, setFilters] = useState<AnalysisFilters>({
    startDate: new Date(),
    endDate: new Date(),
    concern: ConcernType.STOCK_MOVEMENT_DETAIL,
    page: 1,
    limit: 10,
  });

  // Lấy branchId từ người dùng
  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch;

  const updateDateRange = (timeFilter: TimeFilter) => {
    const { startDate, endDate } = calculateDateRange(timeFilter);
    setFilters((prev) => ({ ...prev, startDate, endDate }));
  };

  const handleTimeFilterChange = (value: TimeFilter) => {
    setSelectedTimeFilter(value);
    updateDateRange(value);
  };

  const fetchReports = async () => {
    if (!branchId) {
      setError('Branch ID không tồn tại!');
      return;
    }
  
    setLoading(true);
    setError(null);
    try {
      const { data } = await GoodsReportService.getProductAnalysisReport(filters, branchId);
      console.log('Data:', data);
      setReports(data);
    } catch (err) {
      console.error(err);
      setError('Lỗi khi lấy báo cáo phân tích sản phẩm!');
    } finally {
      setLoading(false);
    }
  };
  

  const columns = [
    {
      key: 'productId',
      title: 'Mã sản phẩm',
      render: (_: any, row: any) => (
        <Text className="text-center">{row.productId || '-'}</Text>
      ),
    },
    {
      key: 'productName',
      title: 'Tên sản phẩm',
      render: (_: any, row: any) => (
        <Text className="text-center">{row.productName || 'Không xác định'}</Text>
      ),
    },
    {
      key: 'openingStock',
      title: 'Tồn đầu kỳ',
      render: (_: any, row: any) => (
        <Text className="text-center">{row.openingStock || 0}</Text>
      ),
    },
    {
      key: 'openingValue',
      title: 'Giá trị đầu kỳ',
      render: (_: any, row: any) => (
        <Text className="text-center">{row.openingValue?.toLocaleString() || '0'}</Text>
      ),
    },
    {
      key: 'importedQuantity',
      title: 'SL nhập',
      render: (_: any, row: any) => (
        <Text className="text-center">{row.importedQuantity || 0}</Text>
      ),
    },
    {
      key: 'importedValue',
      title: 'Giá trị nhập',
      render: (_: any, row: any) => (
        <Text className="text-center">{row.importedValue?.toLocaleString() || '0'}</Text>
      ),
    },
    {
      key: 'exportedQuantity',
      title: 'SL xuất',
      render: (_: any, row: any) => (
        <Text className="text-center">{row.exportedQuantity || 0}</Text>
      ),
    },
    {
      key: 'exportedValue',
      title: 'Giá trị xuất',
      render: (_: any, row: any) => (
        <Text className="text-center">{row.exportedValue?.toLocaleString() || '0'}</Text>
      ),
    },
    {
      key: 'exportedDestroyQuantity',
      title: 'SL hủy xuất',
      render: (_: any, row: any) => (
        <Text className="text-center">{row.exportedDestroyQuantity || 0}</Text>
      ),
    },
    {
      key: 'exportedSaleQuantity',
      title: 'SL bán xuất',
      render: (_: any, row: any) => (
        <Text className="text-center">{row.exportedSaleQuantity || 0}</Text>
      ),
    },
    {
      key: 'exportedSupplierQuantity',
      title: 'SL nhà cung cấp xuất',
      render: (_: any, row: any) => (
        <Text className="text-center">{row.exportedSupplierQuantity || 0}</Text>
      ),
    },
    {
      key: 'importedCheckQuantity',
      title: 'SL nhập kiểm',
      render: (_: any, row: any) => (
        <Text className="text-center">{row.importedCheckQuantity || 0}</Text>
      ),
    },
    {
      key: 'importedReturnQuantity',
      title: 'SL nhập trả',
      render: (_: any, row: any) => (
        <Text className="text-center">{row.importedReturnQuantity || 0}</Text>
      ),
    },
    {
      key: 'importedSupplierQuantity',
      title: 'SL nhà cung cấp nhập',
      render: (_: any, row: any) => (
        <Text className="text-center">{row.importedSupplierQuantity || 0}</Text>
      ),
    },
    {
      key: 'importedTransferQuantity',
      title: 'SL chuyển kho nhập',
      render: (_: any, row: any) => (
        <Text className="text-center">{row.importedTransferQuantity || 0}</Text>
      ),
    },
    {
      key: 'currentStock',
      title: 'Tồn hiện tại',
      render: (_: any, row: any) => (
        <Text className="text-center">{row.currentStock || 0}</Text>
      ),
    },
    {
      key: 'closingStock',
      title: 'Tồn cuối kỳ',
      render: (_: any, row: any) => (
        <Text className="text-center">{row.closingStock || 0}</Text>
      ),
    },
    {
      key: 'closingValue',
      title: 'Giá trị cuối kỳ',
      render: (_: any, row: any) => (
        <Text className="text-center">{row.closingValue?.toLocaleString() || '0'}</Text>
      ),
    },
    {
      key: 'costPrice',
      title: 'Giá vốn',
      render: (_: any, row: any) => (
        <Text className="text-center">{row.costPrice?.toLocaleString() || '0'}</Text>
      ),
    },
    {
      key: 'sellingPrice',
      title: 'Giá bán',
      render: (_: any, row: any) => (
        <Text className="text-center text-yellow-600">{row.sellingPrice?.toLocaleString() || '0'}</Text>
      ),
    },
    {
      key: 'transactionId',
      title: 'Mã giao dịch',
      render: (_: any, row: any) => (
        <Text className="text-center">{row.transactionId || '-'}</Text>
      ),
    },
    {
      key: 'transactionTime',
      title: 'Thời gian giao dịch',
      render: (_: any, row: any) => (
        <Text className="text-center">{row.transactionTime ? new Date(row.transactionTime).toLocaleString() : '-'}</Text>
      ),
    },
  ];
  
  
  
    //Hàm xuất PDF
    const handleExportPDF = async () => {
      if (reports.length === 0) {
        setError('Không có dữ liệu để xuất PDF!');
        return;
      }
    
      try {
        const htmlContent = `
          <h1 style="text-align: center;">Báo Cáo Phân Tích Sản Phẩm Xuất Nhập Tồn Chi Tiết</h1>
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
      <Text className="text-red-600 text-center mb-2">
        {error}
      </Text>
    )}
  
    {/* Bộ lọc loại báo cáo (hiện tại cố định là SALES) */}
    <View className="mb-4 rounded-lg overflow-hidden">
      <Text className="font-semibold text-gray-800 mb-1">Loại báo cáo:</Text>
      <View className="bg-white h-12 px-3 justify-center rounded-lg border border-gray-300">
        <Text className="text-gray-700">Xuất nhập tồn chi tiết </Text>
      </View>
    </View>
  
    {/* Bộ lọc thời gian */}
    <View className="mb-4 rounded-lg overflow-hidden">
      <Text className="font-semibold text-gray-800 mb-1">Chọn bộ lọc thời gian:</Text>
      <View className="h-12 border border-gray-300 bg-white rounded-lg justify-center">
        <Picker
          selectedValue={selectedTimeFilter}
          onValueChange={(itemValue: TimeFilter) => handleTimeFilterChange(itemValue)}
          className="w-full h-full"
        >
          {Object.values(TimeFilter).map((filter) => (
            <Picker.Item
              key={filter}
              label={TIME_FILTER_LABELS[filter]}
              value={filter}
            />
          ))}
        </Picker>
      </View>
    </View>
     {/* Nút xuất  */}
    <Pressable onPress={fetchReports} className="bg-blue-600 rounded-xl py-3 px-4 mb-6 shadow-sm">
        <Text className="text-white text-center text-base font-semibold">Lấy báo cáo</Text>
    </Pressable>
            
    <Pressable onPress={handleExportPDF} className="bg-green-600 rounded-xl py-3 px-4 mb-6 shadow-sm">
        <Text className="text-white text-center text-base font-semibold">Xuất PDF</Text>
    </Pressable>
  
    {/* Kết quả báo cáo */}
    <View className="flex-1 rounded-lg overflow-hidden">
      {loading ? (
        <View className="items-center justify-center h-40">
          <ActivityIndicator size="large" color="#2563eb" />
        </View>
      ) : reports.length === 0 ? (
        <Text className="text-center text-gray-500">Không có dữ liệu</Text>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ minWidth: 3500 }}
        >
          <View className="bg-white border border-gray-200 rounded-xl shadow-md mx-2 mb-4">
            <Table
              columns={columns}
              data={reports}
              itemsPerPage={10}
              containerClassName="min-w-[3500]"
              headerRowClassName="bg-gray-100 border-b border-gray-300"
              headerCellClassName="text-sm font-semibold px-4 py-3 text-center text-gray-700"
              rowClassName="bg-white border-b border-gray-100"
              cellClassName="text-sm px-4 py-3 text-center"
            />
          </View>
        </ScrollView>
      )}
    </View>
    </View>
  );
};

export default CommodityByDateTable;
