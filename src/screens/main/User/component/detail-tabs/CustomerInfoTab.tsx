import React, { useState } from 'react';
import { Modal, TextInput, View } from 'react-native';
import { Image, TouchableOpacity } from 'react-native';
import { Block, Text } from '@components';
import { useAppSelector } from '@hooks'; // Import useAppSelector
import CustomerService from '../../../../../firebase/service/customerService'; // Điều chỉnh lại đường dẫn cho đúng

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

type CustomerInfoTabProps = {
  customer: any;
  onViewHistory?: (customerId: string) => void;
  onCustomerUpdated?: () => Promise<void>;
};

const CustomerInfoTab = ({ customer, onViewHistory, onCustomerUpdated }: CustomerInfoTabProps) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [inputAmount, setInputAmount] = useState('');
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editForm, setEditForm] = useState({
    fullName: customer.fullName || '',
    email: customer.email || '',
    phone: Array.isArray(customer.phone) ? customer.phone[0] : customer.phone || '',
  });
  // Lấy thông tin từ authState
  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch || 'defaultBranch'; // Lấy branchId từ user, nếu không có thì dùng 'defaultBranch'
  console.log("user", user);
  console.log("branchId", branchId);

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
        <TouchableOpacity
          className="bg-green-600 px-4 py-2 rounded-md"
          onPress={() => setModalVisible(true)}
        >
          <Text className="text-white font-semibold" type={'regular12'}>Cập nhật doanh số</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          className="bg-yellow-500 px-4 py-2 rounded-md"
          onPress={async () => {
            try {
              // Gọi hàm cập nhật trạng thái
              await CustomerService.updateCustomerStatus(
                customer.id, // customerId
                branchId, // branchId
                'INACTIVE', // status - bạn có thể thay đổi trạng thái theo yêu cầu
                user?.username || 'admin' // updatedBy
              );
              alert('Cập nhật trạng thái thành công!');
              if (onCustomerUpdated) await onCustomerUpdated();
            } catch (error) {
              alert('Lỗi: ' + error.message);
            }
          }}
        >
          <Text className="text-white font-semibold" type={'regular12'}>Ngừng hoạt động</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="bg-blue-500 px-4 py-2 rounded-md"
          onPress={() => setEditModalVisible(true)}
        >
          <Text className="text-white font-semibold" type={'regular12'}>Chỉnh sửa</Text>
        </TouchableOpacity>
      </Block>

      {/* Modal cập nhật doanh số */}
      <Modal
        transparent
        animationType="fade"
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center">
          <View
            className="backdrop-blur-md bg-white p-6 rounded-xl w-[80%] shadow-md"
            style={{ backdropFilter: 'blur(10px)' }} // với Web
          >
            <Text className="text-black text-lg font-semibold mb-2">Nhập số tiền cập nhật</Text>
            <TextInput
              className="border border-gray-300 bg-white/80 text-black rounded-md p-2 mb-4"
              keyboardType="numeric"
              placeholder="Nhập số tiền"
              placeholderTextColor="#999"
              value={inputAmount}
              onChangeText={setInputAmount}
            />
            <View className="flex-row justify-end gap-2">
              <TouchableOpacity
                className="bg-gray-300 px-4 py-2 rounded-md"
                onPress={() => setModalVisible(false)}
              >
                <Text className="text-black">Huỷ</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="bg-blue-600 px-4 py-2 rounded-md"
                onPress={async () => {
                  try {
                    // Cập nhật doanh số
                    await CustomerService.updateCustomerPurchases(
                      customer.id,
                      parseFloat(inputAmount),
                      false,
                      user?.username || 'admin',
                      branchId
                    );
                    alert('Cập nhật thành công!');
                    setModalVisible(false);
                    setInputAmount('');
                    if (onCustomerUpdated) await onCustomerUpdated();
                  } catch (error) {
                    alert('Lỗi: ' + error.message);
                  }
                }}
              >
                <Text className="text-white">Xác nhận</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal chỉnh sửa thông tin khách hàng */}
      <Modal
        transparent
        animationType="fade"
        visible={editModalVisible}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center">
          <View className="bg-white p-6 rounded-xl w-[85%] shadow-md">
            <Text className="text-black text-lg font-semibold mb-4">Chỉnh sửa khách hàng</Text>

            <TextInput
              className="border border-gray-300 rounded-md p-2 mb-2 text-black"
              placeholder="Tên khách hàng"
              value={editForm.fullName}
              onChangeText={(text) => setEditForm({ ...editForm, fullName: text })}
            />
            <TextInput
              className="border border-gray-300 rounded-md p-2 mb-2 text-black"
              placeholder="Email"
              keyboardType="email-address"
              value={editForm.email}
              onChangeText={(text) => setEditForm({ ...editForm, email: text })}
            />
            <TextInput
              className="border border-gray-300 rounded-md p-2 mb-4 text-black"
              placeholder="Số điện thoại"
              keyboardType="phone-pad"
              value={editForm.phone}
              onChangeText={(text) => setEditForm({ ...editForm, phone: text })}
            />

            <View className="flex-row justify-end gap-2">
              <TouchableOpacity
                className="bg-gray-300 px-4 py-2 rounded-md"
                onPress={() => setEditModalVisible(false)}
              >
                <Text className="text-black">Huỷ</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="bg-green-600 px-4 py-2 rounded-md"
                onPress={async () => {
                  try {
                    await CustomerService.updateCustomer(
                      customer.id,
                      branchId,
                      {
                        fullName: editForm.fullName,
                        email: editForm.email,
                        phone: [editForm.phone],
                      },
                      user?.username || 'admin'
                    );
                    alert('Cập nhật thành công!');
                    setEditModalVisible(false);
                    if (onCustomerUpdated) await onCustomerUpdated();
                  } catch (error) {
                    alert('Lỗi: ' + error.message);
                  }
                }}
              >
                <Text className="text-white">Lưu</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </Block>
  );
};

export default CustomerInfoTab;
