import React, { useEffect, useState, useCallback } from 'react';
import { Text, View, ActivityIndicator, ScrollView, Button } from 'react-native';
import { useAppSelector } from '@hooks';  // Đảm bảo bạn đã import useAppSelector để lấy branchId từ Redux
import FinancialReportService from '../../../../firebase/service/reports/finacial/FinancialReportService';
import { FinancialReportFilters, FinancialSummaryReport,FinancialReportConcern } from '../../../../firebase/service/reports/finacial/type';

const FinancialReportScreen = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [reportData, setReportData] = useState<FinancialSummaryReport[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Lấy thông tin branchId từ Redux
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
      console.log('Dữ liệu báo cáo tài chính:', report); // Log dữ liệu trả về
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
      branchId: branchId,  // Sử dụng branchId lấy từ Redux
      concern: FinancialReportConcern.SUMMARY,  // Hoặc concern khác như EXPENSES, SALES, v.v.
      startDate: new Date('2025-01-01'), // Chọn ngày bắt đầu
      endDate: new Date('2026-12-31'), // Chọn ngày kết thúc
    };

    fetchFinancialReport(filters);
  }, [branchId, fetchFinancialReport]); // Chỉ chạy lại khi branchId thay đổi

  if (loading) {
    return <ActivityIndicator size="large" color="#0000ff" />;
  }

  if (error) {
    return <Text>{error}</Text>;
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold' }}>Báo cáo tài chính</Text>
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
     <Button
  title="Tải lại báo cáo"
  onPress={() => {
    if (!branchId) {
      setError('Không tìm thấy chi nhánh');
      return;
    }

    fetchFinancialReport({
      branchId,
      concern: FinancialReportConcern.SUMMARY,
      startDate: new Date('2025-01-01'),
      endDate: new Date('2025-12-31'),
    });
  }}
/>
    </ScrollView>
  );
};

export default FinancialReportScreen;
