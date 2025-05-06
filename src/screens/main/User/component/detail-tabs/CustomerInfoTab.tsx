import React from 'react';
import { Image, TouchableOpacity } from 'react-native';
import { Block, Text } from '@components';

// Hàm định dạng giá trị, kiểm tra nếu là Timestamp hoặc đối tượng
const formatValue = (value?: any) => {
  if (!value) return '---';  // Nếu giá trị là null, undefined hoặc falsy thì trả về '---'

  // Trường hợp Firebase Timestamp
  if (value.toDate) {
    return value.toDate().toLocaleDateString();  // Chuyển đổi Timestamp thành chuỗi ngày tháng
  }

  // Kiểm tra nếu giá trị là mảng và lấy phần tử đầu tiên nếu có
  if (Array.isArray(value)) {
    return value.length > 0 ? value[0] : '--';  // Trả về phần tử đầu tiên nếu mảng có phần tử, nếu không trả về '--'
  }

  // Trường hợp đối tượng (ví dụ: địa chỉ)
  if (typeof value === 'object') {
    // Nếu là địa chỉ (hoặc các trường có thể là object)
    if (value.street || value.city || value.district || value.country || value.ward) {
      // Trả về chuỗi kết hợp các phần của địa chỉ
      return `${value.ward || ''}, ${value.street || ''}, ${value.district || ''}, ${value.city || ''}, ${value.country || ''}`.trim();
    }
    // Nếu không phải địa chỉ, trả về đối tượng dưới dạng chuỗi (có thể debug)
    return JSON.stringify(value);
  }

  // Nếu không phải Timestamp hay đối tượng, trả về giá trị ban đầu
  return value;
};

// Component Row để hiển thị một cặp label và giá trị
const Row = ({ label, value }: { label: string; value?: any }) => (
  <Block className="mb-2">
    <Text className="text-gray-500 text-[13px]" type={'regular16'}>{label}</Text>
    <Text className="text-gray-900 text-[14px] font-medium" type={'regular16'}>
      {formatValue(value)}  {/* Đảm bảo giá trị được định dạng đúng */}
    </Text>
  </Block>
);

// Component CustomerInfoTab để hiển thị thông tin chi tiết khách hàng
const CustomerInfoTab = ({ customer, onViewHistory }: { customer: any, onViewHistory: (customerId: string) => void }) => {
  return (
    <Block className="gap-4">
      {/* Ảnh đại diện */}
      <Block className="items-center">
        <Image
          source={{ uri: customer.avatar || 'https://cdn-app.kiotviet.vn/retailler/Content/img/default-product.png' }}
          className="w-[120px] h-[120px] rounded-md border"
        />
      </Block>

      {/* Thông tin khách hàng */}
      <Block className="flex-row flex-wrap justify-between gap-x-6">
        <Block className="w-[48%]">
          <Row label="Mã khách hàng" value={customer.id} />
          <Row label="Tên khách hàng" value={customer.name} />
          <Row label="Ngày sinh" value={customer.dob} />
          <Row label="Nhóm KH" value={customer.group} />
          <Row label="Mã số thuế" value={customer.taxCode} />
          <Row label="CMND/CCCD" value={customer.identity} />
          <Row label="Email" value={customer.email} />
          <Row label="Facebook" value={customer.facebook} />
          <Row label="Ghi chú" value={customer.note} />
        </Block>
        <Block className="w-[48%]">
          <Row label="Điện thoại" value={customer.phone} />
          <Row label="Địa chỉ" value={customer.address} />
          <Row label="Khu vực giao hàng" value={customer.area} />
          <Row label="Phường/xã" value={customer.ward} />
          <Row label="Người tạo" value={customer.createdBy} />
          <Row label="Ngày tạo" value={customer.createdAt} />
        </Block>
      </Block>

      {/* Các nút thao tác */}
      <Block className="flex-row justify-center gap-4 mt-4">
        <TouchableOpacity className="bg-green-600 px-4 py-2 rounded-md">
          <Text className="text-white font-semibold" type={'regular12'}>Cập nhật</Text>
        </TouchableOpacity>
        <TouchableOpacity className="bg-yellow-500 px-4 py-2 rounded-md">
          <Text className="text-white font-semibold" type={'regular12'}>Ngừng hoạt động</Text>
        </TouchableOpacity>
        <TouchableOpacity className="bg-red-600 px-4 py-2 rounded-md">
          <Text className="text-white font-semibold" type={'regular12'}>Xoá</Text>
        </TouchableOpacity>
      </Block>
      
    </Block>
  );
};

export default CustomerInfoTab;
