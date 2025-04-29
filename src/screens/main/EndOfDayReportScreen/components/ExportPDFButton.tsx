import React from 'react';
import { TouchableOpacity, Platform, PermissionsAndroid, Alert } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { Feather } from '@expo/vector-icons';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import Share from 'react-native-share';

interface ExportPDFButtonProps {
  reportInfo: {
    createdAt?: string;
    saleDate?: string;
    paymentDate?: string;
    branch: string;
  };
  tableData: any[]; // dữ liệu bảng cần export
}

const ExportPDFButton = ({ reportInfo, tableData }: ExportPDFButtonProps) => {
  const getToday = () => {
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, '0');
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const yyyy = today.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  };

  const buildTableHtml = (data: any[]) => {
    let rows = `
      <tr>
        <th>Loại</th>
        <th>Thời gian</th>
        <th>SL</th>
        <th>Doanh thu</th>
        <th>VAT</th>
        <th>Thực thu</th>
      </tr>
    `;

    data.forEach((item) => {
      rows += `
        <tr>
          <td>${item.label || item.code}</td>
          <td>${item.time || '-'}</td>
          <td>${item.quantity || '-'}</td>
          <td>${item.revenue || '-'}</td>
          <td>${item.vat || '-'}</td>
          <td>${item.netRevenue || item.net || '-'}</td>
        </tr>
      `;
    });

    return `<table border="1" style="border-collapse: collapse; width: 100%;">${rows}</table>`;
  };

  const handleExport = async () => {
    try {
      // Kiểm tra quyền trên Android
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          {
            title: 'Cho phép lưu file',
            message: 'App cần quyền lưu file PDF vào bộ nhớ',
            buttonPositive: 'Đồng ý',
          },
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          console.log('Quyền bị từ chối');
          return;
        }
      }

      const htmlContent = `
        <h2 style="text-align: center;">Báo cáo cuối ngày</h2>
        <p>Ngày lập: ${reportInfo.createdAt || getToday()}</p>
        <p>Ngày bán: ${reportInfo.saleDate || getToday()}</p>
        <p>Ngày thanh toán: ${reportInfo.paymentDate || getToday()}</p>
        <p>Chi nhánh: ${reportInfo.branch}</p>
        <br/>
        ${buildTableHtml(tableData)}
      `;

      const options = {
        html: htmlContent,
        fileName: `bao_cao_cuoi_ngay_${Date.now()}`,
        directory: 'Documents',
      };

      // Chuyển HTML thành PDF
      const file = await RNHTMLtoPDF.convert(options);
      console.log('PDF path:', file.filePath);

      Alert.alert(
        'Thông báo',
        `Xuất PDF thành công!\nLưu tại: ${file.filePath}`,
        [
          { text: 'OK' }
        ]
      );

      // Chia sẻ file PDF
      if (Platform.OS === 'android' || Platform.OS === 'ios') {
        await Share.open({
          url: `file://${file.filePath}`,
          type: 'application/pdf',
          title: 'Chia sẻ file PDF'
        });
      }
    } catch (error: any) {
      console.error(error);
      Alert.alert('Lỗi', `Không thể xuất PDF: ${error.message}`);
    }
  };

  return (
    <Block className="items-center mt-4">
      <TouchableOpacity
        onPress={handleExport}
        className="flex-row items-center bg-primary-500 px-4 py-3 rounded-lg"
        activeOpacity={0.8}
      >
        <Feather name="download" size={18} color="#000000" className="mr-2" />
        <Text className="font-semibold text-sm text-black">Xuất PDF</Text>
      </TouchableOpacity>
    </Block>
  );
};

export default ExportPDFButton;
