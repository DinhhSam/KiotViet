import React, { useState, useEffect } from 'react';
import { ScrollView, ActivityIndicator, View, Platform, TouchableOpacity,TextInput } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Table } from '@components/common/Table';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { ReportConcern } from '../../../../firebase/service/reports/end-of-day/type';
import EndOfDayReportService from '../../../../firebase/service/reports/end-of-day/EndOfDayReportService';
import { useAppSelector } from '@hooks';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import Share from 'react-native-share';
interface EndOfDayReportHangHoaProps {
  onDataChange?: (data: any[]) => void;
}

function getDateRangeFromDayAndTime(
  selectedDate: string
): { startDate: Date; endDate: Date } {
  const startDate = new Date(`${selectedDate}T00:00:00.000Z`);
  const endDate = new Date(`${selectedDate}T23:59:59.999Z`);
  return { startDate, endDate };
}


const EndOfDayReportHangHoa = ({ onDataChange }: EndOfDayReportHangHoaProps) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [rawData, setRawData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch || 'branch10';
  const [transactionId, setTransactionId] = useState('');
  const [revenueFrom, setRevenueFrom] = useState('');
  const [revenueTo, setRevenueTo] = useState('');
  const [productId, setProductId] = useState('');

  const getDefaultFilters = () => {
    const dateString = selectedDate.toISOString().split('T')[0];
    const { startDate, endDate } = getDateRangeFromDayAndTime(dateString);
    return {
      startDate,
      endDate,
      branchId,
      concern: ReportConcern.PRODUCT,
      customerName: '',
      employeeId: '',
      creatorId: '',
      paymentMethod: '',
      salesMethod: '',
      productName: '',
      transactionType: '',
      source: '',
    };
  };
  

  const fetchReport = async (concern: ReportConcern) => {
    try {
      setLoading(true);
      const filters = { ...getDefaultFilters(), concern };
      const data = await EndOfDayReportService.getEndOfDayReport(filters);
      setRawData(data);
      setError(null);
      console.log("Dữ liệu trả về từ Firebase:", data);
    } catch (err) {
      setError(`Error fetching ${concern} report: ${err}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport(ReportConcern.PRODUCT);
  }, [selectedDate]);

  const formatCurrency = (val: number | undefined) => {
    if (typeof val !== 'number') return '-';
    return val.toLocaleString('vi-VN');
  };

  const transformData = rawData
  .filter((item) => {
    // Lọc theo mã sản phẩm
    if (productId && !item.productId?.toLowerCase().includes(productId.trim().toLowerCase())) {
      return false;
    }

    const revenueValue = Number(item.revenue) || 0;

    // Lọc theo doanh thu từ
    if (revenueFrom && revenueValue < Number(revenueFrom)) {
      return false;
    }

    // Lọc theo doanh thu đến
    if (revenueTo && revenueValue > Number(revenueTo)) {
      return false;
    }

    return true;
  })
  .map((item) => ({
    ...item,
    revenue: Number(item?.revenue) || 0,
    netRevenue: Number(item?.netRevenue) || 0,
    saleQuantity: item?.saleQuantity ?? 0,
    returnQuantity: item?.returnQuantity ?? 0,
    returnValue: Number(item?.returnValue) || 0,
  }));



  const columns = [
    {
      key: 'productId',
      title: 'Mã sản phẩm',
      render: (_: any, row: any) => (
        <Text className="text-sm font-semibold text-left">{row.productId}</Text>
      ),
      width: 150,
    },
    {
      key: 'productName',
      title: 'Tên sản phẩm',
      render: (_: any, row: any) => (
        <Text className="text-sm font-semibold text-left">{row.productName}</Text>
      ),
      width: 250,
    },
    {
      key: 'saleQuantity',
      title: 'Số lượng bán',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center">{row.saleQuantity ?? '-'}</Text>
      ),
    },
    {
      key: 'revenue',
      title: 'Doanh thu',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center">{formatCurrency(row.revenue)}</Text>
      ),
    },
    {
      key: 'returnValue',
      title: 'Số tiền trả lại',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center">{formatCurrency(row.returnValue)}</Text>
      ),
    },
    {
      key: 'netRevenue',
      title: 'Thực thu',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center">{formatCurrency(row.netRevenue || row.net)}</Text>
      ),
    },
  ];
  const handleExportPDF = async () => {
    try {
      const dateStr = selectedDate.toLocaleDateString('vi-VN');
      
      const htmlContent = `
        <h1>Báo cáo cuối ngày - Hàng hóa (${dateStr})</h1>
        <table border="1" style="border-collapse: collapse; width: 100%;">
          <thead>
            <tr>
              <th>Mã SP</th>
              <th>Tên SP</th>
              <th>SL bán</th>
              <th>Doanh thu</th>
              <th>Tiền trả lại</th>
              <th>Thực thu</th>
            </tr>
          </thead>
          <tbody>
            ${transformData.map(row => `
              <tr>
                <td>${row.productId}</td>
                <td>${row.productName}</td>
                <td style="text-align: center;">${row.saleQuantity}</td>
                <td style="text-align: right;">${formatCurrency(row.revenue)}</td>
                <td style="text-align: right;">${formatCurrency(row.returnValue)}</td>
                <td style="text-align: right;">${formatCurrency(row.netRevenue)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
  
      const file = await RNHTMLtoPDF.convert({
        html: htmlContent,
        fileName: `baocao_hanghoa_${Date.now()}`,
        base64: false,
      });
  
      if (file?.filePath) {
        await Share.open({
          title: 'Chia sẻ PDF',
          url: Platform.OS === 'android' ? `file://${file.filePath}` : file.filePath,
          type: 'application/pdf',
        });
      }
    } catch (error) {
      console.error('Lỗi xuất PDF:', error);
    }
  };

  return (
  <Block className="flex-1 w-full p-6 bg-gray-50">
  {/* Nút chọn ngày */}
  <Block className="items-start mb-6">
    <Text className="mb-2 text-sm font-medium text-gray-700">Chọn ngày</Text>
    <TouchableOpacity
      onPress={() => setShowPicker(true)}
      className="px-4 py-3 border border-gray-300 rounded-lg bg-white shadow-sm w-[200px]"
    >
      <Text className="text-base text-gray-800">{selectedDate.toLocaleDateString('vi-VN')}</Text>
    </TouchableOpacity>
  </Block>

  {showPicker && (
    <DateTimePicker
      value={selectedDate}
      mode="date"
      display={Platform.OS === 'ios' ? 'spinner' : 'default'}
      onChange={(event, date) => {
        setShowPicker(false);
        if (date) setSelectedDate(date);
      }}
    />
  )}

  {loading && (
    <View className="items-center justify-center py-10">
      <ActivityIndicator size="large" color="#2563eb" />
    </View>
  )}

  {error && (
    <Text className="text-center text-red-500 font-medium py-4">{error}</Text>
  )}

  {/* Bộ lọc */}
  <Block className="flex-row flex-wrap gap-4 mb-6">
    <Block className="w-[200px]">
      <Text className="mb-1 text-sm font-medium text-gray-700">Mã sản phẩm</Text>
      <TextInput
        value={productId}
        onChangeText={setProductId}
        placeholder="Nhập mã sản phẩm"
        className="border border-gray-300 p-3 rounded-lg bg-white"
      />
    </Block>

    <Block className="w-[150px]">
      <Text className="mb-1 text-sm font-medium text-gray-700">Doanh thu từ</Text>
      <TextInput
        value={revenueFrom}
        onChangeText={setRevenueFrom}
        placeholder="0"
        keyboardType="numeric"
        className="border border-gray-300 p-3 rounded-lg bg-white"
      />
    </Block>

    <Block className="w-[150px]">
      <Text className="mb-1 text-sm font-medium text-gray-700">Doanh thu đến</Text>
      <TextInput
        value={revenueTo}
        onChangeText={setRevenueTo}
        placeholder="0"
        keyboardType="numeric"
        className="border border-gray-300 p-3 rounded-lg bg-white"
      />
    </Block>

    <TouchableOpacity
      onPress={handleExportPDF}
      className="bg-blue-600 px-6 py-3 rounded-lg items-center justify-center self-end mt-auto"
    >
      <Text className="text-white font-semibold">📄 Xuất PDF</Text>
    </TouchableOpacity>
  </Block>

  {/* Bảng dữ liệu */}
  {!loading && !error && (
    <>
      {transformData.length === 0 ? (
        <Text className="text-center text-red-500 font-medium py-6">Không có dữ liệu</Text>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ minWidth: 1800 }}>
          <Block className="rounded-xl bg-white border border-gray-200 overflow-hidden shadow-sm">
            <Table
              columns={columns}
              data={transformData}
              itemsPerPage={10}
              containerClassName="min-w-[1800]"
              headerRowClassName="bg-gray-100 border-b border-gray-300"
              headerCellClassName="text-sm font-semibold px-4 py-3 text-center text-gray-700"
              rowClassName="bg-white border-b border-gray-200"
              cellClassName="text-sm px-4 py-4 text-center"
            />
          </Block>
        </ScrollView>
      )}
    </>
  )}
</Block>

  );
};

export default EndOfDayReportHangHoa;
