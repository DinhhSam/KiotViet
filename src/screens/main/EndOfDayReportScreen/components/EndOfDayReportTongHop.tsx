import React, { useState, useEffect } from 'react';
import { ScrollView, ActivityIndicator, View, Platform, TouchableOpacity } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Table } from '@components/common/Table';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { ReportConcern } from '../../../../firebase/service/reports/end-of-day/type';
import EndOfDayReportService from '../../../../firebase/service/reports/end-of-day/EndOfDayReportService';
import { useAppSelector } from '@hooks';
import { Picker } from '@react-native-picker/picker';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import Share from 'react-native-share';
interface EndOfDayReportHangHoaProps {
  onDataChange?: (data: any[]) => void;
}

function getDateRangeFromDayAndTime(selectedDate: string): { startDate: Date; endDate: Date } {
  const startDate = new Date(`${selectedDate}T00:00:00.000Z`);
  const endDate = new Date(`${selectedDate}T23:59:59.999Z`);
  return { startDate, endDate };
}

const EndOfDayReportHangHoa = ({ onDataChange }: EndOfDayReportHangHoaProps) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [rawData, setRawData] = useState<any>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch || 'branch10';
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<string>(''); 
  const getDefaultFilters = () => {
    const dateString = selectedDate.toISOString().split('T')[0];
    const { startDate, endDate } = getDateRangeFromDayAndTime(dateString);
    return {
      startDate,
      endDate,
      branchId,
      concern: ReportConcern.SUMMARY,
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
      console.log("Dữ liệu trả về từ Firebase:", data);
      setRawData(data);
      setError(null);
    } catch (err) {
      setError(`Error fetching ${concern} report: ${err}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport(ReportConcern.SUMMARY);
  }, [selectedDate]);

  const formatCurrency = (val: number | undefined) => {
    if (typeof val !== 'number') return '-';
    return val.toLocaleString('vi-VN') + ' ₫';
  };

  // Xử lý dữ liệu từ receiptPayment
 // Xử lý dữ liệu từ receiptPayment
const transformData =
rawData && rawData.receiptPayment
  ? Object.entries(rawData.receiptPayment)
      .filter(([method, amount]) => {
        // Loại bỏ phương thức thanh toán "type"
        if (method === 'type') return false;

        // Lọc theo phương thức thanh toán nếu có bộ lọc
        if (paymentMethodFilter && method.toLowerCase() !== paymentMethodFilter.trim().toLowerCase()) {
          return false;
        }
        return true;
      })
      .map(([method, amount]) => ({
        method,
        amount,
        type: rawData.receiptPayment.type, // Thêm kiểu thu/chi vào
      }))
  : [];



  const columns = [
    {
      key: 'method',
      title: 'Phương thức thanh toán',
      render: (_: any, row: any) => (
        <Text className="text-sm font-semibold text-left capitalize">{row.method}</Text>
      ),
    },
    {
      key: 'amount',
      title: 'Số tiền',
      render: (_: any, row: any) => (
        <Text className="text-sm text-right">{formatCurrency(row.amount)}</Text>
      ),
    },
    {
      key: 'type',
      title: 'Loại giao dịch',
      render: (_: any, row: any) => (
        <Text className="text-sm text-left">{row.type}</Text>
      ),
    },
  ];
  
  const handleExportPDF = async () => {
    try {
      const dateStr = selectedDate.toLocaleDateString('vi-VN');
  
      // Tạo nội dung HTML từ dữ liệu bảng
      const htmlContent = `
        <h1 style="text-align: center;">Báo cáo cuối ngày - ${dateStr}</h1>
        <table style="width: 100%; border-collapse: collapse;" border="1">
          <thead>
            <tr>
              <th style="padding: 8px;">Phương thức</th>
              <th style="padding: 8px;">Số tiền</th>
              <th style="padding: 8px;">Loại giao dịch</th>
            </tr>
          </thead>
          <tbody>
            ${transformData
              .map(
                (item) => `
              <tr>
                <td style="padding: 8px;">${item.method}</td>
                <td style="padding: 8px; text-align: right;">${formatCurrency(item.amount)}</td>
                <td style="padding: 8px;">${item.type}</td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      `;
  
      const options = {
        html: htmlContent,
        fileName: `BaoCaoHangHoa_${Date.now()}`,
        directory: 'Documents',
      };
  
      const file = await RNHTMLtoPDF.convert(options);
  
      await Share.open({
        url: Platform.OS === 'android' ? `file://${file.filePath}` : file.filePath,
        type: 'application/pdf',
      });
    } catch (err) {
      console.error('Lỗi xuất PDF:', err);
    }
  };
  
  return (
    <Block className="flex-1 w-full p-4">
      {/* Nút chọn ngày */}
      <TouchableOpacity
        onPress={() => setShowPicker(true)}
        className="mb-4 p-3 border border-gray-300 rounded-md w-[200px]"
      >
        <Text className="text-base">{selectedDate.toLocaleDateString('vi-VN')}</Text>
      </TouchableOpacity>

      {showPicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(event, date) => {
            setShowPicker(false);
            if (date) {
              setSelectedDate(date);
            }
          }}
        />
      )}
{/* Picker để chọn phương thức thanh toán */}
<View className="my-4">
        <Text className="text-base mb-2">Chọn phương thức thanh toán:</Text>
        <Picker
          selectedValue={paymentMethodFilter}
          onValueChange={(value) => setPaymentMethodFilter(value)}
          style={{ height: 50, width: 200 }}
        >
          <Picker.Item label="Tất cả" value="" />
          <Picker.Item label="Tiền mặt" value="cash" />
          <Picker.Item label="Chuyển khoản" value="transfer" />
          <Picker.Item label="Thẻ tín dụng" value="credit" />
          {/* Thêm các phương thức thanh toán khác ở đây */}
        </Picker>
      </View>
      {loading && (
        <View className="items-center justify-center py-10">
          <ActivityIndicator size="large" color="#2563eb" />
        </View>
      )}

      {error && (
        <Text className="text-center text-red-500 font-medium py-4">{error}</Text>
      )}
      <TouchableOpacity
          onPress={handleExportPDF}
          className="mt-4 bg-blue-600 px-4 py-3 rounded-md w-[200px]"
        >
          <Text className="text-white text-center font-medium">Xuất PDF</Text>
      </TouchableOpacity>
      {!loading && !error && (
  transformData.length === 0 ? (
    <Text className="text-center text-red-500 font-medium mt-6">Không có dữ liệu</Text>
  ) : (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ minWidth: 600 }}>
      <Block className="rounded-xl bg-white border border-gray-200 overflow-hidden">
        <Table
          columns={columns}
          data={transformData}
          itemsPerPage={10}
          containerClassName="min-w-[600]"
          headerRowClassName="bg-gray-100 border-b border-gray-300"
          headerCellClassName="text-sm font-semibold px-4 py-3 text-center"
          rowClassName="bg-white border-b border-gray-100"
          cellClassName="text-sm px-4 py-3 text-center"
        />
      </Block>
    </ScrollView>
  )
)}

    </Block>
  );
};

export default EndOfDayReportHangHoa;
