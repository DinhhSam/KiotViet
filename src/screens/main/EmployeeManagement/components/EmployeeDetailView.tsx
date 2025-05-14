import React, { useState } from 'react';
import { ScrollView, StyleSheet, Alert } from 'react-native';
import { Block, Text, Image, Button } from '@components';
import EmployeeService from 'firebase/service/employeeService';
import { Employee } from 'firebase/types/employee';
import { AddEmployeeModal } from './AddEmployeeModal';
import { EmployeeFormData } from '../types/EmployeeTypes';
import { useAppSelector } from '@hooks';

interface EmployeeDetailViewProps {
  employee: any;
  onClose?: () => void;
  onUpdate?: (updatedEmployee: Employee) => void;
}

export const EmployeeDetailView: React.FC<EmployeeDetailViewProps> = ({ employee, onClose, onUpdate }) => {
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch;

  const handleUpdateEmployee = async (updatedEmployee: Employee & { id: string }) => {
    setIsUploading(true);
    try {
      if (onUpdate) {
        onUpdate(updatedEmployee);
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleStopWork = async () => {
    if (!user || !branchId) {
      Alert.alert('Lỗi', 'Không tìm thấy thông tin chi nhánh hoặc người dùng.');
      return;
    }

    try {
      await EmployeeService.updateEmployeeOnFirestore(
        employee.employeeCode,
        { status: false },
        user.id || user.name || 'admin',
        branchId
      );
      if (onUpdate) {
        onUpdate({ ...employee, status: false });
      }
      Alert.alert('Thành công', `Đã cập nhật trạng thái ngừng làm việc cho ${employee.name}`);
    } catch (error: any) {
      console.error('Error stopping work:', error);
      Alert.alert(
        'Lỗi',
        error?.code === 'BRANCH_NOT_EXIST'
          ? 'Chi nhánh không tồn tại.'
          : 'Không thể cập nhật trạng thái. Vui lòng thử lại.'
      );
    }
  };

  const handleGetCode = () => {
    Alert.alert('Thông báo', 'Lấy mã xác nhận');
  };

  return (
    <>
      <ScrollView contentContainerStyle={styles.detailScrollView}>
        <Block style={styles.detailContainer}>
          <Block style={styles.detailTabContainer}>
            <Block style={styles.activeTab}>
              <Text type="bold12" style={styles.activeTabText}>Thông tin</Text>
            </Block>
          </Block>
          <Block style={styles.detailInfoContainer}>
            <Block style={styles.detailLeftColumn}>
              <Image
                source={{ uri: employee.avatarUrl || 'https://via.placeholder.com/150' }}
                style={styles.detailAvatar}
                resizeMode="cover"
              />
              <Block style={styles.infoRow}>
                <Text type="bold12" style={styles.infoLabel}>Mã nhân viên:</Text>
                <Text type="bold12" style={styles.infoValue}>{employee.employeeCode}</Text>
              </Block>
              <Block style={styles.infoRow}>
                <Text type="bold12" style={styles.infoLabel}>Tên nhân viên:</Text>
                <Text type="bold12" style={styles.infoValue}>{employee.name}</Text>
              </Block>
              <Block style={styles.infoRow}>
                <Text type="bold12" style={styles.infoLabel}>Ngày sinh:</Text>
                <Text type="bold12" style={styles.infoValue}>{employee.birthday || '---'}</Text>
              </Block>
              <Block style={styles.infoRow}>
                <Text type="bold12" style={styles.infoLabel}>Giới tính:</Text>
                <Text type="bold12" style={styles.infoValue}>{employee.gender || '---'}</Text>
              </Block>
              <Block style={styles.infoRow}>
                <Text type="bold12" style={styles.infoLabel}>Số CMND/CCCD:</Text>
                <Text type="bold12" style={styles.infoValue}>{employee.idCard || '---'}</Text>
              </Block>
              <Block style={styles.infoRow}>
                <Text type="bold12" style={styles.infoLabel}>Phòng ban:</Text>
                <Text type="bold12" style={styles.infoValue}>{employee.department || '---'}</Text>
              </Block>
              <Block style={styles.infoRow}>
                <Text type="bold12" style={styles.infoLabel}>Chức danh:</Text>
                <Text type="bold12" style={styles.infoValue}>{employee.position || '---'}</Text>
              </Block>
            </Block>
            <Block style={styles.detailSeparator} />
            <Block style={styles.detailRightColumn}>
              <Block style={styles.infoRow}>
                <Text type="bold12" style={styles.infoLabel}>Ngày vào làm:</Text>
                <Text type="bold12" style={styles.infoValue}>{employee.startDate || '---'}</Text>
              </Block>
              <Block style={styles.infoRow}>
                <Text type="bold12" style={styles.infoLabel}>Chi nhánh trả lương:</Text>
                <Text type="bold12" style={styles.infoValue}>{employee.salaryBranch || '---'}</Text>
              </Block>
              <Block style={styles.infoRow}>
                <Text type="bold12" style={styles.infoLabel}>Chi nhánh làm việc:</Text>
                <Text type="bold12" style={styles.infoValue}>{employee.workingBranches?.join(', ') || '---'}</Text>
              </Block>
              <Block style={styles.infoRow}>
                <Text type="bold12" style={styles.infoLabel}>Số điện thoại:</Text>
                <Text type="bold12" style={styles.infoValue}>{employee.phone || '---'}</Text>
              </Block>
              <Block style={styles.infoRow}>
                <Text type="bold12" style={styles.infoLabel}>Email:</Text>
                <Text type="bold12" style={styles.infoValue}>{employee.email || '---'}</Text>
              </Block>
              <Block style={styles.infoRow}>
                <Text type="bold12" style={styles.infoLabel}>Facebook:</Text>
                <Text type="bold12" style={styles.infoValue}>{employee.facebook || '---'}</Text>
              </Block>
              <Block style={styles.infoRow}>
                <Text type="bold12" style={styles.infoLabel}>Địa chỉ:</Text>
                <Text type="bold12" style={[styles.infoValue, { flexWrap: 'wrap' }]}>{employee.address || '---'}</Text>
              </Block>
              <Block style={styles.infoRow}>
                <Text type="bold12" style={styles.infoLabel}>Thiết bị di động:</Text>
                <Text type="bold12" style={styles.infoValue}>{employee.mobileDevice || '---'}</Text>
              </Block>
              <Block style={styles.infoRow}>
                <Text type="bold12" style={styles.infoLabel}>Ghi chú:</Text>
                <Text type="bold12" style={[styles.infoValue, { flexWrap: 'wrap' }]}>{employee.note || '---'}</Text>
              </Block>
            </Block>
          </Block>
          <Block style={styles.detailActionsContainer}>
            <Button
              title="Lấy mã xác nhận"
              mode="contained"
              buttonClassName="bg-blue-600 px-5 rounded-md"
              textClassName="text-sm font-semibold"
              onTap={handleGetCode}
            />
            <Button
              title="Cập nhật"
              mode="contained"
              buttonClassName="bg-green-500 px-5 mr-2 rounded-md"
              textClassName="text-sm font-semibold"
              onTap={() => {
                console.log('Opening edit modal');
                setIsEditModalVisible(true);
              }}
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

      <AddEmployeeModal
        isVisible={isEditModalVisible}
        onClose={() => {
          console.log('Closing edit modal');
          setIsEditModalVisible(false);
        }}
        onSuccess={handleUpdateEmployee}
        initialData={{
          avatarUri: employee.avatarUrl || null,
          employeeCode: employee.id || '',
          phoneNumber: employee.phone || '',
          fullName: employee.name || '',
          salaryLevel: null,
          email: employee.email || '',
          facebook: employee.facebook || '',
          address: employee.address || '',
          area: null,
          ward: null,
          birthday: employee.birthday || null,
          gender: employee.gender || null,
          idCard: employee.idCard || '',
          payingBranch: employee.salaryBranch || 'THANH TRUNG',
          workingBranches: employee.workingBranches?.[0] || '',
          startDate: employee.startDate || null,
          department: employee.department || null,
          position: employee.position || null,
          loginAccount: null,
          mobileDevice: employee.mobileDevice || '',
          note: employee.note || '',
          salaryType: null,
          salaryTemplate: null,
          enableBonus: true,
          enableCommission: true,
          enableAllowances: true,
          enableDeductions: true,
          bonusType: null,
          bonusCalculationMethod: null,
          bonusTiers: [],
          commissionTiers: [],
          allowances: [],
          deductions: [],
          applyPersonalIncomeTax: false,
          bankName: null,
          bankBranch: null,
          accountHolderName: null,
          accountNumber: null,
          debt: 0,
        }}
        isUploading={isUploading}
      />
    </>
  );
};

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
