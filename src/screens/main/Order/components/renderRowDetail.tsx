import React from 'react';
import { Block, Text, Table } from '@components';
import { TouchableOpacity, Alert } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import ReceiptService from 'firebase/service/receiptService';

const InfoRow = ({ label, value }: { label: string; value: any }) => {
  const formatValue = (val: any) => {
    console.log('Đang định dạng giá trị:', { label, value: val });
    if (val === null || val === undefined) return '--';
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
    if (typeof val === 'string' && val === '') return '--';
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
  // Log để kiểm tra row và row.items
  console.log('Dữ liệu row trong ProductDetail:', JSON.stringify(row, null, 2));

  // Hàm xử lý các thao tác
  const handleUpdate = async () => {
    try {
      await ReceiptService.updateReceipt({
        id: row.id,
        branchId: row.branchId,
        noted: 'Cập nhật ghi chú từ giao diện', // Ví dụ cập nhật ghi chú
      });
      Alert.alert('Thành công', `Cập nhật đơn hàng ${row.id} thành công`);
    } catch (error) {
      Alert.alert('Lỗi', `Cập nhật đơn hàng ${row.id} thất bại: ${(error as Error).message}`);
    }
  };

  const handleSave = () => {
    Alert.alert('Lưu', `Lưu đơn hàng ${row.id}`);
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

  const handlePrint = () => {
    Alert.alert('In', `In đơn hàng ${row.id}`);
  };

  const handleCopy = () => {
    Alert.alert('Sao chép', `Sao chép đơn hàng ${row.id}`);
  };

  const handleCancel = async () => {
    try {
      await ReceiptService.updateReceipt({
        id: row.id,
        branchId: row.branchId,
        status: 'CANCELLED', // Giả định thêm trạng thái CANCELLED
      });
      Alert.alert('Thành công', `Hủy bỏ đơn hàng ${row.id} thành công`);
    } catch (error) {
      Alert.alert('Lỗi', `Hủy bỏ đơn hàng ${row.id} thất bại: ${(error as Error).message}`);
    }
  };

  // Định nghĩa các cột cho bảng sản phẩm
  const productColumns = [
    {
      key: 'productId',
      title: 'Mã hàng',
    },
    {
      key: 'productName',
      title: 'Tên hàng',
    },
    {
      key: 'quantity',
      title: 'Số lượng',
    },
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
    {
      key: 'notes',
      title: 'Ghi chú',
    },
  ];

  // Tính tổng số lượng từ items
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
        {row?.createdAt && <InfoRow label="Thời gian" value={new Date(row.createdAt.toDate())} />}
        {row?.customerId && <InfoRow label="Khách hàng (ID)" value={row.customerId} />}
        {row?.paymentInfo?.paymentMethod && (
          <InfoRow
            label="Phương thức thanh toán"
            value={row.paymentInfo.paymentMethod.toUpperCase()}
          />
        )}
        {row?.status && <InfoRow label="Trạng thái" value={row.status.toUpperCase()} />}
        {row?.branchId && <InfoRow label="Chi nhánh" value={row.branchId} />}
        {row?.staffId && <InfoRow label="Nhân viên (ID)" value={row.staffId} />}
        {row?.chanelId && <InfoRow label="Kênh bán (ID)" value={row.chanelId} />}
        {row?.noted && <InfoRow label="Ghi chú" value={row.noted} />}
        {row?.returnedAt && (
          <InfoRow label="Thời gian trả hàng" value={new Date(row.returnedAt.toDate())} />
        )}
      </Block>

      {/* Bảng sản phẩm cố định với màn hình */}
      <Block className="mb-4 w-full">
        <Table
          columns={productColumns}
          data={row?.items || []}
          containerClassName="px-2 w-full" // Loại bỏ overflow-x-auto, dùng w-full
          headerRowClassName="bg-blue-100 border-b border-gray-300 py-2"
          headerCellClassName="text-xs font-bold text-gray-700 px-2 flex-1" // Sử dụng flex-1 để co giãn
          rowClassName="border-b border-gray-200 py-2"
          cellClassName="text-xs text-gray-800 px-2 flex-1" // Sử dụng flex-1 để co giãn
          itemsPerPage={10}
        />
      </Block>

      {/* Thông tin tài chính */}
      <Block className="mb-4">
        {totalQuantity !== undefined && <InfoRow label="Tổng số lượng" value={totalQuantity} />}
        {row?.paymentInfo?.total !== undefined && (
          <InfoRow label="Tổng tiền hàng" value={`${row.paymentInfo.total.toLocaleString()} VND`} />
        )}
        {row?.paymentInfo?.discount && (
          <InfoRow
            label="Giảm giá hóa đơn"
            value={`${row.paymentInfo.discount.value}${row.paymentInfo.discount.type === 'percent' ? '%' : ' VND'}`}
          />
        )}
      </Block>

      {/* Nút thao tác */}
      <Block className="flex-row flex-wrap justify-between">
        <TouchableOpacity
          onPress={handleUpdate}
          className="my-1 w-[48%] flex-row items-center justify-center rounded-lg bg-green-500 px-4 py-2">
          <AntDesign name="edit" size={16} color="white" />
          <Text type="bold12" className="ml-2 text-white">
            Cập nhật
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleSave}
          className="my-1 w-[48%] flex-row items-center justify-center rounded-lg bg-green-500 px-4 py-2">
          <MaterialIcons name="save" size={16} color="white" />
          <Text type="bold12" className="ml-2 text-white">
            Lưu
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleReturn}
          className="my-1 w-[48%] flex-row items-center justify-center rounded-lg bg-green-500 px-4 py-2">
          <AntDesign name="retweet" size={16} color="white" />
          <Text type="bold12" className="ml-2 text-white">
            Trả hàng
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handlePrint}
          className="my-1 w-[48%] flex-row items-center justify-center rounded-lg bg-gray-500 px-4 py-2">
          <AntDesign name="printer" size={16} color="white" />
          <Text type="bold12" className="ml-2 text-white">
            In
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleCopy}
          className="my-1 w-[48%] flex-row items-center justify-center rounded-lg bg-green-500 px-4 py-2">
          <FontAwesome name="copy" size={16} color="white" />
          <Text type="bold12" className="ml-2 text-white">
            Sao chép
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleCancel}
          className="my-1 w-[48%] flex-row items-center justify-center rounded-lg bg-red-500 px-4 py-2">
          <AntDesign name="close" size={16} color="white" />
          <Text type="bold12" className="ml-2 text-white">
            Hủy bỏ
          </Text>
        </TouchableOpacity>
      </Block>
    </Block>
  );
};

export default ProductDetail;
