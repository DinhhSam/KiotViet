import React from 'react';
import {
  TouchableOpacity,
  Alert,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import { Text } from '@components/base/Text';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import Share from 'react-native-share';
import { Feather } from '@expo/vector-icons'; 
import { Block } from '@components/base/Block';


interface ExportSalesPDFButtonProps {
  data: any[];
  reportInfo: {
    createdAt?: string;
    fromDate?: string;
    toDate?: string;
    branch?: string;
  };
}

const ExportSalesPDFButton = ({ data, reportInfo }: ExportSalesPDFButtonProps) => {
  const formatCurrency = (val: number) =>
    val?.toLocaleString('vi-VN') ?? '-';

  const buildHtml = () => {
    const { createdAt, fromDate, toDate, branch } = reportInfo;

    let html = `
      <div style="font-family: Arial, sans-serif; font-size: 12px;">
        <h2 style="text-align: center;">BÁO CÁO THỐNG KÊ BÁN HÀNG</h2>
        <p>Ngày lập: ${createdAt || '-'}</p>
        <p>Từ ngày: ${fromDate || '-'}</p>
        <p>Đến ngày: ${toDate || '-'}</p>
        <p>Chi nhánh: ${branch || '-'}</p>

        <table border="1" style="border-collapse: collapse; width: 100%; margin-top: 12px;">
          <thead style="background-color: #D4EDFA;">
            <tr>
              <th>Thời gian</th>
              <th>Doanh thu</th>
              <th>Giá trị trả</th>
              <th>Doanh thu thuần</th>
            </tr>
          </thead>
          <tbody>
    `;

    data.forEach((item) => {
      html += `
        <tr>
          <td style="text-align: left; padding: 4px;">${item.date}</td>
          <td style="text-align: right;">${formatCurrency(item.revenue)}</td>
          <td style="text-align: right; color: red;">${formatCurrency(item.refund)}</td>
          <td style="text-align: right; color: blue;">${formatCurrency(item.net)}</td>
        </tr>
      `;

      if (item.details && item.details.length > 0) {
        html += `
          <tr>
            <td colspan="4" style="padding: 0;">
              <table border="1" style="border-collapse: collapse; width: 100%; font-size: 11px; margin-top: 6px;">
                <thead style="background-color: #DFFFD6;">
                  <tr>
                    <th>Mã hóa đơn</th>
                    <th>Thời gian</th>
                    <th>Khách hàng</th>
                    <th>Doanh thu</th>
                  </tr>
                </thead>
                <tbody>
        `;
        item.details.forEach((detail: any) => {
          html += `
            <tr>
              <td>${detail.code}</td>
              <td>${detail.time}</td>
              <td>${detail.customer}</td>
              <td style="text-align: right;">${formatCurrency(detail.revenue)}</td>
            </tr>
          `;
        });

        html += `
                </tbody>
              </table>
            </td>
          </tr>
        `;
      }
    });

    html += `
          </tbody>
        </table>
      </div>
    `;

    return html;
  };

  const exportPDF = async () => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          {
            title: 'Cho phép lưu file PDF',
            message: 'Ứng dụng cần quyền lưu file vào bộ nhớ',
            buttonPositive: 'Đồng ý',
          }
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert('Không có quyền', 'Bạn cần cấp quyền lưu file để tiếp tục');
          return;
        }
      }

      const html = buildHtml();

      const result = await RNHTMLtoPDF.convert({
        html,
        fileName: `bao-cao-ban-hang-${Date.now()}`,
        base64: true,
      });

      await Share.open({
        url: `file://${result.filePath}`,
        title: 'Chia sẻ PDF',
      });
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể tạo PDF: ' + (err as any)?.message);
    }
  };

  return (
    <Block className="items-center mt-4">
      <TouchableOpacity
        onPress={exportPDF}
        className="flex-row items-center bg-primary-500 px-4 py-3 rounded-lg"
        activeOpacity={0.8}
      >
        <Feather name="download" size={18} color="#000000" style={{ marginRight: 8 }} />
        <Text className="font-semibold text-sm text-black">Xuất PDF</Text>
      </TouchableOpacity>
    </Block>
  );
};  
export default ExportSalesPDFButton;
