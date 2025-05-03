import React from 'react';
import { Block, Text, Table } from '@components';
import { TouchableOpacity, Alert } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import FontAwesome from '@expo/vector-icons/FontAwesome';

const ProductDetail = ({ row }: any) => {
  // Hàm xử lý các thao tác
  const handleUpdate = () => {
    Alert.alert('Cập nhật', `Cập nhật đơn hàng ${row.id}`);
  };

  const handleSave = () => {
    Alert.alert('Lưu', `Lưu đơn hàng ${row.id}`);
  };

  const handleReturn = () => {
    Alert.alert('Trả hàng', `Trả hàng cho đơn hàng ${row.id}`);
  };

  const handlePrint = () => {
    Alert.alert('In', `In đơn hàng ${row.id}`);
  };

  const handleCopy = () => {
    Alert.alert('Sao chép', `Sao chép đơn hàng ${row.id}`);
  };

  const handleCancel = () => {
    Alert.alert('Hủy bỏ', `Hủy bỏ đơn hàng ${row.id}`);
  };

  // Định nghĩa các cột cho bảng sản phẩm
  const productColumns = [
    {
      key: 'id',
      title: 'Mã hàng',
    },
    {
      key: 'name',
      title: 'Tên hàng',
    },
  ];

  return (
    <Block className="bg-gray-50 p-4">
      <Text type="bold12" className="mb-2 text-lg font-bold text-gray-800">
        Chi tiết đơn hàng
      </Text>

      {/* Thông tin đơn hàng */}
      <Block className="mb-4">
        {row?.id && (
          <>
            <Block className="flex-row justify-between">
              <Text type="bold12" className="text-sm text-gray-600">
                Mã hóa đơn:
              </Text>
              <Text type="bold12" className="text-sm text-gray-800">
                {row.id}
              </Text>
            </Block>
            <Block className="mt-2 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.time && (
          <>
            <Block className="flex-row justify-between">
              <Text type="bold12" className="text-sm text-gray-600">
                Thời gian:
              </Text>
              <Text type="bold12" className="text-sm text-gray-800">
                {row.time}
              </Text>
            </Block>
            <Block className="mt-2 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.customer && (
          <>
            <Block className="flex-row justify-between">
              <Text type="bold12" className="text-sm text-gray-600">
                Khách hàng:
              </Text>
              <Text type="bold12" className="text-sm text-gray-800">
                {row.customer}
              </Text>
            </Block>
            <Block className="mt-2 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.paymentMethod && (
          <>
            <Block className="flex-row justify-between">
              <Text type="bold12" className="text-sm text-gray-600">
                Bằng giá:
              </Text>
              <Text type="bold12" className="text-sm text-gray-800">
                {row.paymentMethod}
              </Text>
            </Block>
            <Block className="mt-2 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.orderCode !== undefined && (
          <>
            <Block className="flex-row justify-between">
              <Text type="bold12" className="text-sm text-gray-600">
                Mã đặt hàng:
              </Text>
              <Text type="bold12" className="text-sm text-gray-800">
                {row.orderCode || '---'}
              </Text>
            </Block>
            <Block className="mt-2 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.status && (
          <>
            <Block className="flex-row justify-between">
              <Text type="bold12" className="text-sm text-gray-600">
                Trạng thái:
              </Text>
              <Text type="bold12" className="text-sm text-gray-800">
                {row.status}
              </Text>
            </Block>
            <Block className="mt-2 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.branch && (
          <>
            <Block className="flex-row justify-between">
              <Text type="bold12" className="text-sm text-gray-600">
                Chi nhánh:
              </Text>
              <Text type="bold12" className="text-sm text-gray-800">
                {row.branch}
              </Text>
            </Block>
            <Block className="mt-2 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.seller && (
          <>
            <Block className="flex-row justify-between">
              <Text type="bold12" className="text-sm text-gray-600">
                Người bán:
              </Text>
              <Text type="bold12" className="text-sm text-gray-800">
                {row.seller}
              </Text>
            </Block>
            <Block className="mt-2 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.creator && (
          <>
            <Block className="flex-row justify-between">
              <Text type="bold12" className="text-sm text-gray-600">
                Người tạo:
              </Text>
              <Text type="bold12" className="text-sm text-gray-800">
                {row.creator}
              </Text>
            </Block>
            <Block className="mt-2 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.channel && (
          <>
            <Block className="flex-row justify-between">
              <Text type="bold12" className="text-sm text-gray-600">
                Kênh bán:
              </Text>
              <Text type="bold12" className="text-sm text-gray-800">
                {row.channel}
              </Text>
            </Block>
            <Block className="mt-2 h-[1px] w-full bg-gray-300" />
          </>
        )}
      </Block>

      {/* Bảng sản phẩm */}
      <Block className="mb-4">
        <Table
          columns={productColumns}
          data={row?.products || []}
          containerClassName="px-2"
          headerRowClassName="bg-blue-100 border-b border-gray-300 py-2"
          headerCellClassName="text-xs font-bold text-gray-700 px-2"
          rowClassName="border-b border-gray-200 py-2"
          cellClassName="text-xs text-gray-800 px-2"
          itemsPerPage={10} // Đặt số lượng lớn hơn số sản phẩm để không hiển thị phân trang
        />
      </Block>

      {/* Thông tin tài chính */}
      <Block className="mb-4">
        {row?.totalQuantity !== undefined && (
          <>
            <Block className="flex-row justify-between">
              <Text type="bold12" className="text-sm text-gray-600">
                Tổng số lượng:
              </Text>
              <Text type="bold12" className="text-sm text-gray-800">
                {row.totalQuantity}
              </Text>
            </Block>
            <Block className="mt-2 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.totalAmount !== undefined && (
          <>
            <Block className="flex-row justify-between">
              <Text type="bold12" className="text-sm text-gray-600">
                Tổng tiền hàng:
              </Text>
              <Text type="bold12" className="text-sm text-gray-800">
                {row.totalAmount.toLocaleString()}
              </Text>
            </Block>
            <Block className="mt-2 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.discount !== undefined && (
          <>
            <Block className="flex-row justify-between">
              <Text type="bold12" className="text-sm text-gray-600">
                Giảm giá hóa đơn:
              </Text>
              <Text type="bold12" className="text-sm text-gray-800">
                {row.discount.toLocaleString()}
              </Text>
            </Block>
            <Block className="mt-2 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.amountDue !== undefined && (
          <>
            <Block className="flex-row justify-between">
              <Text type="bold12" className="text-sm text-gray-600">
                Khách cần trả:
              </Text>
              <Text type="bold12" className="text-sm text-gray-800">
                {row.amountDue.toLocaleString()}
              </Text>
            </Block>
            <Block className="mt-2 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.amountPaid !== undefined && (
          <>
            <Block className="flex-row justify-between">
              <Text type="bold12" className="text-sm text-gray-600">
                Khách đã trả:
              </Text>
              <Text type="bold12" className="text-sm text-gray-800">
                {row.amountPaid.toLocaleString()}
              </Text>
            </Block>
            <Block className="mt-2 h-[1px] w-full bg-gray-300" />
          </>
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
