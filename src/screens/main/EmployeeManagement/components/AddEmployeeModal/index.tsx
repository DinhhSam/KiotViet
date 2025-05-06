import React, { useState } from 'react';
import { TouchableOpacity, StyleSheet, View, Alert } from 'react-native'; // Thêm Alert để thông báo
import AntDesign from '@expo/vector-icons/AntDesign';
import * as ImagePicker from 'expo-image-picker';
import { Modal, Block, Text, Button } from '@components'; // Import components của bạn
import { colors } from '@themes'; // Import themes của bạn
// Đảm bảo đường dẫn import type đúng với cấu trúc dự án của bạn
import {
    EmployeeFormData,
    BonusTier,
    CommissionTier,
    AllowanceItem,
    DeductionItem
} from '../../types/EmployeeTypes'; // Điều chỉnh đường dẫn nếu cần
import { EmployeeInfoTab } from './EmployeeinfoTab'; // Import tab Thông tin
import { EmployeeSalaryTab } from './EmployeeSalaryTab'; // Import tab Thiết lập lương

// --- Định nghĩa Props cho Modal ---
interface AddEmployeeModalProps {
  isVisible: boolean; // Trạng thái hiển thị modal
  onClose: () => void; // Hàm được gọi khi đóng modal
  onSave: (employeeData: EmployeeFormData) => void; // Hàm được gọi khi lưu
}

