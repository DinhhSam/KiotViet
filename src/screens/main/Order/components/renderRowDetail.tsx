import React from 'react';
import { Block, Text, Table } from '@components';
import { TouchableOpacity, Alert } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import ReceiptService from 'firebase/service/receiptService';

const InfoRow = ({ label, value }: { label: string; value: any }) => {
  const formatDate = (date: any) => {
    if (!date || Object.keys(date).length === 0) return '--';
    if (date.seconds) {
      return new Date(date.seconds * 1000).toLocaleString();
    }
    return typeof date.toDate === 'function'
      ? date.toDate().toLocaleString()
      : new Date(date).toLocaleString();
  };

  const formatValue = (val: any) => {
    if (val === null || val === undefined || val === '') return '--';
    if (val instanceof Date || typeof val.toDate === 'function') return formatDate(val);
    if (typeof val === 'object') {
      if ('type' in val && 'value' in val) {
        return `${val.value}${val.type === 'percent' ? '%' : ' VND'}`;
      }
      return JSON.stringify(val);
    }
    if (typeof val === 'number') return val.toLocaleString();
    return val.toString();
  };

  return (
    <Block className="mb-2 flex-row justify-between">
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
        receiptId: row.id,
        branchId: row.branchId,
        items: row.items,
        customerId: row.customerId,
        paymentInfo: row.paymentInfo,
        updatedBy: row.staffId || 'unknown',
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

  const productColumns = [
    { key: 'productId', title: 'Mã hàng' },
    { key: 'productName', title: 'Tên hàng' },
    { key: 'quantity', title: 'Số lượng' },
    {
      key: 'totalPrice',
      title: 'Tổng tiền',
      render: (value: number) => value?.toLocaleString() || '--',
    },
    {
      key: 'discount',
      title: 'Giảm giá',
      render: (value: { type: string; value: number } | undefined) =>
        value ? `${value.value}${value.type === 'percent' ? '%' : ' VND'}` : '--',
    },
    { key: 'notes', title: 'Ghi chú' },
  ];

  const totalQuantity =
    row?.items?.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0) || 0;

  return (
    <Block className="bg-gray-50 p-4">
      <Text type="bold12" className="mb-2 text-lg font-bold text-gray-800">
        Chi tiết đơn hàng
      </Text>

      <Block className="mb-4">
        <InfoRow label="Mã hóa đơn" value={row?.id} />
        <InfoRow label="Thời gian" value={row?.createdAt} />
        <InfoRow label="Khách hàng (ID)" value={row?.customerId} />
        <InfoRow label="Phương thức thanh toán" value={row?.paymentInfo?.paymentMethod} />
        <InfoRow label="Trạng thái" value={row?.status} />
        <InfoRow label="Chi nhánh" value={row?.branchId} />
        <InfoRow label="Nhân viên (ID)" value={row?.staffId} />
        <InfoRow label="Kênh bán (ID)" value={row?.chanelId} />
        <InfoRow label="Ghi chú" value={row?.noted} />
        <InfoRow label="Thời gian cập nhật" value={row?.updatedAt} />
        <InfoRow label="Thời gian trả hàng" value={row?.returnedAt} />
        <InfoRow label="Tổng tiền" value={row?.paymentInfo?.total} />
        <InfoRow label="Giảm giá hóa đơn" value={row?.paymentInfo?.discount} />
      </Block>

      <Block className="mb-4 w-full">
        <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
          Danh sách sản phẩm
        </Text>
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

      <Block className="mb-4">
        <InfoRow label="Tổng số lượng" value={totalQuantity} />
      </Block>

      <Block className="flex-row justify-between">
        <TouchableOpacity
          onPress={handleUpdate}
          className="flex-row items-center rounded bg-blue-500 px-4 py-2">
          <AntDesign name="edit" size={20} color="white" style={{ marginRight: 8 }} />
          <Text type="medium14" className="text-sm text-white">
            Cập nhật
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleReturn}
          className="flex-row items-center rounded bg-yellow-500 px-4 py-2">
          <AntDesign name="retweet" size={20} color="white" style={{ marginRight: 8 }} />
          <Text type="medium14" className="text-sm text-white">
            Trả hàng
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleCancel}
          className="flex-row items-center rounded bg-red-500 px-4 py-2">
          <MaterialIcons name="cancel" size={20} color="white" style={{ marginRight: 8 }} />
          <Text type="medium14" className="text-sm text-white">
            Hủy
          </Text>
        </TouchableOpacity>
      </Block>
    </Block>
  );
};

export default ProductDetail;
