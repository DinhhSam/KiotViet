import React from 'react';
import { Image, TouchableOpacity } from 'react-native';
import { Block, Text } from '@components'; 

const Row = ({ label, value }: { label: string; value?: any }) => (
  <Block className="mb-2">
    <Text className="text-gray-500 text-[13px]" type={'regular16'}>{label}</Text>
    <Text className="text-gray-900 text-[14px] font-medium" type={'regular16'}>{value || '---'}</Text>
  </Block>
);

const CustomerInfoTab = ({ customer }: { customer: any }) => {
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
