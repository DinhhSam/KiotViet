import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Block, Text, Image, Button } from '@components';

interface EmployeeDetailViewProps {
  employee: any;
  onClose?: () => void;
}

export const EmployeeDetailView: React.FC<EmployeeDetailViewProps> = ({ employee, onClose }) => {
  const handleUpdate = () => alert(`Cập nhật ${employee.fullName}`);
  const handleStopWork = () => alert(`Ngừng làm việc ${employee.fullName}`);
  const handleGetCode = () => alert('Lấy mã xác nhận');

  return (
    <ScrollView contentContainerStyle={styles.detailScrollView}>
      <Block style={styles.detailContainer}>
        <Block style={styles.detailTabContainer}>
          <TouchableOpacity style={styles.activeTab}>
            <Text type='bold12' style={styles.activeTabText}>Thông tin</Text>
          </TouchableOpacity>
        </Block>
        <Block style={styles.detailInfoContainer}>
          <Block style={styles.detailLeftColumn}>
            <Image
              source={{ uri: employee.avatarUrl || 'url_placeholder' }}
              style={styles.detailAvatar}
              resizeMode="cover" />
            <Block style={styles.infoRow}>
              <Text type='bold12' style={styles.infoLabel}>Mã nhân viên:</Text>
              <Text type='bold12' style={styles.infoValue}>{employee.employeeCode}</Text>
            </Block>
            <Block style={styles.infoRow}>
              <Text type='bold12' style={styles.infoLabel}>Tên nhân viên:</Text>
              <Text type='bold12' style={styles.infoValue}>{employee.fullName}</Text>
            </Block>
            <Block style={styles.infoRow}>
              <Text type='bold12' style={styles.infoLabel}>Mã chấm công:</Text>
              <Text type='bold12' style={styles.infoValue}>{employee.timekeepingCode || '---'}</Text>
            </Block>
            <Block style={styles.infoRow}>
              <Text type='bold12' style={styles.infoLabel}>Ngày sinh:</Text>
              <Text type='bold12' style={styles.infoValue}>{employee.birthday || '---'}</Text>
            </Block>
            <Block style={styles.infoRow}>
              <Text type='bold12' style={styles.infoLabel}>Giới tính:</Text>
              <Text type='bold12' style={styles.infoValue}>{employee.gender || '---'}</Text>
            </Block>
            <Block style={styles.infoRow}>
              <Text type='bold12' style={styles.infoLabel}>Số CMND/CCCD:</Text>
              <Text type='bold12' style={styles.infoValue}>{employee.idCard || '---'}</Text>
            </Block>
            <Block style={styles.infoRow}>
              <Text type='bold12' style={styles.infoLabel}>Phòng ban:</Text>
              <Text type='bold12' style={styles.infoValue}>{employee.department || '---'}</Text>
            </Block>
            <Block style={styles.infoRow}>
              <Text type='bold12' style={styles.infoLabel}>Chức danh:</Text>
              <Text type='bold12' style={styles.infoValue}>{employee.position || '---'}</Text>
            </Block>
          </Block>
          <Block style={styles.detailSeparator} />
          <Block style={styles.detailRightColumn}>
            <Block style={styles.infoRow}>
              <Text type='bold12' style={styles.infoLabel}>Ngày vào làm:</Text>
              <Text type='bold12' style={styles.infoValue}>{employee.startDate || '---'}</Text>
            </Block>
            <Block style={styles.infoRow}>
              <Text type='bold12' style={styles.infoLabel}>Chi nhánh trả lương:</Text>
              <Text type='bold12' style={styles.infoValue}>{employee.payBranch || '---'}</Text>
            </Block>
            <Block style={styles.infoRow}>
              <Text type='bold12' style={styles.infoLabel}>Chi nhánh làm việc:</Text>
              <Text type='bold12' style={styles.infoValue}>{employee.workBranch || '---'}</Text>
            </Block>
            <Block style={styles.infoRow}>
              <Text type='bold12' style={styles.infoLabel}>Tài khoản KiotViet:</Text>
              <Text type='bold12' style={styles.infoValue}>{employee.loginAccount || '---'}</Text>
            </Block>
            <Block style={styles.infoRow}>
              <Text type='bold12' style={styles.infoLabel}>Số điện thoại:</Text>
              <Text type='bold12' style={styles.infoValue}>{employee.phone || '---'}</Text>
            </Block>
            <Block style={styles.infoRow}>
              <Text type='bold12' style={styles.infoLabel}>Email:</Text>
              <Text type='bold12' style={styles.infoValue}>{employee.email || '---'}</Text>
            </Block>
            <Block style={styles.infoRow}>
              <Text type='bold12' style={styles.infoLabel}>Facebook:</Text>
              <Text type='bold12' style={styles.infoValue}>{employee.facebook || '---'}</Text>
            </Block>
            <Block style={styles.infoRow}>
              <Text type='bold12' style={styles.infoLabel}>Địa chỉ:</Text>
              <Text type='bold12' style={[styles.infoValue, { flexWrap: 'wrap' }]}>{employee.address || '---'}</Text>
            </Block>
            <Block style={styles.infoRow}>
              <Text type='bold12' style={styles.infoLabel}>Thiết bị di động:</Text>
              <Text type='bold12' style={styles.infoValue}>{employee.mobileDevice || '---'}</Text>
            </Block>
            <Block style={styles.infoRow}>
              <Text type='bold12' style={styles.infoLabel}>Nợ và tạm ứng:</Text>
              <Text type='bold12' style={styles.infoValue}>{employee.debt?.toLocaleString() || '0'}</Text>
            </Block>
            <Block style={styles.infoRow}>
              <Text type='bold12' style={styles.infoLabel}>Ghi chú:</Text>
              <Text type='bold12' style={[styles.infoValue, { flexWrap: 'wrap' }]}>{employee.note || '---'}</Text>
            </Block>
          </Block>
        </Block>
        <Block style={styles.detailActionsContainer}>
        <Button
          title="Lấy mã xác nhận"
          mode="contained"
          buttonClassName="bg-blua-600 px-5 rounded-md"
          textClassName="text-sm font-semibold"
          onTap={handleGetCode}
        />
          <Button
            title="Cập nhật"
            mode="contained"
            buttonClassName="bg-green-500 px-5 mr-2 rounded-md"
            textClassName="text-sm font-semibold"
            onTap={handleUpdate}
          />
          <Button
            title="Ngừng làm việc"
            mode="contained"
            buttonClassName="bg-red-600 px-5 rounded-md"
            textClassName="text-sm font-semibold"
            onTap={handleStopWork}
          />
        </Block>
      </Block>
    </ScrollView>
  );
};

// --- Styles cho Component Chi Tiết ---
const styles = StyleSheet.create({
  detailScrollView: {
    paddingBottom: 20,
  },
  detailContainer: {
    padding: 16,
    backgroundColor: '#fff',
  },
  detailTabContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    marginBottom: 16,
  },
  activeTab: {
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: '#3b82f6',
    marginRight: 16,
  },
  activeTabText: {
    color: '#3b82f6',
    fontWeight: '600',
    fontSize: 14,
  },
  detailInfoContainer: {
    flexDirection: 'row',
  },
  detailLeftColumn: {
    width: '40%',
    paddingRight: 10,
  },
  detailRightColumn: {
    width: '60%',
    paddingLeft: 10,
  },
  detailSeparator: {
    width: 1,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 0,
  },
  detailAvatar: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 8,
    marginBottom: 16,
    backgroundColor: '#e5e7eb',
  },
  infoRow: {
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 14,
    color: '#1f2937',
  },
  detailActionsContainer: {
    gap: 5,
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 10,
  },
});

export default EmployeeDetailView;