// --- Component AddEmployeeModal ---
export const AddEmployeeModal: React.FC<AddEmployeeModalProps> = ({
  isVisible,
  onClose,
  onSave,
}) => {
  // State quản lý tab đang active
  const [activeTab, setActiveTab] = useState<'info' | 'salary'>('info');

  // State chính quản lý toàn bộ dữ liệu form
  const [formData, setFormData] = useState<EmployeeFormData>({
    // Giá trị khởi tạo cho tất cả các trường trong EmployeeFormData
    avatarUri: null,
    employeeCode: '',
    phoneNumber: '',
    fullName: '',
    salaryLevel: null,
    email: '',
    facebook: '',
    address: '',
    area: null,
    ward: null,
    birthday: null,
    gender: null,
    idCard: '',
    payingBranch: 'THANH TRUNG', // Giá trị mặc định ví dụ
    workingBranches: '',
    startDate: null,
    department: null,
    position: null,
    loginAccount: null,
    mobileDevice: '',
    note: '',
    salaryType: null,
    salaryTemplate: null,
    enableBonus: true,       // Mặc định bật Thưởng
    enableCommission: true,  // Mặc định bật Hoa hồng
    enableAllowances: true,  // Mặc định bật Phụ cấp
    enableDeductions: true,  // Mặc định bật Giảm trừ
    bonusType: null,
    bonusCalculationMethod: null,
    bonusTiers: [ // Có 1 dòng ban đầu nếu enableBonus=true
        { id: Date.now().toString() + '_bonus_initial', type: null, revenueThreshold: '', bonusRate: '' }
    ],
    commissionTiers: [ // Có 1 dòng ban đầu nếu enableCommission=true
        { id: Date.now().toString() + '_comm_initial', type: null, revenueThreshold: '', commissionTableId: null }
    ],
    allowances: [ // Có 1 dòng ban đầu nếu enableAllowances=true
        { id: Date.now().toString() + '_allow_initial', name: '', amount: '' }
    ],
    deductions: [ // Có 1 dòng ban đầu nếu enableDeductions=true
        { id: Date.now().toString() + '_deduct_initial', name: '', amount: '' }
    ],
    applyPersonalIncomeTax: false,
    bankName: null,
    bankBranch: null,
    accountHolderName: null,
    accountNumber: null,
    debt: 0,
  });

  // State riêng cho URI ảnh đại diện (vì nó không trực tiếp lưu trong formData ban đầu)
  const [avatarUri, setAvatarUri] = useState<string | null>(null);

  // --- Hàm xử lý chung cho các thay đổi input đơn giản ---
  const handleInputChange = (field: keyof EmployeeFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // --- Hàm xử lý chọn ảnh ---
  const handleChoosePhoto = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Quyền truy cập','Bạn cần cấp quyền truy cập thư viện ảnh!'); // Dùng Alert thay vì alert
      return;
    }
    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!pickerResult.canceled && pickerResult.assets && pickerResult.assets.length > 0) {
      setAvatarUri(pickerResult.assets[0].uri); // Cập nhật state avatarUri riêng
      // Không cần cập nhật formData.avatarUri ở đây, sẽ gộp khi lưu
    }
  };

  // --- Hàm xử lý khi nhấn nút Lưu ---
  const handleSavePress = () => {
    // Kiểm tra các trường bắt buộc (ví dụ)
    if (!formData.fullName.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập Tên nhân viên.');
      setActiveTab('info'); // Chuyển về tab Thông tin
      return;
    }
    if (!formData.phoneNumber.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập Số điện thoại.');
      setActiveTab('info'); // Chuyển về tab Thông tin
      return;
    }
    // Gộp avatarUri vào dữ liệu cuối cùng trước khi lưu
    const finalData: EmployeeFormData = {
      ...formData,
      avatarUri: avatarUri, // Gán giá trị từ state avatarUri
    };
    console.log("Dữ liệu chuẩn bị lưu:", JSON.stringify(finalData, null, 2)); // Log dữ liệu trước khi gửi đi
    onSave(finalData); // Gọi prop onSave được truyền từ cha
  };

  // --- === XỬ LÝ BẬC THƯỞNG (BONUS TIER) === ---
  const handleAddBonusTier = () => {
    setFormData((prev) => {
      const newTierId = Date.now().toString() + `_bonus_${(prev.bonusTiers || []).length}`;
      const newTier: BonusTier = { id: newTierId, type: null, revenueThreshold: '', bonusRate: '' };
      return { ...prev, bonusTiers: [...(prev.bonusTiers || []), newTier] };
    });
  };
  const handleRemoveBonusTier = (idToRemove: string) => {
    setFormData((prev) => ({ ...prev, bonusTiers: (prev.bonusTiers || []).filter((tier) => tier.id !== idToRemove) }));
  };
  const handleBonusTierChange = (index: number, field: keyof BonusTier, value: string) => {
    setFormData(prev => ({
        ...prev,
        bonusTiers: (prev.bonusTiers || []).map((tier, i) => {
            if (i === index) {
                // Trả về một object MỚI chỉ cho tier được thay đổi
                return { ...tier, [field]: value };
            }
            // Giữ nguyên các tier khác
            return tier;
        })
    }));
  };

  // --- === XỬ LÝ BẬC HOA HỒNG (COMMISSION TIER) === ---
  const handleAddCommissionTier = () => {
      setFormData(prev => {
          const newTierId = Date.now().toString() + `_comm_${(prev.commissionTiers || []).length}`;
          const newTier: CommissionTier = { id: newTierId, type: null, revenueThreshold: '', commissionTableId: null };
          return { ...prev, commissionTiers: [...(prev.commissionTiers || []), newTier] };
      });
  };
  const handleRemoveCommissionTier = (idToRemove: string) => {
      setFormData(prev => ({ ...prev, commissionTiers: (prev.commissionTiers || []).filter(tier => tier.id !== idToRemove) }));
  };
  const handleCommissionTierChange = (index: number, field: keyof CommissionTier, value: string) => {
    setFormData(prev => ({
        ...prev,
        commissionTiers: (prev.commissionTiers || []).map((tier, i) => {
            if (i === index) {
                return { ...tier, [field]: value };
            }
            return tier;
        })
    }));
};

  // --- === XỬ LÝ PHỤ CẤP (ALLOWANCE) === ---
  const handleAddAllowance = () => {
      setFormData(prev => {
          const newItemId = Date.now().toString() + `_allow_${(prev.allowances || []).length}`;
          const newItem: AllowanceItem = { id: newItemId, name: '', amount: '' };
          return { ...prev, allowances: [...(prev.allowances || []), newItem] };
      });
  };
  const handleRemoveAllowance = (idToRemove: string) => {
      setFormData(prev => ({ ...prev, allowances: (prev.allowances || []).filter(item => item.id !== idToRemove) }));
  };
  const handleAllowanceChange = (index: number, field: keyof AllowanceItem, value: string) => {
    setFormData(prev => ({
        ...prev,
        allowances: (prev.allowances || []).map((item, i) => {
            if (i === index) {
                return { ...item, [field]: value };
            }
            return item;
        })
    }));
};

  // --- === XỬ LÝ GIẢM TRỪ (DEDUCTION) === ---
  const handleAddDeduction = () => {
      setFormData(prev => {
          const newItemId = Date.now().toString() + `_deduct_${(prev.deductions || []).length}`;
          const newItem: DeductionItem = { id: newItemId, name: '', amount: '' };
          return { ...prev, deductions: [...(prev.deductions || []), newItem] };
      });
  };
  const handleRemoveDeduction = (idToRemove: string) => {
      setFormData(prev => ({ ...prev, deductions: (prev.deductions || []).filter(item => item.id !== idToRemove) }));
  };
  const handleDeductionChange = (index: number, field: keyof DeductionItem, value: string) => {
    setFormData(prev => ({
        ...prev,
        deductions: (prev.deductions || []).map((item, i) => {
            if (i === index) {
                return { ...item, [field]: value };
            }
            return item;
        })
    }));
};

  // --- Phần Render của Component ---
  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose} // Đóng modal khi nhấn ra ngoài
      position="top" // Hiển thị modal từ trên xuống (có thể đổi 'center', 'bottom')
      containerStyle={styles.modalContainerStyle} // Style cho vị trí modal
    >
        {/* Nội dung chính của Modal */}
        <Block className="flex flex-col overflow-hidden rounded-lg bg-white shadow-lg" style={styles.modalContent}>
            {/* Header */}
            <Block className="flex-row items-center justify-between border-b border-gray-200 p-4">
                <Text type="semiBold16" className="text-lg text-gray-800">
                    Thêm mới nhân viên
                </Text>
                <TouchableOpacity onPress={onClose}>
                    <AntDesign name="close" size={20} color="#6B7280" />
                </TouchableOpacity>
            </Block>

            {/* Thanh Tabs */}
            <Block className="flex-row border-b border-gray-200">
                {/* Tab Thông tin */}
                <TouchableOpacity
                    onPress={() => setActiveTab('info')}
                    style={[styles.tabButton, activeTab === 'info' && styles.activeTabIndicator]}
                >
                    <Text type={activeTab === 'info' ? 'semiBold14' : 'medium14'} style={[styles.tabText, activeTab === 'info' && styles.activeTabText]}>
                        Thông tin
                    </Text>
                </TouchableOpacity>
                {/* Tab Thiết lập lương */}
                <TouchableOpacity
                    onPress={() => setActiveTab('salary')}
                    style={[styles.tabButton, activeTab === 'salary' && styles.activeTabIndicator]}
                >
                    <Text type={activeTab === 'salary' ? 'semiBold14' : 'medium14'} style={[styles.tabText, activeTab === 'salary' && styles.activeTabText]}>
                        Thiết lập lương
                    </Text>
                </TouchableOpacity>
            </Block>

            {/* Nội dung Tab (sử dụng flex-1 để chiếm không gian còn lại) */}
            <Block className="flex-1">
                {activeTab === 'info' ? (
                    <EmployeeInfoTab
                        formData={formData}
                        handleInputChange={handleInputChange}
                        avatarUri={avatarUri}
                        handleChoosePhoto={handleChoosePhoto}
                    />
                ) : (
                    <EmployeeSalaryTab
                        formData={formData}
                        handleInputChange={handleInputChange}
                        // Truyền tất cả các hàm xử lý cần thiết xuống
                        onAddBonusTier={handleAddBonusTier}
                        onRemoveBonusTier={handleRemoveBonusTier}
                        onBonusTierChange={handleBonusTierChange}
                        onAddCommissionTier={handleAddCommissionTier}
                        onRemoveCommissionTier={handleRemoveCommissionTier}
                        onCommissionTierChange={handleCommissionTierChange}
                        onAddAllowance={handleAddAllowance}
                        onRemoveAllowance={handleRemoveAllowance}
                        onAllowanceChange={handleAllowanceChange}
                        onAddDeduction={handleAddDeduction}
                        onRemoveDeduction={handleRemoveDeduction}
                        onDeductionChange={handleDeductionChange}
                    />
                )}
            </Block>

            {/* Footer: Các nút Bỏ qua và Lưu */}
            <Block className="flex-row justify-end gap-x-3 border-t border-gray-200 p-4">
                <Button
                    mode="outlined"
                    title="Bỏ qua"
                    onTap={onClose} // Gọi hàm đóng modal
                    buttonClassName="px-5 border-gray-400 h-10"
                    textClassName="text-sm text-gray-700"
                />
                <Button
                    mode="contained"
                    title="Lưu"
                    onTap={handleSavePress} // Gọi hàm lưu
                    buttonClassName="px-5 bg-blue-600 h-10"
                    textClassName="text-sm"
                />
            </Block>
        </Block>
    </Modal>
  );
};

// --- StyleSheet ---
const styles = StyleSheet.create({
  modalContainerStyle: {
    justifyContent: 'flex-start', // Đẩy modal lên trên
    paddingTop: 50, // Khoảng cách từ top màn hình
    alignItems: 'center', // Căn giữa modal theo chiều ngang
  },
  modalContent: {
    width: '95%', // Chiều rộng modal
    maxHeight: '90%', // Chiều cao tối đa, tránh tràn màn hình
    backgroundColor: 'white', // Nền trắng cho nội dung
  },
  tabButton: {
    flex: 1, // Chia đều không gian cho các tab
    paddingVertical: 12,
    alignItems: 'center', // Căn giữa text trong tab
  },
  activeTabIndicator: {
    borderBottomWidth: 2, // Đường gạch dưới cho tab active
    borderBottomColor: colors.blue[500], // Màu xanh cho đường gạch
  },
  tabText: {
    color: '#6B7280', // Màu chữ tab không active
    fontSize: 14,
  },
  activeTabText: {
      color: colors.blue[500], // Màu chữ tab active
  },
});

export default AddEmployeeModal;