import React from 'react';
import { TouchableOpacity, ScrollView } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { Alert } from 'react-native';
import { Block, Text } from '@components';
import { Product } from 'firebase/types';
import { Timestamp } from 'firebase/firestore';

interface InfoRowProps {
  label: string;
  value: any;
}

const InfoRow = ({ label, value }: InfoRowProps) => {
  const formatValue = (val: any) => {
    console.log('Đang định dạng giá trị:', { label, value: val });
    if (val === null || val === undefined) return '--';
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
    return val.toString();
  };

  return (
    <Block className="mb-2 flex-row justify-between">
      <Text type="regular14" className="text-gray-600">
        {label}
      </Text>
      <Text type="regular14" className="text-gray-800">
        {formatValue(value)}
      </Text>
    </Block>
  );
};

const formatDate = (date?: Timestamp | Date | string | number) => {
  console.log('Đang định dạng ngày:', date);
  if (!date || date === '') {
    console.warn('Ngày không tồn tại:', date);
    return '--';
  }
  try {
    let dateObj: Date;
    if (date && typeof date === 'object' && 'seconds' in date && 'nanoseconds' in date) {
      console.log('Xử lý như Timestamp:', date);
      dateObj = new Date(date.seconds * 1000 + Math.floor(date.nanoseconds / 1000000));
    } else if (date instanceof Date) {
      dateObj = date;
    } else if (typeof date === 'string' || typeof date === 'number') {
      console.log('Chuyển chuỗi/số thành Date:', date);
      dateObj = new Date(date);
    } else {
      console.warn('Định dạng ngày không hỗ trợ:', date);
      return '--';
    }
    if (isNaN(dateObj.getTime())) {
      console.warn('Ngày không hợp lệ sau chuyển đổi:', dateObj);
      return '--';
    }
    const formattedDate = dateObj.toLocaleString();
    console.log('Ngày đã định dạng:', formattedDate);
    return formattedDate;
  } catch (error) {
    console.error('Lỗi định dạng ngày:', error, 'Giá trị:', date);
    return '--';
  }
};

const ProductDetail = ({ row }: { row: Product }) => {
  const handleUpdate = () => Alert.alert('Cập nhật', `Cập nhật sản phẩm ${row.id}`);
  const handleSave = () => Alert.alert('Lưu', `Lưu sản phẩm ${row.id}`);
  const handleReturn = () => Alert.alert('Trả hàng', `Trả hàng sản phẩm ${row.id}`);
  const handlePrint = () => Alert.alert('In', `In sản phẩm ${row.id}`);
  const handleCopy = () => Alert.alert('Sao chép', `Sao chép sản phẩm ${row.id}`);
  const handleCancel = () => Alert.alert('Hủy bỏ', `Hủy bỏ sản phẩm ${row.id}`);

  console.log('Dữ liệu sản phẩm row:', row);

  return (
    <ScrollView className="bg-white">
      <Block className="p-4">
        <Text type="bold16" className="mb-4">
          Chi tiết sản phẩm
        </Text>
        <InfoRow label="Mã sản phẩm" value={row.id} />
        <InfoRow label="Tên sản phẩm" value={row.name} />
        <InfoRow label="Loại sản phẩm" value={row.type} />
        <InfoRow label="Nhóm hàng" value={row.category} />
        <InfoRow label="Thương hiệu" value={row.brand} />
        <InfoRow label="Vị trí" value={row.locate} />
        <InfoRow label="Giá vốn" value={row.costPrice?.toLocaleString()} />
        <InfoRow label="Giá bán" value={row.sellingPrice?.toLocaleString()} />
        <InfoRow
          label="Hoa hồng"
          value={
            row.commission?.value && row.commission?.type
              ? `${row.commission.value}${row.commission.type === 'percentage' ? '%' : ''}`
              : '--'
          }
        />
        <InfoRow label="Tồn kho hiện tại" value={row.inventory?.current} />
        <InfoRow label="Tồn kho tối thiểu" value={row.inventory?.minStock} />
        <InfoRow label="Tồn kho tối đa" value={row.inventory?.maxStock} />
        <InfoRow label="Trọng lượng" value={row.weight} />
        <InfoRow label="Mô tả: " value={row.notes?.description} />
        <InfoRow label="Ghi chú hóa đơn: " value={row.notes?.invoiceNote} />
        <InfoRow label="Bán trực tiếp" value={row.isDirectSales ? 'Có' : 'Không'} />
        <InfoRow label="Trạng thái" value={row.isActive ? 'Hoạt động' : 'Không hoạt động'} />
        <InfoRow label="Ngày tạo" value={formatDate(row.createdAt)} />
        <InfoRow label="Ngày cập nhật" value={formatDate(row.updatedAt)} />
      </Block>
      <Block className="px-4 pb-4">
        <TouchableOpacity
          onPress={handleUpdate}
          className="mb-2 flex-row items-center justify-center rounded bg-green-500 py-2">
          <AntDesign name="edit" size={16} color="#fff" />
          <Text className="ml-2 text-white" type="bold14">
            Cập nhật
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleSave}
          className="mb-2 flex-row items-center justify-center rounded bg-blue-500 py-2">
          <AntDesign name="save" size={16} color="#fff" />
          <Text className="ml-2 text-white" type="bold14">
            Lưu
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleReturn}
          className="mb-2 flex-row items-center justify-center rounded bg-orange-500 py-2">
          <AntDesign name="retweet" size={16} color="#fff" />
          <Text className="ml-2 text-white" type="bold14">
            Trả hàng
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handlePrint}
          className="mb-2 flex-row items-center justify-center rounded bg-gray-700 py-2">
          <MaterialCommunityIcons name="printer" size={16} color="#fff" />
          <Text className="ml-2 text-white" type="bold14">
            In
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleCopy}
          className="mb-2 flex-row items-center justify-center rounded bg-purple-500 py-2">
          <FontAwesome6 name="copy" size={16} color="#fff" />
          <Text className="ml-2 text-white" type="bold14">
            Sao chép
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleCancel}
          className="flex-row items-center justify-center rounded bg-red-500 py-2">
          <AntDesign name="close" size={16} color="#fff" />
          <Text className="ml-2 text-white" type="bold14">
            Hủy bỏ
          </Text>
        </TouchableOpacity>
      </Block>
    </ScrollView>
  );
};

export default ProductDetail;
