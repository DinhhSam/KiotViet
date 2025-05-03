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

interface OrderItem {
  code: string;
  name: string;
  quantity: number;
  total: number;
}

interface ExportOrderPDFButtonProps {
  data: OrderItem[];
  reportInfo: {
    createdAt?: string;
    fromDate?: string;
    toDate?: string;
    branch?: string;
  };
}

const ExportOrderPDFButton = ({ data, reportInfo }: ExportOrderPDFButtonProps) => {
  const formatCurrency = (val: number) => val?.toLocaleString('vi-VN') ?? '-';

  const buildHtml = () => {
    const { createdAt, fromDate, toDate, branch } = reportInfo;

    let html = `
      <div style="font-family: Arial, sans-serif; font-size: 12px;">
        <p>Ngày lập: ${createdAt || '-'}</p>
        <h2 style="text-align: center;">Báo cáo đặt hàng theo hàng hóa</h2>
        <p style="text-align: center;">Từ ngày ${fromDate || '-'} đến ngày ${toDate || '-'}</p>
        <p style="text-align: center;">Chi nhánh: ${branch || '-'}</p>

        <table border="1" style="border-collapse: collapse; width: 100%; margin-top: 12px;">
          <thead style="background-color: #C2E6FC;">
            <tr>
              <th style="padding: 4px;">Mã hàng</th>
              <th style="padding: 4px;">Tên hàng</th>
              <th style="padding: 4px;">SL đặt</th>
              <th style="padding: 4px;">Giá trị hàng đặt</th>
            </tr>
          </thead>
          <tbody>
    `;

    if (data.length === 0) {
      html += `
        <tr>
          <td colspan="4" style="padding: 8px; text-align: center; background-color: #F8F6DC; font-style: italic;">
            Báo cáo không có dữ liệu
          </td>
        </tr>
      `;
    } else {
      data.forEach((item) => {
        html += `
          <tr>
            <td style="padding: 4px;">${item.code}</td>
            <td style="padding: 4px;">${item.name}</td>
            <td style="padding: 4px; text-align: right;">${item.quantity}</td>
            <td style="padding: 4px; text-align: right;">${formatCurrency(item.total)}</td>
          </tr>
        `;
      });
    }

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
        fileName: `bao-cao-dat-hang-${Date.now()}`,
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

export default ExportOrderPDFButton;
