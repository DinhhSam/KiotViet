import React from 'react';
import { Image, TouchableOpacity } from 'react-native';
import { Block, Text } from '@components';

const formatValue = (value?: any) => {
  if (!value) return '---';

  if (value.toDate) {
    return value.toDate().toLocaleDateString();
  }

  if (Array.isArray(value)) {
    return value.length > 0 ? value[0] : '--';
  }

  if (typeof value === 'object') {
    if (value.label) return value.label;
    if (value.name) return value.name;

    if (value.street || value.city || value.district || value.country || value.ward) {
      return `${value.ward || ''}, ${value.street || ''}, ${value.district || ''}, ${value.city || ''}, ${value.country || ''}`.trim();
    }

    return JSON.stringify(value);
  }

  return value;
};

const Row = ({ label, value }: { label: string; value?: any }) => (
  <Block className="mb-2">
    <Text className="text-gray-500 text-[13px]" type={'regular16'}>{label}</Text>
    <Text className="text-gray-900 text-[14px] font-medium" type={'regular16'}>
      {formatValue(value)}
    </Text>
  </Block>
);

const CustomerInfoTab = ({ customer, onViewHistory }: { customer: any, onViewHistory: (customerId: string) => void }) => {
  return (
    <Block className="gap-4">
      <Block className="items-center">
        <Image
          source={{ uri: customer.avatar || 'https://cdn-app.kiotviet.vn/retailler/Content/img/default-product.png' }}
          className="w-[120px] h-[120px] rounded-md border"
        />
      </Block>

      <Block className="flex-row flex-wrap justify-between gap-x-6">
        <Block className="w-[48%]">
          <Row label="Mã khách hàng" value={customer.id} />
          <Row label="Tên khách hàng" value={customer.fullName} />
          <Row label="Giới tính" value={customer.gender} />
          <Row label="Ngày sinh" value={customer.dob} />
          <Row label="Nhóm KH" value={customer.customerGroup?.name} />
          <Row label="Loại KH" value={customer.customerSegment?.type} />
          <Row label="Mã số thuế" value={customer.taxCode} />
          <Row label="CMND/CCCD" value={customer.cardId} />
          <Row label="Email" value={customer.email} />
          <Row label="Facebook" value={customer.facebook} />
          <Row label="Ghi chú" value={customer.noted} />
        </Block>
        <Block className="w-[48%]">
          <Row label="Điện thoại" value={customer.phone} />
          <Row label="Địa chỉ" value={customer.address} />
          <Row label="Khu vực giao hàng" value={customer.area} />
          <Row label="Phường/xã" value={customer.address?.ward} />
          <Row label="Doanh số" value={customer.totalPurchases} />
          <Row label="Ngày tạo" value={customer.createdAt} />
          <Row label="Người tạo" value={customer.createdBy} />
          <Row label="Ngày cập nhật" value={customer.updatedAt} />
        </Block>
      </Block>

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
