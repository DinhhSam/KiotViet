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
  selectedInterest: string; // Loại báo cáo hiện tại (Bán hàng, Thu chi, ...)
}

const ExportPDFButton = ({ reportInfo, tableData, selectedInterest }: ExportPDFButtonProps) => {
  const getToday = () => {
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, '0');
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const yyyy = today.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  };

  // Kiểm tra và gán giá trị mặc định cho ngày và chi nhánh
  const createdAt = reportInfo.createdAt || getToday();
  const saleDate = reportInfo.saleDate || getToday();
  const paymentDate = reportInfo.paymentDate || getToday();
  const branch = reportInfo.branch || 'Unknown Branch';  // Cung cấp giá trị mặc định cho chi nhánh nếu không có

  // Tạo phần header cho từng loại báo cáo
  const buildTableHeader = () => {
    switch (selectedInterest) {
      case 'Bán hàng':
        return `
             <tr>
      <th style="padding: 8px; text-align: center; border: 1px solid #ddd; font-size: 9px;">Transaction ID</th>
      <th style="padding: 8px; text-align: center; border: 1px solid #ddd; font-size: 9px;">Thời gian</th>
      <th style="padding: 8px; text-align: center; border: 1px solid #ddd; font-size: 9px;">SL</th>
      <th style="padding: 8px; text-align: center; border: 1px solid #ddd; font-size: 9px;">Doanh thu</th>
      <th style="padding: 8px; text-align: center; border: 1px solid #ddd; font-size: 9px;">Thanh toán</th>
      <th style="padding: 8px; text-align: center; border: 1px solid #ddd; font-size: 9px;">Số tiền trả lại</th>
      <th style="padding: 8px; text-align: center; border: 1px solid #ddd; font-size: 9px;">VAT</th>
      <th style="padding: 8px; text-align: center; border: 1px solid #ddd; font-size: 9px;">Thực thu</th>
    </tr>
        `;
      case 'Thu chi':
        return `
          <tr>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Receipt ID</th>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Source</th>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Type</th>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Created At</th>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Amount</th>
          </tr>
        `;
      case 'Hàng hóa':
        return `
          <tr>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Product ID</th>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Product Name</th>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Sale Quantity</th>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Revenue</th>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Return Quantity</th>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Return Value</th>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Net Revenue</th>
          </tr>
        `;
      case 'Tổng hợp':
        return `
          <tr>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Transaction ID</th>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">SL</th>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Số sản phẩm</th>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Doanh thu</th>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Thanh toán</th>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Thực thu</th>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Loại thanh toán</th>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Thẻ</th>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Tiền mặt</th>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Chuyển khoản</th>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Điểm</th>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Voucher</th>
            <th style="padding: 10px; text-align: center; border: 1px solid #ddd;">Ví điện tử</th>
          </tr>
        `;
      default:
        return '';
    }
  };

  // Xây dựng nội dung bảng dữ liệu
  const buildTableHtml = (data: any[]) => {
    let rows = '';
    data.forEach((item) => {
      rows += `
        <tr>
        <td style="padding: 10px; text-align: center; border: 2px solid #ddd;">${item.transactionId || '-'}</td>
        <td style="padding: 10px; text-align: center; border: 2px solid #ddd;">${new Date(item.createdAt).toLocaleString() || '-'}</td>
        <td style="padding: 10px; text-align: center; border: 2px solid #ddd;">${item.quantity || '-'}</td>
        <td style="padding: 10px; text-align: center; border: 2px solid #ddd;">${formatCurrency(item.revenue)}</td>
        <td style="padding: 10px; text-align: center; border: 2px solid #ddd;">${formatCurrency(item.customerPayment)}</td>
        <td style="padding: 10px; text-align: center; border: 2px solid #ddd;">${formatCurrency(item.returnAmount)}</td>
        <td style="padding: 10px; text-align: center; border: 2px solid #ddd;">${formatCurrency(item.vat)}</td>
        <td style="padding: 10px; text-align: center; border: 2px solid #ddd;">${formatCurrency(item.netRevenue || item.net)}</td>
      </tr>
      `;
    });

    return `<table style="width: 100%; border-collapse: collapse; table-layout: fixed; border: 1px solid #ddd;">${rows}</table>`;
  };

  // Định dạng số thành tiền tệ
  const formatCurrency = (val: number | undefined) => {
    if (typeof val !== 'number') return '-';
    return val.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });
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
        <h2 style="text-align: center;">Báo cáo Cuối Ngày - ${selectedInterest}</h2>
        <p>Ngày lập: ${createdAt}</p>
        <p>Ngày bán: ${saleDate}</p>
        <p>Ngày thanh toán: ${paymentDate}</p>
        <p>Chi nhánh: ${branch}</p>
        <br/>
        ${buildTableHeader()}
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
