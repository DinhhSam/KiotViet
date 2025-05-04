import React, { useState, useEffect } from 'react';
import { ScrollView } from 'react-native';
import { Block, Text, TextField, Button as CustomButton, Container } from '@components';
import { AddressPicker } from '@components';
import { getCurrentUser } from '../../../firebase/service/authService';
import { useAppDispatch, useAppSelector } from '@hooks';

export const Account = () => {
  const dispatch = useAppDispatch();
  const authState = useAppSelector((state) => state.root?.auth);
  const { user } = authState || { user: null };

  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    username: user?.username || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    phone: user?.phone || '',
    email: user?.email || '',
    address: user?.address || '',
    ward: user?.ward || '',
    city: user?.city || '',
    district: user?.district || '',
    role: user?.role || '',
    branch: user?.branch || '',
    note: user?.note || '',
  });

  const [openProvince, setOpenProvince] = useState(false);
  const [openDistrict, setOpenDistrict] = useState(false);
  const [openWard, setOpenWard] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      if (!user) {
        const userData = await getCurrentUser();
        if (userData) {
          setForm({
            fullName: userData.fullName || '',
            username: userData.username || '',
            phone: userData.phone || '',
            email: userData.email || '',
            address: userData.address || '',
            ward: userData.ward || '',
            city: userData.city || '',
            district: userData.district || '',
            role: userData.role || '',
            branch: userData.branch || '',
            note: userData.note || '',
            currentPassword: '',
            newPassword: '',
            confirmPassword: '',
          });
        }
      }
    };

    fetchUserData();
  }, [user]);

  const handleChange = (field: string, value: string) => {
    setForm({ ...form, [field]: value });
  };

  const handleSave = () => {
    if (form.newPassword !== form.confirmPassword) {
      console.warn('Mật khẩu mới và nhập lại mật khẩu không khớp!');
      return;
    }
    console.log('Form submitted:', form);
  };

  const handleAddressChange = (selected: { province: string; district: string; ward: string }) => {
    setForm({
      ...form,
      address: `${selected.province} - ${selected.district}`,
      ward: selected.ward,
    });
  };

  const isAnyDropdownOpen = openProvince || openDistrict || openWard;

  return (
    <Container>
      <ScrollView
        contentContainerStyle={{ padding: 16 }}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled
        scrollEnabled={!isAnyDropdownOpen}
        style={{ zIndex: 0 }}
        onScrollBeginDrag={() => {
          setOpenProvince(false);
          setOpenDistrict(false);
          setOpenWard(false);
        }}>
        <Block className="flex-1">
          <Text type="semiBold16">Thông tin người dùng</Text>

          <TextField
            label="Tên người dùng"
            placeholder="Nhập họ tên"
            value={form.fullName}
            onChangeText={(val) => handleChange('fullName', val)}
          />

          <TextField
            label="Tên đăng nhập"
            placeholder="Tên đăng nhập"
            value={form.username}
            onChangeText={(val) => handleChange('username', val)}
            editable={false}
          />

          <Text type="semiBold16" className="mt-4">
            Đổi mật khẩu
          </Text>
          <Text className="text-xs text-gray-500" type="regular12">
            Nên sử dụng mật khẩu mạnh và thay đổi mỗi 6 tháng một lần
          </Text>

          <TextField
            label="Mật khẩu hiện tại"
            placeholder="********"
            secureTextEntry
            value={form.currentPassword}
            onChangeText={(val) => handleChange('currentPassword', val)}
          />

          <TextField
            label="Mật khẩu mới"
            placeholder="********"
            secureTextEntry
            value={form.newPassword}
            onChangeText={(val) => handleChange('newPassword', val)}
          />

          <TextField
            label="Nhập lại mật khẩu"
            placeholder="********"
            secureTextEntry
            value={form.confirmPassword}
            onChangeText={(val) => handleChange('confirmPassword', val)}
          />

          <TextField
            label="Số điện thoại"
            placeholder="0123 456 789"
            keyboardType="phone-pad"
            value={form.phone}
            onChangeText={(val) => handleChange('phone', val)}
          />

          <TextField
            label="Email"
            placeholder="@gmail.com"
            keyboardType="email-address"
            value={form.email}
            onChangeText={(val) => handleChange('email', val)}
          />

          <Text type="semiBold16" className="mb-2 mt-4">
            Địa chỉ
          </Text>

          <Block style={{ zIndex: 999 }}>
            <AddressPicker
              onChange={handleAddressChange}
              externalDropdownControl={{
                openProvince,
                setOpenProvince,
                openDistrict,
                setOpenDistrict,
                openWard,
                setOpenWard,
              }}
            />
          </Block>

          <Block className="mt-3">
            <TextField
              label="Ngày sinh"
              placeholder="dd/mm/yyyy"
              value={form.date}
              onChangeText={(val) => handleChange('date', val)}
            />
          </Block>

          <TextField
            label="Ghi chú"
            placeholder="Thêm ghi chú..."
            multiline
            numberOfLines={4}
            value={form.note}
            onChangeText={(val) => handleChange('note', val)}
          />

          <Block className="mt-4">
            <CustomButton title="Lưu thay đổi" onTap={handleSave} />
          </Block>
        </Block>
      </ScrollView>
    </Container>
  );
};

export default Account;
