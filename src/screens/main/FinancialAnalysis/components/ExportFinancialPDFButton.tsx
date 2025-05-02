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

interface ExportFinancialPDFButtonProps {
  reportInfo: {
    createdAt?: string;
    fromDate?: string;
    toDate?: string;
    branch?: string;
  };
  reportData: {
    title: string;
    rows: {
      label: string;
      value: string;
    }[];
  };
}

const ExportFinancialPDFButton = ({
  reportInfo,
  reportData,
}: ExportFinancialPDFButtonProps) => {
  const buildHtml = () => {
    const { createdAt, fromDate, toDate, branch } = reportInfo;

    let html = `
      <div style="font-family: Arial, sans-serif; font-size: 13px; padding: 8px;">
        <h2 style="text-align: center;">BÁO CÁO TÀI CHÍNH</h2>
        <p>Ngày lập: ${createdAt || '-'}</p>
        <p>Từ ngày: ${fromDate || '-'}</p>
        <p>Đến ngày: ${toDate || '-'}</p>
        <p>Chi nhánh: ${branch || '-'}</p>
        <h3 style="margin-top: 16px;">${reportData.title}</h3>
        <table border="1" style="border-collapse: collapse; width: 100%; margin-top: 12px;">
          <thead style="background-color: #D4EDFA;">
            <tr>
              <th style="padding: 4px;">Nội dung</th>
              <th style="padding: 4px;">Giá trị</th>
            </tr>
          </thead>
          <tbody>
    `;

    reportData.rows.forEach(row => {
      html += `
        <tr>
          <td style="padding: 4px;">${row.label}</td>
          <td style="padding: 4px; text-align: right;">${row.value}</td>
        </tr>
      `;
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
        fileName: `bao-cao-tai-chinh-${Date.now()}`,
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

export default ExportFinancialPDFButton;
