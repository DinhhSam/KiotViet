import React from 'react';
import { Block, Text } from '@components';

const formatValue = (value: any) => {
  if (value == null) return '--';

  if (Array.isArray(value)) {
    return value.join(', ');
  }

  if (typeof value === 'object') {
    if (value.toDate) {
      return value.toDate().toLocaleDateString();
    }

    if (value.ward || value.street || value.district || value.city || value.country) {
      return `${value.ward || ''}, ${value.street || ''}, ${value.district || ''}, ${value.city || ''}, ${value.country || ''}`.trim();
    }

    if (value.name) return value.name;
    if (value.type) return value.type;

    return JSON.stringify(value);
  }

  return value;
};

const formatStatus = (status: string) => {
  if (status === 'ACTIVE') return { text: 'Đang hoạt động', color: 'text-green-500' };
  if (status === 'INACTIVE') return { text: 'Ngừng hoạt động', color: 'text-red-500' };
  return { text: '--', color: 'text-gray-500' };
};

const InfoRow = ({ label, value }: { label: string; value: any }) => (
  <Block className="flex-row gap-x-2 mb-1">
    <Text className="font-semibold w-[150px] text-gray-700" type={'regular16'}>{label}:</Text>
    <Text className="text-gray-900" type={'regular16'}>{formatValue(value)}</Text>
  </Block>
);

const DetailTab = ({ customer }: { customer: any }) => {
  const { text, color } = formatStatus(customer.status);

  return (
    <Block className="gap-y-1">
      <InfoRow label="Mã KH" value={customer.id} />
      <InfoRow label="Tên KH" value={customer.fullName} />
      <InfoRow label="Điện thoại" value={customer.phone} />
      <InfoRow label="Loại khách" value={customer.customerSegment?.type} />
      <InfoRow label="Chi nhánh" value={customer.branchId} />
      <InfoRow label="Địa chỉ" value={customer.address} />
      <InfoRow label="Khu vực" value={customer.area} />
      <InfoRow label="Phường/Xã" value={customer.address?.ward} />
      <InfoRow label="Công ty" value={customer.customerSegment?.companyName} />
      <InfoRow label="Mã số thuế" value={customer.taxCode} />
      <InfoRow label="CMND/CCCD" value={customer.cardId} />
      <InfoRow label="Ngày sinh" value={customer.dob} />
      <InfoRow label="Giới tính" value={customer.gender} />
      <InfoRow label="Email" value={customer.email} />
      <InfoRow label="Facebook" value={customer.facebook} />
      <InfoRow label="Nhóm KH" value={customer.customerGroup?.name} />
      <InfoRow label="Ghi chú" value={customer.noted} />
      <InfoRow label="Người tạo" value={customer.createdBy} />
      <InfoRow label="Ngày tạo" value={customer.createdAt} />
      <InfoRow label="Giao dịch cuối" value={customer.lastTransactionDate} />
      <InfoRow label="Nợ cần thu" value={customer.debt != null ? customer.debt.toLocaleString() + '₫' : '--'} />
      <InfoRow label="Tổng bán" value={customer.totalPurchases != null ? customer.totalPurchases.toLocaleString() + '₫' : '--'} />
      <InfoRow label="Tổng trừ trả hàng" value={customer.totalNet != null ? customer.totalNet.toLocaleString() + '₫' : '--'} />
      <Block className="flex-row gap-x-2 mb-1">
        <Text className="font-semibold w-[150px] text-gray-700" type={'regular16'}>Trạng thái:</Text>
        <Text className={`${color} text-regular16`}>{text}</Text>
      </Block>
    </Block>
  );
};

export default DetailTab;
