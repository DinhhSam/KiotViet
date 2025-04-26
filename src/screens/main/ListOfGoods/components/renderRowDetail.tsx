import React from 'react';
import { TouchableOpacity } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { Alert } from 'react-native';
import { Block, Text } from '@components';
import { Product } from 'firebase/types';
import { Timestamp } from 'firebase/firestore';

const ProductDetail = ({ row }: { row: Product }) => {
  console.log('Dữ liệu row trong ProductDetail:', row);
  console.log('row.inventory:', row.inventory);
  console.log('row.notes:', row.notes);
  console.log('row.category:', row.category);
  console.log('row.brand:', row.brand);

  const handleUpdate = () => {
    Alert.alert('Cập nhật', `Cập nhật sản phẩm ${row.id}`);
  };

  const handleSave = () => {
    Alert.alert('Lưu', `Lưu sản phẩm ${row.id}`);
  };

  const handleReturn = () => {
    Alert.alert('Trả hàng', `Trả hàng sản phẩm ${row.id}`);
  };

  const handlePrint = () => {
    Alert.alert('In', `In sản phẩm ${row.id}`);
  };

  const handleCopy = () => {
    Alert.alert('Sao chép', `Sao chép sản phẩm ${row.id}`);
  };

  const handleCancel = () => {
    Alert.alert('Hủy bỏ', `Hủy bỏ sản phẩm ${row.id}`);
  };

  const totalQuantity = row.itemDetails?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
  const totalPrice = (typeof row.sellingPrice === 'number' ? row.sellingPrice : 0) * totalQuantity;
  const discount = 0;
  const amountDue = totalPrice - discount;
  const amountPaid = amountDue;

  const formatDate = (date: Timestamp | Date) =>
    date instanceof Timestamp ? date.toDate().toLocaleString() : date.toLocaleString();

  return (
    <Block className="p-4">
      <Text type="bold12" className="mb-2 text-lg font-bold text-gray-800">
        Chi tiết sản phẩm
      </Text>

      <Block className="mb-4">
        <Block className="flex-row justify-between">
          <Text type="bold12" className="text-sm text-gray-600">
            Mã sản phẩm:
          </Text>
          <Text type="bold12" className="text-sm text-gray-800">
            {row.id}
          </Text>
        </Block>
        <Block className="mt-2 h-[1px] w-full bg-gray-300" />

        <Block className="mt-2 flex-row justify-between">
          <Text type="bold12" className="text-sm text-gray-600">
            Tên sản phẩm:
          </Text>
          <Text type="bold12" className="text-sm text-gray-800">
            {row.name}
          </Text>
        </Block>
        <Block className="mt-2 h-[1px] w-full bg-gray-300" />

        <Block className="mt-2 flex-row justify-between">
          <Text type="bold12" className="text-sm text-gray-600">
            Thương hiệu:
          </Text>
          <Text type="bold12" className="text-sm text-gray-800">
            {row.brand?.name ?? 'N/A'} {/* Truy cập trường name của brand */}
          </Text>
        </Block>
        <Block className="mt-2 h-[1px] w-full bg-gray-300" />

        <Block className="mt-2 flex-row justify-between">
          <Text type="bold12" className="text-sm text-gray-600">
            Danh mục:
          </Text>
          <Text type="bold12" className="text-sm text-gray-800">
            {row.category?.name ?? 'N/A'} {/* Truy cập trường name của category */}
          </Text>
        </Block>
        <Block className="mt-2 h-[1px] w-full bg-gray-300" />

        <Block className="mt-2 flex-row justify-between">
          <Text type="bold12" className="text-sm text-gray-600">
            Loại sản phẩm:
          </Text>
          <Text type="bold12" className="text-sm text-gray-800">
            {row.type}
          </Text>
        </Block>
        <Block className="mt-2 h-[1px] w-full bg-gray-300" />

        <Block className="mt-2 flex-row justify-between">
          <Text type="bold12" className="text-sm text-gray-600">
            Giá vốn:
          </Text>
          <Text type="bold12" className="text-sm text-gray-800">
            {typeof row.costPrice === 'number' && !isNaN(row.costPrice)
              ? row.costPrice.toLocaleString()
              : 'N/A'}
          </Text>
        </Block>
        <Block className="mt-2 h-[1px] w-full bg-gray-300" />

        <Block className="mt-2 flex-row justify-between">
          <Text type="bold12" className="text-sm text-gray-600">
            Giá bán:
          </Text>
          <Text type="bold12" className="text-sm text-gray-800">
            {typeof row.sellingPrice === 'number' && !isNaN(row.sellingPrice)
              ? row.sellingPrice.toLocaleString()
              : 'N/A'}
          </Text>
        </Block>
        <Block className="mt-2 h-[1px] w-full bg-gray-300" />

        <Block className="mt-2 flex-row justify-between">
          <Text type="bold12" className="text-sm text-gray-600">
            Hoa hồng:
          </Text>
          <Text type="bold12" className="text-sm text-gray-800">
            {row.commission ? `${row.commission.value} (${row.commission.type})` : 'N/A'}
          </Text>
        </Block>
        <Block className="mt-2 h-[1px] w-full bg-gray-300" />

        <Block className="mt-2 flex-row justify-between">
          <Text type="bold12" className="text-sm text-gray-600">
            Số lượng tồn kho:
          </Text>
          <Text type="bold12" className="text-sm text-gray-800">
            {row.inventory?.current ?? 0}
          </Text>
        </Block>
        <Block className="mt-2 h-[1px] w-full bg-gray-300" />

        <Block className="mt-2 flex-row justify-between">
          <Text type="bold12" className="text-sm text-gray-600">
            Tồn kho tối thiểu:
          </Text>
          <Text type="bold12" className="text-sm text-gray-800">
            {row.inventory?.minStock ?? 'N/A'}
          </Text>
        </Block>
        <Block className="mt-2 h-[1px] w-full bg-gray-300" />

        <Block className="mt-2 flex-row justify-between">
          <Text type="bold12" className="text-sm text-gray-600">
            Tồn kho tối đa:
          </Text>
          <Text type="bold12" className="text-sm text-gray-800">
            {row.inventory?.maxStock ?? 'N/A'}
          </Text>
        </Block>
        <Block className="mt-2 h-[1px] w-full bg-gray-300" />

        <Block className="mt-2 flex-row justify-between">
          <Text type="bold12" className="text-sm text-gray-600">
            Trọng lượng:
          </Text>
          <Text type="bold12" className="text-sm text-gray-800">
            {row.weight ?? 'N/A'}
          </Text>
        </Block>
        <Block className="mt-2 h-[1px] w-full bg-gray-300" />
        <Block className="mt-2 flex-row justify-between">
          <Text type="bold12" className="text-sm text-gray-600">
            Chi nhánh áp dụng:
          </Text>
          <Text type="bold12" className="text-sm text-gray-800">
            {Array.isArray(row.branchSpecific) ? row.branchSpecific.join(', ') : 'N/A'}
          </Text>
        </Block>
        <Block className="mt-2 h-[1px] w-full bg-gray-300" />

        <Block className="mt-2 flex-row justify-between">
          <Text type="bold12" className="text-sm text-gray-600">
            Mô tả:
          </Text>
          <Text type="bold12" className="text-sm text-gray-800">
            {row.notes?.description ?? 'N/A'} {/* Đảm bảo truy cập đúng trường */}
          </Text>
        </Block>
        <Block className="mt-2 h-[1px] w-full bg-gray-300" />

        <Block className="mt-2 flex-row justify-between">
          <Text type="bold12" className="text-sm text-gray-600">
            Ghi chú:
          </Text>
          <Text type="bold12" className="text-sm text-gray-800">
            {row.notes?.description ?? 'N/A'}
          </Text>
        </Block>
        <Block className="mt-2 h-[1px] w-full bg-gray-300" />

        <Block className="mt-2 flex-row justify-between">
          <Text type="bold12" className="text-sm text-gray-600">
            Ghi chú hóa đơn:
          </Text>
          <Text type="bold12" className="text-sm text-gray-800">
            {row.notes?.invoiceNote ?? 'N/A'}
          </Text>
        </Block>
        <Block className="mt-2 h-[1px] w-full bg-gray-300" />

        <Block className="mt-2 flex-row justify-between">
          <Text type="bold12" className="text-sm text-gray-600">
            Bán trực tiếp:
          </Text>
          <Text type="bold12" className="text-sm text-gray-800">
            {row.isDirectSales ? 'Có' : 'Không'}
          </Text>
        </Block>
        <Block className="mt-2 h-[1px] w-full bg-gray-300" />

        <Block className="mt-2 flex-row justify-between">
          <Text type="bold12" className="text-sm text-gray-600">
            Trạng thái:
          </Text>
          <Text type="bold12" className="text-sm text-gray-800">
            {row.isActive ? 'Hoạt động' : 'Không hoạt động'}
          </Text>
        </Block>
        <Block className="mt-2 h-[1px] w-full bg-gray-300" />

        <Block className="mt-2 flex-row justify-between">
          <Text type="bold12" className="text-sm text-gray-600">
            Ngày tạo:
          </Text>
          <Text type="bold12" className="text-sm text-gray-800">
            {formatDate(row.createdAt)}
          </Text>
        </Block>
        <Block className="mt-2 h-[1px] w-full bg-gray-300" />

        <Block className="mt-2 flex-row justify-between">
          <Text type="bold12" className="text-sm text-gray-600">
            Ngày cập nhật:
          </Text>
          <Text type="bold12" className="text-sm text-gray-800">
            {formatDate(row.updatedAt)}
          </Text>
        </Block>
        <Block className="mt-2 h-[1px] w-full bg-gray-300" />
      </Block>

      {row.itemDetails && row.itemDetails.length > 0 && (
        <>
          <Text type="bold12" className="mb-2 text-lg font-bold text-gray-800">
            Danh sách sản phẩm con (Combo)
          </Text>
          <Block className="flex-row justify-between border-b border-gray-300 pb-2">
            <Text type="bold12" className="text-sm font-bold text-gray-600">
              Mã hàng
            </Text>
            <Text type="bold12" className="text-sm font-bold text-gray-600">
              Số lượng
            </Text>
          </Block>
          <Block className="mt-2">
            {row.itemDetails.map((item, index) => (
              <Block key={index} className="mt-1 flex-row justify-between">
                <Text type="medium14" className="text-sm text-gray-800">
                  {item.id}
                </Text>
                <Text type="medium14" className="text-sm text-gray-800">
                  {item.quantity}
                </Text>
              </Block>
            ))}
          </Block>
          <Block className="my-4 h-[1px] w-full bg-gray-300" />

          <Block className="mb-4">
            <Block className="flex-row justify-between">
              <Text type="bold12" className="text-sm text-gray-600">
                Tổng số lượng:
              </Text>
              <Text type="medium14" className="text-sm text-gray-800">
                {totalQuantity}
              </Text>
            </Block>
            <Block className="mt-2 h-[1px] w-full bg-gray-300" />

            <Block className="mt-2 flex-row justify-between">
              <Text type="bold12" className="text-sm text-gray-600">
                Tổng tiền hàng:
              </Text>
              <Text type="medium14" className="text-sm text-gray-800">
                {totalPrice.toLocaleString()}
              </Text>
            </Block>
            <Block className="mt-2 h-[1px] w-full bg-gray-300" />

            <Block className="mt-2 flex-row justify-between">
              <Text type="bold12" className="text-sm text-gray-600">
                Giảm giá hóa đơn:
              </Text>
              <Text type="medium14" className="text-sm text-gray-800">
                {discount.toLocaleString()}
              </Text>
            </Block>
            <Block className="mt-2 h-[1px] w-full bg-gray-300" />

            <Block className="mt-2 flex-row justify-between">
              <Text type="bold12" className="text-sm text-gray-600">
                Khách cần trả:
              </Text>
              <Text type="medium14" className="text-sm text-gray-800">
                {amountDue.toLocaleString()}
              </Text>
            </Block>
            <Block className="mt-2 h-[1px] w-full bg-gray-300" />

            <Block className="mt-2 flex-row justify-between">
              <Text type="bold12" className="text-sm text-gray-600">
                Khách đã trả:
              </Text>
              <Text type="medium14" className="text-sm text-gray-800">
                {amountPaid.toLocaleString()}
              </Text>
            </Block>
          </Block>
        </>
      )}

      <Block className="mt-4">
        <TouchableOpacity
          className="mb-2 flex-row items-center justify-center rounded bg-green-500 py-2"
          onPress={handleUpdate}>
          <AntDesign name="edit" size={16} color="#fff" />
          <Text type="bold12" className="ml-2 text-center text-sm font-bold text-white">
            Cập nhật
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="mb-2 flex-row items-center justify-center rounded bg-green-500 py-2"
          onPress={handleSave}>
          <AntDesign name="save" size={16} color="#fff" />
          <Text type="bold12" className="ml-2 text-center text-sm font-bold text-white">
            Lưu
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="mb-2 flex-row items-center justify-center rounded bg-green-500 py-2"
          onPress={handleReturn}>
          <AntDesign name="retweet" size={16} color="#fff" />
          <Text type="bold12" className="ml-2 text-center text-sm font-bold text-white">
            Trả hàng
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="mb-2 flex-row items-center justify-center rounded bg-gray-500 py-2"
          onPress={handlePrint}>
          <MaterialCommunityIcons name="printer" size={16} color="#fff" />
          <Text type="bold12" className="ml-2 text-center text-sm font-bold text-white">
            In
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="mb-2 flex-row items-center justify-center rounded bg-green-500 py-2"
          onPress={handleCopy}>
          <FontAwesome6 name="copy" size={16} color="#fff" />
          <Text type="bold12" className="ml-2 text-center text-sm font-bold text-white">
            Sao chép
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="flex-row items-center justify-center rounded bg-red-500 py-2"
          onPress={handleCancel}>
          <AntDesign name="close" size={16} color="#fff" />
          <Text type="bold12" className="ml-2 text-center text-sm font-bold text-white">
            Hủy bỏ
          </Text>
        </TouchableOpacity>
      </Block>
    </Block>
  );
};

export default ProductDetail;
