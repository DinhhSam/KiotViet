import React, { useState, useEffect } from 'react';
import { ScrollView, ActivityIndicator, View, Platform, TouchableOpacity, TextInput } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Table } from '@components/common/Table';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { ReportConcern } from '../../../../firebase/service/reports/end-of-day/type';
import { Picker } from '@react-native-picker/picker';
import EndOfDayReportService from '../../../../firebase/service/reports/end-of-day/EndOfDayReportService';
import { useAppSelector } from '@hooks';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import Share from 'react-native-share';

interface EndOfDayReportThuChiProps {
  onDataChange?: (data: any[]) => void;
}

function getDateRangeFromDayAndTime(
  selectedDate: string
): { startDate: Date; endDate: Date } {
  const startDate = new Date(`${selectedDate}T00:00:00.000Z`);
  const endDate = new Date(`${selectedDate}T23:59:59.999Z`);
  return { startDate, endDate };
}


const EndOfDayReportThuChi = ({ onDataChange }: EndOfDayReportThuChiProps) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [rawData, setRawData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch || 'branch10';
  const [sourceFilter, setSourceFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const getDefaultFilters = () => {
    const dateString = selectedDate.toISOString().split('T')[0];
    const { startDate, endDate } = getDateRangeFromDayAndTime(dateString);
    return {
      startDate,
      endDate,
      branchId,
      concern: ReportConcern.RECEIPT_PAYMENT,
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
    fetchReport(ReportConcern.RECEIPT_PAYMENT);
  }, [selectedDate]);

  const formatCurrency = (val: number | undefined) => {
    if (typeof val !== 'number') return '-';
    return val.toLocaleString('vi-VN');
  };

  const transformData = rawData
  .filter((item) => {
    // Lọc theo người nộp
    if (sourceFilter && !item.source?.toLowerCase().includes(sourceFilter.trim().toLowerCase())) {
      return false;
    }

    // Lọc theo loại giao dịch
    if (typeFilter && item.type !== typeFilter) {
      return false;
    }

    return true;
  })
  .map((item) => ({
    ...item,
    transactionId: item.transactionId,
    source: item.source,
    amount: item.amount ?? 0,
    createdAt: item.createdAt,
    type: item.type,
  }));


  const columns = [
    {
      key: 'transactionId',
      title: 'Mã giao dịch',
      render: (_: any, row: any) => (
        <Text className="text-sm font-semibold text-left">{row.transactionId}</Text>
      ),
      width: 150,
    },
    {
      key: 'source',
      title: 'Người nộp',
      render: (_: any, row: any) => (
        <Text className="text-sm font-semibold text-left">{row.source}</Text>
      ),
      width: 250,
    },
    {
      key: 'amount',
      title: 'Số tiền',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center">{formatCurrency(row.amount)}</Text>
      ),
    },
    {
      key: 'createdAt',
      title: 'Thời gian',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center">{new Date(row.createdAt).toLocaleString()}</Text>
      ),
    },
    {
      key: 'type',
      title: 'Loại giao dịch',
      render: (_: any, row: any) => (
        <Text className="text-sm text-center">{row.type}</Text>
      ),
    },
  ];
  
  const generatePDF = async () => {
    const htmlContent = `
      <html>
        <head>
          <style>
            table {
              width: 100%;
              border-collapse: collapse;
            }
            th, td {
              border: 1px solid #ccc;
              padding: 8px;
              font-size: 12px;
              text-align: left;
            }
            th {
              background-color: #f0f0f0;
            }
          </style>
        </head>
        <body>
          <h2>Báo cáo Thu Chi - ${selectedDate.toLocaleDateString('vi-VN')}</h2>
          <table>
            <tr>
              <th>Mã GD</th>
              <th>Người nộp</th>
              <th>Số tiền</th>
              <th>Thời gian</th>
              <th>Loại GD</th>
            </tr>
            ${transformData
              .map(
                (item) => `
                  <tr>
                    <td>${item.transactionId}</td>
                    <td>${item.source}</td>
                    <td>${formatCurrency(item.amount)}</td>
                    <td>${new Date(item.createdAt).toLocaleString()}</td>
                    <td>${item.type}</td>
                  </tr>`
              )
              .join('')}
          </table>
        </body>
      </html>
    `;
  
    try {
      const options = {
        html: htmlContent,
        fileName: `BaoCaoThuChi_${selectedDate.toISOString().split('T')[0]}`,
        directory: 'Documents',
      };
  
      const file = await RNHTMLtoPDF.convert(options);
  
      await Share.open({
        url: `file://${file.filePath}`,
        type: 'application/pdf',
        failOnCancel: false,
      });
    } catch (error) {
      console.error('Lỗi khi tạo PDF:', error);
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
            setShowPicker(false); // đóng picker
            if (date) {
              setSelectedDate(date);
            }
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
   <Block className="flex-row mb-4 space-x-4">
  {/* Ô nhập người nộp */}
  <Block className="flex-1">
    <Text className="mb-1 font-medium">Người nộp</Text>
    <TextInput
      className="border border-gray-300 rounded-md p-2"
      placeholder="Nhập tên người nộp"
      value={sourceFilter}
      onChangeText={setSourceFilter}
    />
  </Block>

  {/* Dropdown loại giao dịch */}
  <Block className="w-[150px]">
    <Text className="mb-1 font-medium">Loại giao dịch</Text>
    <View className="border border-gray-300 rounded-md overflow-hidden">
      <Picker
        selectedValue={typeFilter}
        onValueChange={(value) => setTypeFilter(value)}
        style={{ height: 40 }} // ✅ style nằm trong prop "style"
      >
        <Picker.Item label="Tất cả" value="" />
        <Picker.Item label="THU" value="Thu" />
        <Picker.Item label="CHI" value="Chi" />
      </Picker>
    </View>
  </Block>
  
</Block>
<TouchableOpacity
  onPress={generatePDF}
  className="bg-blue-500 px-4 py-2 rounded-md self-start mb-4"
>
  <Text className="text-white font-semibold">Xuất PDF</Text>
</TouchableOpacity>


  {!loading && !error && (
        <>
          {transformData.length === 0 ? (
            <Text className="text-center text-red-500 font-medium py-6">Không có dữ liệu</Text>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ minWidth: 1800 }}>
              <Block className="rounded-xl bg-white border border-gray-200 overflow-hidden">
                <Table
                  columns={columns}
                  data={transformData}
                  itemsPerPage={10}
                  containerClassName="min-w-[1800]"
                  headerRowClassName="bg-gray-100 border-b border-gray-300"
                  headerCellClassName="text-sm font-semibold px-4 py-4 text-center text-gray-700"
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

export default EndOfDayReportThuChi;
