import React, { useEffect, useState, useCallback } from 'react';
import { Text, View, ActivityIndicator, ScrollView, Button, Platform } from 'react-native';
import { useAppSelector } from '@hooks';
import FinancialReportService from '../../../../firebase/service/reports/finacial/FinancialReportService';
import { FinancialReportFilters, FinancialSummaryReport, FinancialReportConcern } from '../../../../firebase/service/reports/finacial/type';
import DateTimePicker from '@react-native-community/datetimepicker';

const FinancialReportScreen = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [reportData, setReportData] = useState<FinancialSummaryReport[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<Date>(new Date('2025-01-01'));
  const [endDate, setEndDate] = useState<Date>(new Date('2025-12-31'));
  const [showStartPicker, setShowStartPicker] = useState<boolean>(false);
  const [showEndPicker, setShowEndPicker] = useState<boolean>(false);

  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch;

  const fetchFinancialReport = useCallback(async (filters: FinancialReportFilters) => {
    if (!branchId) {
      setError('Branch ID is missing');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const report = await FinancialReportService.getFinancialReport(filters);
      console.log('Dữ liệu báo cáo tài chính:', report);
      setReportData(report);
    } catch (err) {
      setError('Không thể tải báo cáo tài chính');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  }, [branchId]);

  useEffect(() => {
    if (!branchId) return;
    const filters: FinancialReportFilters = {
      branchId,
      concern: FinancialReportConcern.SUMMARY,
      startDate,
      endDate,
    };

    fetchFinancialReport(filters);
  }, [branchId, startDate, endDate, fetchFinancialReport]);

  const onStartDateChange = (event: any, selectedDate?: Date) => {
    const currentDate = selectedDate || startDate;
    setShowStartPicker(Platform.OS === 'ios'); // Keep picker open on iOS, close on Android
    setStartDate(currentDate);
  };

  const onEndDateChange = (event: any, selectedDate?: Date) => {
    const currentDate = selectedDate || endDate;
    setShowEndPicker(Platform.OS === 'ios'); // Keep picker open on iOS, close on Android
    setEndDate(currentDate);
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#0000ff" />;
  }

  if (error) {
    return <Text>{error}</Text>;
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold' }}>Báo cáo tài chính</Text>

      {/* Date Picker for Start Date */}
      <View style={{ marginVertical: 10 }}>
        <Text>Ngày bắt đầu:</Text>
        <Button title={startDate.toLocaleDateString()} onPress={() => setShowStartPicker(true)} />
        {showStartPicker && (
          <DateTimePicker
            value={startDate}
            mode="date"
            display="default"
            onChange={onStartDateChange}
          />
        )}
      </View>

      {/* Date Picker for End Date */}
      <View style={{ marginVertical: 10 }}>
        <Text>Ngày kết thúc:</Text>
        <Button title={endDate.toLocaleDateString()} onPress={() => setShowEndPicker(true)} />
        {showEndPicker && (
          <DateTimePicker
            value={endDate}
            mode="date"
            display="default"
            onChange={onEndDateChange}
          />
        )}
      </View>

      {/* Reload Report Button */}
      <Button
        title="Tải báo cáo"
        onPress={() => {
          if (!branchId) {
            setError('Không tìm thấy chi nhánh');
            return;
          }

          fetchFinancialReport({
            branchId,
            concern: FinancialReportConcern.SUMMARY,
            startDate,
            endDate,
          });
        }}
      />

      {reportData.length === 0 ? (
        <Text>Không có dữ liệu</Text>
      ) : (
        reportData.map((report, index) => (
          <View key={index} style={{ marginBottom: 20 }}>
            <Text style={{ fontSize: 18, fontWeight: '600' }}>Kỳ báo cáo: {report.period}</Text>
            <Text>Doanh thu bán hàng: {report.salesRevenue.toLocaleString()}</Text>
            <Text>Giảm giá thương mại: {report.commercialDiscount.toLocaleString()}</Text>
            <Text>Lợi nhuận ròng: {report.netProfit.toLocaleString()}</Text>
            <Text>Giá vốn hàng bán (COGS): {report.costOfGoodsSold.toLocaleString()}</Text>
            <Text>Lợi nhuận gộp: {report.grossProfit.toLocaleString()}</Text>
            <Text>Chi phí hoạt động: {report.operatingExpenses.toLocaleString()}</Text>
            <Text>Lợi nhuận hoạt động: {report.operatingProfit.toLocaleString()}</Text>
            <Text>Chi phí khác: {report.otherExpenses.toLocaleString()}</Text>
            <Text>Doanh thu thuần (Net Revenue): {report.netRevenue.toLocaleString()}</Text>
            <Text>Trả lại hàng bán: {report.salesReturns.toLocaleString()}</Text>
            <Text>Giảm giá bán: {report.salesDeductions.toLocaleString()}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
};

export default FinancialReportScreen;