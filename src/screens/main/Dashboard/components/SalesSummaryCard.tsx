import KiotVietService from 'firebase/service/reports/main/KiotVietService';
import React, { useState } from 'react';
import { View, Text, Button, ActivityIndicator, StyleSheet } from 'react-native';

const SalesTestScreen = () => {
  const [summary, setSummary] = useState<null | {
    totalSales: number;
    totalReturns: number;
    percentChangeVsYesterday: number;
    percentChangeVsLastMonth: number;
  }>(null);

  const [loading, setLoading] = useState(false);

  const handleGetSummary = async () => {
    setLoading(true);
    try {
      const result = await KiotVietService.getDailySalesSummary(new Date(), 'branch10');
      setSummary(result);
    } catch (error) {
      console.error('Lỗi khi lấy dữ liệu:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>📊 Test Daily Sales Summary</Text>
      <Button title="Lấy dữ liệu hôm nay" onPress={handleGetSummary} disabled={loading} />
      {loading && <ActivityIndicator size="small" color="#0000ff" style={{ marginTop: 10 }} />}
      {summary && (
        <View style={styles.summaryBox}>
          <Text style={styles.item}>🛒 Tổng bán hàng: {summary.totalSales}</Text>
          <Text style={styles.item}>↩️ Tổng hoàn trả: {summary.totalReturns}</Text>
          <Text style={styles.item}>📈 % thay đổi hôm qua: {summary.percentChangeVsYesterday}%</Text>
          <Text style={styles.item}>📉 % thay đổi tháng trước: {summary.percentChangeVsLastMonth}%</Text>
        </View>
      )}
    </View>
  );
};

export default SalesTestScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'flex-start',
    backgroundColor: '#fff',
  },
  header: {
    fontSize: 18,
    marginBottom: 10,
    fontWeight: '600',
  },
  summaryBox: {
    marginTop: 20,
  },
  item: {
    fontSize: 16,
    marginVertical: 4,
  },
});
