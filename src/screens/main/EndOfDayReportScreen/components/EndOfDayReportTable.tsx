import React, { useState, useEffect } from 'react';
import { ScrollView, ActivityIndicator, View, Platform, TouchableOpacity, TextInput } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Table } from '@components/common/Table';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { ReportConcern } from '../../../../firebase/service/reports/end-of-day/type';
import EndOfDayReportService from '../../../../firebase/service/reports/end-of-day/EndOfDayReportService';
import { useAppSelector } from '@hooks';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import Share from 'react-native-share';

interface EndOfDayReportTableProps {
  onDataChange?: (data: any[]) => void;
}

function getDateRangeFromDayAndTime(
  selectedDate: string
): { startDate: Date; endDate: Date } {
  const startDate = new Date(`${selectedDate}T00:00:00.000Z`);
  const endDate = new Date(`${selectedDate}T23:59:59.999Z`);
  return { startDate, endDate };
}

const EndOfDayReportTable = ({ onDataChange }: EndOfDayReportTableProps) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [rawData, setRawData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [transactionId, setTransactionId] = useState('');
  const [revenueFrom, setRevenueFrom] = useState('');
  const [revenueTo, setRevenueTo] = useState('');

  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch || 'branch10';

  const getDefaultFilters = () => {
    const dateString = selectedDate.toISOString().split('T')[0];
    const { startDate, endDate } = getDateRangeFromDayAndTime(dateString);

    return {
      startDate,
      endDate,
      branchId,
      concern: ReportConcern.SALE,
      transactionId: transactionId.trim() || undefined,
      revenueFrom: revenueFrom ? Number(revenueFrom) : undefined,
      revenueTo: revenueTo ? Number(revenueTo) : undefined,
    };
  };

  const fetchReport = async (concern: ReportConcern) => {
    try {
      setLoading(true);
      const filters = { ...getDefaultFilters(), concern };
      const data = await EndOfDayReportService.getEndOfDayReport(filters);
      console.log('Fetched data:', data);
      setRawData(data);
      setError(null);
    } catch (err) {
      setError(`Lỗi lấy dữ liệu: ${err}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport(ReportConcern.SALE);
  }, [selectedDate]);

  const formatCurrency = (val: number | undefined) => {
    if (typeof val !== 'number') return '-';
    return val.toLocaleString('vi-VN');
  };


  const transformData = rawData
    .filter((item) => {
      if (transactionId && !item.transactionId.includes(transactionId.trim())) {
        return false;
      }
      if (revenueFrom && item.revenue < Number(revenueFrom)) {
        return false;
      }
      if (revenueTo && item.revenue > Number(revenueTo)) {
        return false;
      }
      return true;
    })
    .map((item) => ({
      ...item,
      quantity: item?.quantity ?? 0,
      revenue: item?.revenue ?? 0,
      customerPayment: item?.customerPayment ?? 0,
      returnAmount: item?.returnAmount ?? 0,
      vat: item?.vat ?? 0,
      netRevenue: item?.netRevenue ?? 0,
    }));

    const columns = [
      {
        key: 'transactionId',
        title: 'Mã giao dịch',
        render: (_: any, row: any) => (
          <Text className="text-sm font-semibold text-left text-blue-600 hover:text-blue-800 transition-all">
            {row.transactionId || '-'}
          </Text>
        ),
        width: 250,
      },
      {
        key: 'type',
        title: 'Loại',
        render: (_: any, row: any) => (
          <Text className={`text-sm text-center ${row.type === 'RETURN' ? 'text-red-600' : 'text-green-600'}`}>
            {row.type === 'RETURN' ? 'Trả hàng' : 'Bán hàng'}
          </Text>
        ),
      },
      {
        key: 'createdAt',
        title: 'Thời gian',
        render: (_: any, row: any) => (
          <Text className="text-sm text-center">
            {row.createdAt ? new Date(row.createdAt).toLocaleString() : '-'}
          </Text>
        ),
      },
      {
        key: 'quantity',
        title: 'Số lượng',
        render: (_: any, row: any) => (
          <Text className="text-sm text-center">{row.quantity ?? '-'}</Text>
        ),
      },
      {
        key: 'revenue',
        title: 'Doanh thu',
        render: (_: any, row: any) => (
          <Text className="text-sm text-center">
            {formatCurrency(Number(row.revenue) || 0)}
          </Text>
        ),
      },
      {
        key: 'customerPayment',
        title: 'Thu khác',
        render: (_: any, row: any) => (
          <Text className="text-sm text-center">
            {formatCurrency(Number(row.customerPayment) || 0)}
          </Text>
        ),
      },
      {
        key: 'returnAmount',
        title: 'Số tiền trả lại',
        render: (_: any, row: any) => (
          <Text className="text-sm text-center text-red-500">
            {formatCurrency(Number(row.returnAmount) || 0)}
          </Text>
        ),
      },
      {
        key: 'vat',
        title: 'Thuế VAT',
        render: (_: any, row: any) => (
          <Text className="text-sm text-center">
            {formatCurrency(Number(row.vat) || 0)}
          </Text>
        ),
      },
      {
        key: 'netRevenue',
        title: 'Doanh thu thực',
        render: (_: any, row: any) => (
          <Text className="text-sm text-center font-medium">
            {formatCurrency(Number(row.netRevenue) || 0)}
          </Text>
        ),
      },
    ];
    

    const generatePDF = async () => {
      const htmlContent = `
        <h1 style="text-align: center;">Báo cáo cuối ngày - Bán hàng</h1>
        <table border="1" cellspacing="0" cellpadding="5" style="width: 100%; border-collapse: collapse; font-family: Arial, sans-serif; font-size: 12px;">
          <thead>
            <tr style="background-color: #f0f0f0;">
              <th>Loại</th>
              <th>Mã giao dịch</th>
              <th>Thời gian</th>
              <th>Số lượng</th>
              <th>Doanh thu</th>
              <th>Thu khác</th>
              <th>Trả lại</th>
              <th>VAT</th>
              <th>Doanh thu thực</th>
            </tr>
          </thead>
          <tbody>
            ${transformData
              .map(
                (item) => `
              <tr>
                <td style="text-align: center;">${item.type === 'RETURN' ? 'Trả hàng' : 'Bán hàng'}</td>
                <td style="text-align: center;">${item.transactionId}</td>
                <td style="text-align: center;">${new Date(item.createdAt).toLocaleString()}</td>
                <td style="text-align: center;">${item.quantity ?? 0}</td>
                <td style="text-align: right;">${formatCurrency(Number(item.revenue) || 0)}</td>
                <td style="text-align: right;">${formatCurrency(Number(item.customerPayment) || 0)}</td>
                <td style="text-align: right;">${formatCurrency(Number(item.returnAmount) || 0)}</td>
                <td style="text-align: right;">${formatCurrency(Number(item.vat) || 0)}</td>
                <td style="text-align: right; font-weight: bold;">${formatCurrency(Number(item.netRevenue) || 0)}</td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      `;
    
      const options = {
        html: htmlContent,
        fileName: 'BaoCaoCuoiNgay',
        directory: 'Documents',
      };
    
      try {
        const file = await RNHTMLtoPDF.convert(options);
    
        await Share.open({
          title: 'Báo cáo cuối ngày',
          url: `file://${file.filePath}`,
          type: 'application/pdf',
        });
      } catch (err) {
        console.error('Lỗi khi chia sẻ PDF:', err);
      }
    };
    

  return (
    <Block className="flex-1 w-full p-8 bg-gray-50">
      {/* Bộ lọc */}
      <Block className="mb-6 space-y-4">
        <TouchableOpacity
          onPress={() => setShowPicker(true)}
          className="p-4 border border-gray-300 rounded-md w-[220px] bg-white transition-all"
        >
          <Text className="text-base font-medium text-gray-800">{selectedDate.toLocaleDateString('vi-VN')}</Text>
        </TouchableOpacity>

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

        <TextInput
          placeholder="Lọc theo Mã giao dịch"
          value={transactionId}
          onChangeText={setTransactionId}
          className="border border-gray-300 rounded-md px-4 py-3 "
        />

        <View className="flex-row space-x-3">
          <TextInput
            placeholder="Doanh thu từ"
            keyboardType="numeric"
            value={revenueFrom}
            onChangeText={setRevenueFrom}
            className="flex-1 border border-gray-300 rounded-md px-4 py-3 "
          />
          <TextInput
            placeholder="Doanh thu đến"
            keyboardType="numeric"
            value={revenueTo}
            onChangeText={setRevenueTo}
            className="flex-1 border border-gray-300 rounded-md px-4 py-3 "
          />
        </View>

        <TouchableOpacity
          onPress={generatePDF}
          className="mt-4 bg-blue-600 text-white p-4 rounded-md self-start w-[160px]">
          <Text className="text-white font-semibold text-center">Xuất PDF</Text>
        </TouchableOpacity>
      </Block>
     
      {loading && (
        <View className="items-center justify-center py-12">
          <ActivityIndicator size="large" color="#2563eb" />
        </View>
      )}

      {error && (
        <Text className="text-center text-red-500 font-medium py-6">{error}</Text>
      )}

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
                  headerCellClassName="text-sm font-semibold px-4 py-2 text-center text-gray-700"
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

export default EndOfDayReportTable;
