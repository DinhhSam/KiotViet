import React from 'react';
import { Block, Text, Table } from '@components';
import { TouchableOpacity, Alert } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import ReceiptService from 'firebase/service/receiptService';

const InfoRow = ({ label, value }: { label: string; value: any }) => {
  const formatValue = (val: any) => {
    if (val === null || val === undefined || val === '') return '--';
    if (val instanceof Date) {
      return val.toLocaleString();
    }
    if (typeof val === 'object') {
      if ('current' in val) {
        return JSON.stringify(val);
      }
      if ('name' in val) {
        return val.name || '--';
      }
      return JSON.stringify(val);
    }
    if (typeof val === 'number') return val.toLocaleString();
    return val.toString();
  };

  return (
    <Block className="flex-row justify-between">
      <Text type="bold12" className="text-sm text-gray-600">
        {label}:
      </Text>
      <Text type="bold12" className="text-sm text-gray-800">
        {formatValue(value)}
      </Text>
    </Block>
  );
};

const ProductDetail = ({ row }: any) => {
  // 📝 **Các thao tác trên hóa đơn**
  const handleUpdate = async () => {
    try {
      await ReceiptService.updateReceipt({
        id: row.id,
        branchId: row.branchId,
        noted: 'Cập nhật ghi chú từ giao diện',
      });
      Alert.alert('Thành công', `Cập nhật đơn hàng ${row.id} thành công`);
    } catch (error) {
      Alert.alert('Lỗi', `Cập nhật đơn hàng ${row.id} thất bại: ${(error as Error).message}`);
    }
  };

  const handleReturn = async () => {
    try {
      await ReceiptService.returnReceipt({
        id: row.id,
        branchId: row.branchId,
      });
      Alert.alert('Thành công', `Trả hàng cho đơn hàng ${row.id} thành công`);
    } catch (error) {
      Alert.alert('Lỗi', `Trả hàng cho đơn hàng ${row.id} thất bại: ${(error as Error).message}`);
    }
  };

  const handleCancel = async () => {
    try {
      await ReceiptService.updateReceipt({
        id: row.id,
        branchId: row.branchId,
        status: 'CANCELLED',
      });
      Alert.alert('Thành công', `Hủy bỏ đơn hàng ${row.id} thành công`);
    } catch (error) {
      Alert.alert('Lỗi', `Hủy bỏ đơn hàng ${row.id} thất bại: ${(error as Error).message}`);
    }
  };

  // ✅ **Xử lý format ngày**
  const formatDate = (date: any) => {
    if (!date || Object.keys(date).length === 0) return '--';
    if (date.seconds) {
      // Nếu là Firestore timestamp
      return new Date(date.seconds * 1000).toLocaleString();
    }
    return typeof date.toDate === 'function'
      ? date.toDate().toLocaleString()
      : new Date(date).toLocaleString();
  };

  // 📌 **Định nghĩa các cột cho bảng sản phẩm**
  const productColumns = [
    { key: 'productId', title: 'Mã hàng' },
    { key: 'productName', title: 'Tên hàng' },
    { key: 'quantity', title: 'Số lượng' },
    {
      key: 'totalPrice',
      title: 'Tổng tiền',
      render: (value: number) => value.toLocaleString(),
    },
    {
      key: 'discount',
      title: 'Giảm giá',
      render: (value: { type: string; value: number } | undefined) =>
        value ? `${value.value}${value.type === 'percent' ? '%' : ' VND'}` : '---',
    },
    { key: 'notes', title: 'Ghi chú' },
  ];

  // ✅ **Tính tổng số lượng**
  const totalQuantity =
    row?.items?.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0) || 0;

  return (
    <Block className="bg-gray-50">
      <Text type="bold12" className="mb-2 text-lg font-bold text-gray-800">
        Chi tiết đơn hàng
      </Text>

      {/* Thông tin đơn hàng */}
      <Block className="mb-4">
        <InfoRow label="Mã hóa đơn" value={row?.id} />
        <InfoRow label="Thời gian" value={formatDate(row.createdAt)} />
        <InfoRow label="Khách hàng (ID)" value={row.customerId || 'Không xác định'} />
        <InfoRow
          label="Phương thức thanh toán"
          value={row.paymentInfo?.paymentMethod || 'Không xác định'}
        />
        <InfoRow label="Trạng thái" value={row.status || 'Không xác định'} />
        <InfoRow label="Chi nhánh" value={row.branchId || 'Không xác định'} />
        <InfoRow label="Nhân viên (ID)" value={row.staffId || 'Không xác định'} />
        <InfoRow label="Kênh bán (ID)" value={row.chanelId || 'Không xác định'} />
        <InfoRow label="Ghi chú" value={row.noted || 'Không có ghi chú'} />
        <InfoRow label="Thời gian trả hàng" value={formatDate(row.returnedAt)} />
      </Block>

      {/* Bảng sản phẩm */}
      <Block className="mb-4 w-full">
        <Table
          columns={productColumns}
          data={row?.items || []}
          containerClassName="px-2 w-full"
          headerRowClassName="bg-blue-100 border-b border-gray-300 py-2"
          headerCellClassName="text-xs font-bold text-gray-700 px-2 flex-1"
          rowClassName="border-b border-gray-200 py-2"
          cellClassName="text-xs text-gray-800 px-2 flex-1"
          itemsPerPage={10}
        />
      </Block>

      {/* Thông tin tài chính */}
      <Block className="mb-4">
        <InfoRow label="Tổng số lượng" value={totalQuantity} />
        <InfoRow label="Tổng tiền hàng" value={`${row.paymentInfo?.total?.toLocaleString()} VND`} />
        <InfoRow
          label="Giảm giá hóa đơn"
          value={`${
            row.paymentInfo?.discount?.value
          } ${row.paymentInfo?.discount?.type === 'percent' ? '%' : ' VND'}`}
        />
      </Block>
    </Block>
  );
};

export default ProductDetail;
