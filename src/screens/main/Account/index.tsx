import React, { useState, useEffect } from 'react';
import { Alert, ScrollView } from 'react-native';
import {
  Block,
  Text,
  TextField,
  Button as CustomButton,
  Container,
} from '@components';
import { AddressPicker } from '@components';
import { getCurrentUser } from '../../../firebase/service/authService';
import { updateUser } from '../../../firebase/service/userService';

export const Account = () => {
  const [form, setForm] = useState({
    fullName: '',
    username: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    phone: '',
    email: '',
    address: '',
    ward: '',
    city: '',
    district: '',
    role: '',
    branch: '',
    note: '',
    date: '',
  });

  const [openProvince, setOpenProvince] = useState(false);
  const [openDistrict, setOpenDistrict] = useState(false);
  const [openWard, setOpenWard] = useState(false);
  const [originalForm, setOriginalForm] = useState<typeof form | null>(null);

  useEffect(() => {
    const fetchUserData = async () => {
      const user = await getCurrentUser();
      if (user) {
        setForm({
          fullName: user.fullName || '',
          username: user.username || '',
          phone: user.phone || '',
          email: user.email || '',
          address: user.address || '',
          ward: user.ward || '',
          city: user.city || '',
          district: user.district || '',
          role: user.role || '',
          branch: user.branch || '',
          note: user.note || '',
          date: user.date || '',
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
      }
    };
    fetchUserData();
  }, []);

  const handleChange = (field: string, value: string) => {
    setForm({ ...form, [field]: value });
  };

  const handleAddressChange = (selected: {
    province: string;
    district: string;
    ward: string;
  }) => {
    setForm({
      ...form,
      address: `${selected.province} - ${selected.district}`,
      ward: selected.ward,
      city: selected.province, // Thêm dòng này
      district: selected.district, // Đảm bảo luôn có district
    });
  };

  const handleSave = async () => {
    const updatePayload: any = {
      fullName: form.fullName,
      phone: form.phone,
      email: form.email,
      address: form.address,
      ward: form.ward,
      city: form.city,
      district: form.district,
      note: form.note,
      date: form.date,
    };
  
    // Kiểm tra có bất kỳ trường mật khẩu nào được điền
    const hasAnyPasswordField =
      !!form.currentPassword || !!form.newPassword || !!form.confirmPassword;
  
    if (hasAnyPasswordField) {
      // Kiểm tra điền đầy đủ ba trường mật khẩu
      if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
        Alert.alert('Lỗi', 'Vui lòng điền đầy đủ 3 trường mật khẩu!');
        return;
      }
  
      // Kiểm tra mật khẩu mới và xác nhận có khớp nhau không
      if (form.newPassword !== form.confirmPassword) {
        Alert.alert('Lỗi', 'Mật khẩu mới và xác nhận mật khẩu không khớp!');
        return;
      }
  
      // Thêm trường mật khẩu vào payload nếu hợp lệ
      updatePayload.currentPassword = form.currentPassword;
      updatePayload.newPassword = form.newPassword;
    }
  
    try {
      // Log ra để kiểm tra
      // console.log('========== DỮ LIỆU GỬI LÊN ==========');
      // console.log('Username:', form.username);
      // console.log('Payload:', JSON.stringify(updatePayload, null, 2));
      // console.log('currentPassword:', form.currentPassword);
      // console.log('newPassword:', form.newPassword);
      // console.log('confirmPassword:', form.confirmPassword);
      // console.log('======================================');
  
      // Gửi dữ liệu lên server
      const response = await updateUser(form.username, updatePayload);
  
      // Kiểm tra kết quả trả về từ API
      if ('success' in response && response.success) {
        Alert.alert('Thành công', 'Cập nhật thông tin thành công!');
      } else {
        // console.log('Lỗi cập nhật:', response);
  
        // Hiển thị thông báo lỗi nếu mật khẩu không đúng
        if (response.code === 'INVALID_CURRENT_PASSWORD') {
          Alert.alert('Lỗi', 'Mật khẩu hiện tại không đúng!');
        } else {
          Alert.alert('Lỗi', `Cập nhật thất bại: ${response.code || 'Không xác định'}`);
        }
      }
    } catch (err) {
      // Bắt lỗi khi có vấn đề xảy ra trong quá trình gọi API
      // console.error('Lỗi trong handleSave:', err);
      Alert.alert('Lỗi', `Đã xảy ra lỗi khi cập nhật tài khoản: ${err.message || 'Không xác định'}`);
    }
  };
  
  const isAnyDropdownOpen = openProvince || openDistrict || openWard;

  return (
    <Container>
      <ScrollView
        contentContainerStyle={{ padding: 16 }}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled
        scrollEnabled={!isAnyDropdownOpen}
        onScrollBeginDrag={() => {
          setOpenProvince(false);
          setOpenDistrict(false);
          setOpenWard(false);
        }}
      >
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
            Bỏ trống nếu không muốn đổi mật khẩu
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
            label="Xác nhận mật khẩu"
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

          <Text type="semiBold16" className="mt-4 mb-2">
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
            <TextField
                label="Tỉnh / Thành phố"
                value={form.city}
                editable={false}
              />
            <TextField
                label="Phường / Xã"
                value={form.ward}
                editable={false}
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