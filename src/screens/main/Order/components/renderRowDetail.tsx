import React from 'react';
import { Block, Text } from '@components';
import { TouchableOpacity, Alert, ScrollView } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import ReceiptService from 'firebase/service/receiptService';
import { DiscountType } from 'firebase/types/receipt'; // Import DiscountType để sử dụng

const InfoRow = ({ label, value }: { label: string; value: any }) => {
  const formatDate = (date: any) => {
    if (!date) return '--';
    try {
      if (date.seconds) {
        return new Date(date.seconds * 1000).toLocaleString('vi-VN', {
          dateStyle: 'short',
          timeStyle: 'short',
        });
      }
      if (typeof date.toDate === 'function') {
        return date.toDate().toLocaleString('vi-VN', {
          dateStyle: 'short',
          timeStyle: 'short',
        });
      }
      return new Date(date).toLocaleString('vi-VN', {
        dateStyle: 'short',
        timeStyle: 'short',
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return '--';
    }
  };

  const formatValue = (val: any) => {
    if (val === null || val === undefined || val === '') return '--';
    if (val instanceof Date || typeof val.toDate === 'function') return formatDate(val);
    if (typeof val === 'object') {
      if ('type' in val && 'value' in val) {
        return `${val.value}${val.type === DiscountType.PERCENTANCE ? '%' : ' VND'}`; // Sử dụng PERCENTANCE thay vì percent
      }
      return JSON.stringify(val);
    }
    if (typeof val === 'number') return val.toLocaleString();
    return val.toString();
  };

  return (
    <Block className="mb-2 flex-row items-center">
      <Text type="bold12" className="mr-2 w-1/3 text-sm text-gray-600">
        {label}:
      </Text>
      <Text type="bold12" className="w-2/3 flex-1 flex-wrap text-sm text-gray-800">
        {formatValue(value)}
      </Text>
    </Block>
  );
};

const ProductDetail = ({ row }: any) => {
  const handleUpdate = async () => {
    Alert.alert('Tính năng đang phát triển');
    // try {
    //   await ReceiptService.updateReceipt({
    //     id: row.id,
    //     branchId: row.branchId,
    //     noted: 'Cập nhật ghi chú từ giao diện',
    //   });
    //   Alert.alert('Thành công', `Cập nhật đơn hàng ${row.id} thành công`);
    // } catch (error) {
    //   Alert.alert('Lỗi', `Cập nhật đơn hàng ${row.id} thất bại: ${(error as Error).message}`);
    // }
  };

  const handleReturn = async () => {
    try {
      await ReceiptService.returnReceipt({
        receiptId: row.id,
        branchId: row.branchId,
        items: row.items,
        customerId: row.customer,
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

  const formatCurrency = (num: number) =>
    num.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });

  const formatPaymentMethod = (method: string) => {
    switch (method?.toLowerCase()) {
      case 'cash':
      case 'tiền mặt':
        return 'Tiền mặt';
      case 'card':
      case 'thẻ':
        return 'Thẻ';
      case 'transfer':
      case 'chuyển khoản':
        return 'Chuyển khoản';
      case 'e-wallet':
      case 'ví điện tử':
        return 'Ví điện tử';
      case 'points':
      case 'điểm':
        return 'Điểm';
      case 'voucher':
      case 'phiếu giảm giá':
        return 'Phiếu giảm giá';
      default:
        return method || '--';
    }
  };

  const totalQuantity =
    row?.items?.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0) || 0;

  return (
    <Block className="bg-gray-50">
      <Text type="bold12" className="mb-2 text-lg font-bold text-gray-800">
        Chi tiết đơn hàng
      </Text>

      <Block className="mb-4">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={true}
          className="w-full"
          contentContainerStyle={{ flexGrow: 1 }}>
          <Block className="flex-1">
            <InfoRow label="Mã hóa đơn" value={row?.id} />
            <InfoRow label="Thời gian tạo" value={row?.createdAt} />
            <InfoRow label="Khách hàng (ID)" value={row?.customer} />
            <InfoRow
              label="Phương thức thanh toán"
              value={formatPaymentMethod(
                row?.paymentInfo?.paymentMethod || row?.paymentInfo?.method
              )}
            />
            <InfoRow label="Trạng thái" value={row?.status} />
            <InfoRow label="Chi nhánh" value={row?.branchId} />
            <InfoRow label="Người tạo" value={row?.createdBy} />
            <InfoRow label="Người bán (ID)" value={row?.staffId} />
            <InfoRow label="Kênh bán (ID)" value={row?.chanelId} />
            <InfoRow label="Kênh bán" value={row?.chanelSaleName || row?.chanelName} />
            <InfoRow label="Ghi chú" value={row?.noted} />
            <InfoRow label="Thời gian cập nhật" value={row?.updatedAt} />
            <InfoRow label="Người cập nhật" value={row?.updatedBy} />
            <InfoRow label="Thời gian trả hàng" value={row?.returnedAt} />
            <InfoRow label="Tổng tiền" value={row?.paymentInfo?.total} />
            <InfoRow label="Giảm giá hóa đơn" value={row?.paymentInfo?.discount} />
          </Block>
        </ScrollView>
      </Block>

      <Block className="mb-4">
        <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
          Danh sách sản phẩm
        </Text>
        <ScrollView
          horizontal={false}
          showsHorizontalScrollIndicator={false}
          className="w-full"
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            alignItems: 'flex-start',
          }}>
          <Block className="min-w-full rounded-lg border border-gray-200">
            {/* Header */}
            <Block className="flex-row items-center border-b border-gray-300 bg-blue-100 py-3">
              {['Mã hàng', 'Tên hàng', 'Số lượng', 'Giảm giá', 'Ghi chú', 'Thành tiền'].map(
                (title, idx) => (
                  <Text
                    key={idx}
                    className="w-[200px] text-center font-bold text-gray-800"
                    type="regular12">
                    {title}
                  </Text>
                )
              )}
            </Block>

            {/* Body */}
            {row?.items && row.items.length > 0 ? (
              row.items.map((item: any, index: number) => (
                <Block
                  key={index}
                  className={`flex-row items-center border-b border-gray-200 py-3 ${
                    index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                  }`}>
                  <Text className="w-[250px] text-center text-sm text-gray-700" type="regular12">
                    {item.productId || 'N/A'}
                  </Text>
                  <Text
                    className="w-[150px] text-center text-sm font-medium text-gray-800"
                    type="regular12">
                    {item.productName || 'N/A'}
                  </Text>
                  <Text className="w-[200px] text-center text-sm text-gray-600" type="regular12">
                    {item.quantity || 0}
                  </Text>
                  <Text className="w-[200px] text-center text-sm text-gray-600" type="regular12">
                    {item.discount
                      ? `${item.discount.value}${item.discount.type === DiscountType.PERCENTANCE ? '%' : ' VND'}`
                      : '--'}
                  </Text>
                  <Text className="w-[200px] text-center text-sm text-gray-600" type="regular12">
                    {item.notes || '--'}
                  </Text>
                  <Text
                    className="w-[200px] text-center text-sm font-semibold text-gray-800"
                    type="regular12">
                    {formatCurrency(item.totalPrice || 0)}
                  </Text>
                </Block>
              ))
            ) : (
              <Block className="px-4 py-2">
                <Text className="text-center text-sm text-gray-600">
                  Không có sản phẩm trong đơn hàng này.
                </Text>
              </Block>
            )}
          </Block>
        </ScrollView>
      </Block>

      <Block className="mb-4">
        <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
          Tổng kết
        </Text>
        <InfoRow label="Tổng số lượng" value={totalQuantity} />
        <InfoRow label="Tổng mặt hàng" value={row?.items?.length || 0} />
        <InfoRow label="Tổng tiền" value={row?.paymentInfo?.total} />
      </Block>

      <Block className="flex-row justify-around">
        <TouchableOpacity
          onPress={handleUpdate}
          className="h-12 w-1/3 flex-row items-center justify-center rounded bg-blue-500">
          <AntDesign name="edit" size={20} color="white" style={{ marginRight: 8 }} />
          <Text type="medium14" className="text-sm text-white">
            Cập nhật
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleReturn}
          className="h-12 w-1/3 flex-row items-center justify-center rounded bg-yellow-500">
          <AntDesign name="retweet" size={20} color="white" style={{ marginRight: 8 }} />
          <Text type="medium14" className="text-sm text-white">
            Trả hàng
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleCancel}
          className="h-12 w-1/3 flex-row items-center justify-center rounded bg-red-500">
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
