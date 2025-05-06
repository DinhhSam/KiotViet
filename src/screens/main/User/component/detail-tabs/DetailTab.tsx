import React from 'react';
import { Block, Text } from '@components';

// Hàm để định dạng giá trị (xử lý các đối tượng)
const formatValue = (value: any) => {
  if (value == null) return '--';

  // Kiểm tra nếu là mảng và lấy phần tử đầu tiên nếu có
  if (Array.isArray(value)) {
    return value.join(', '); // Nếu có nhiều giá trị trong mảng, bạn có thể kết nối chúng với dấu phẩy
  }

  // Nếu là đối tượng (ví dụ: địa chỉ hoặc phường xã)
  if (typeof value === 'object') {
    // Nếu đối tượng có các thuộc tính cụ thể như ward, street, district
    if (value.ward || value.street || value.district || value.city || value.country) {
      return `${value.ward || ''}, ${value.street || ''}, ${value.district || ''}, ${value.city || ''}, ${value.country || ''}`.trim();
    }
    // Kiểm tra nếu là Firebase Timestamp (có phương thức toDate)
    if (value.toDate) {
      return value.toDate().toLocaleDateString();
    }
    return JSON.stringify(value); // Nếu không, in đối tượng dưới dạng chuỗi
  }

  // Nếu là đối tượng Date (được Firebase gửi dưới dạng Timestamp)
  if (typeof value === 'object' && value.toDate) {
    return value.toDate().toLocaleDateString();
  }
  
  return value;
};


// Component để hiển thị từng dòng thông tin
const InfoRow = ({ label, value }: { label: string; value: any }) => (
  <Block className="flex-row gap-x-2 mb-1">
    <Text className="font-semibold w-[150px] text-gray-700" type={'regular16'}>{label}:</Text>
    <Text className="text-gray-900" type={'regular16'}>{formatValue(value)}</Text>
  </Block>
);

// Component chi tiết khách hàng
const DetailTab = ({ customer }: { customer: any }) => {
  return (
    <Block className="gap-y-1">
      <InfoRow label="Mã KH" value={customer.id} />
      <InfoRow label="Tên KH" value={customer.name} />
      <InfoRow label="Điện thoại" value={customer.phone} />
      <InfoRow label="Loại khách" value={customer.customerType} />
      <InfoRow label="Chi nhánh" value={customer.branch} />
      <InfoRow label="Địa chỉ" value={customer.address} />
      <InfoRow label="Khu vực" value={customer.area} />
      <InfoRow label="Phường/Xã" value={customer.ward} />
      <InfoRow label="Công ty" value={customer.company} />
      <InfoRow label="Mã số thuế" value={customer.taxCode} />
      <InfoRow label="CMND/CCCD" value={customer.identity} />
      <InfoRow label="Ngày sinh" value={customer.dob} />
      <InfoRow label="Giới tính" value={customer.gender} />
      <InfoRow label="Email" value={customer.email} />
      <InfoRow label="Facebook" value={customer.facebook} />
      <InfoRow label="Nhóm KH" value={customer.group} />
      <InfoRow label="Ghi chú" value={customer.note} />
      <InfoRow label="Người tạo" value={customer.createdBy} />
      <InfoRow label="Ngày tạo" value={customer.createdAt} />
      <InfoRow label="Giao dịch cuối" value={customer.lastTransaction} />
      <InfoRow label="Nợ cần thu" value={customer.debt != null ? customer.debt.toLocaleString() + '₫' : '--'} />
      <InfoRow label="Tổng bán" value={customer.totalSales != null ? customer.totalSales.toLocaleString() + '₫' : '--'} />
      <InfoRow label="Tổng trừ trả hàng" value={customer.totalNet != null ? customer.totalNet.toLocaleString() + '₫' : '--'} />
      <InfoRow label="Trạng thái" value={customer.status} />
    </Block>
  );
};

export default DetailTab;
