/**
 * Ví dụ Đường dẫn: src/screens/main/EmployeeManagement/tabs/components/CommissionSection.tsx
 */
import React from 'react';
import { TouchableOpacity, View, StyleSheet, Platform } from 'react-native';
import { Block, Text, TextField } from '@components';
import { colors, spacing } from '@themes';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import AntDesign from '@expo/vector-icons/AntDesign';
import {
    EmployeeFormData,
    CommissionTier,
    CommissionConditionData // Import type này để dùng trong component
} from '@screens/main/EmployeeManagement/types/EmployeeTypes';
import { ConfigSection } from './ConfigSection'; // Component cha chứa Switch và title

interface CommissionSectionProps {
  formData: Pick<EmployeeFormData, 'enableCommission' | 'commissionTiers'>;
  handleInputChange: (field: keyof EmployeeFormData, value: any) => void; // Cho switch bật/tắt
  onAddCommissionTier: () => void; // Thêm dòng hoa hồng mới
  onRemoveCommissionTier: (id: string) => void; // Xóa dòng hoa hồng
  onCommissionTierChange: (index: number, field: keyof CommissionTier, value: string | null) => void; // Cập nhật dữ liệu dòng
  styles?: any; // Styles chung từ cha (cho nút "+ Thêm mức hoa hồng")
  onSelectCommissionTable?: (index: number) => void; // Hàm để mở modal chọn/tạo Bảng HH
  commissionConditions?: CommissionConditionData[]; // Danh sách các Bảng HH đã có
}

export const CommissionSection: React.FC<CommissionSectionProps> = ({
  formData,
  handleInputChange,
  onAddCommissionTier,
  onRemoveCommissionTier,
  onCommissionTierChange, // Nhận hàm cập nhật từ EmployeeSalaryTab
  styles: externalStyles,
  onSelectCommissionTable, // Nhận hàm mở modal
  commissionConditions = [], // Nhận danh sách Bảng HH, mặc định là mảng rỗng
}) => {

  // --- Hàm tìm và trả về tên của Bảng HH dựa vào ID ---
  const getCommissionTableNameById = (id: string | null | undefined): string => {
     if (!id) return ''; // Nếu không có ID, trả về chuỗi rỗng
     // Tìm trong danh sách được truyền vào
     const foundCondition = commissionConditions.find(cond => cond.id === id);
     // Nếu tìm thấy, trả về tên, nếu không, trả về ID (để biết là có ID nhưng chưa có tên)
     return foundCondition?.name ?? `ID: ${id}`;
     // Hoặc: return foundCondition?.name ?? ''; // Nếu không muốn hiển thị ID khi không tìm thấy tên
  };

  return (
    <ConfigSection
      title="Hoa hồng"
      description="Thiết lập mức hoa hồng theo sản phẩm hoặc dịch vụ"
      switchValue={!!formData.enableCommission}
      switchFieldName='enableCommission'
      handleSwitchChange={handleInputChange} // Dùng hàm này cho Switch
      onSwitchToggle={(value) => { // Thêm dòng đầu tiên khi bật Switch nếu chưa có
        if (value && (!formData.commissionTiers || formData.commissionTiers.length === 0)) {
          onAddCommissionTier();
        }
      }}
    >
      {/* Block chứa nội dung chi tiết khi Switch bật */}
      <Block className="gap-y-4">
        {/* Block bao quanh bảng danh sách các bậc hoa hồng */}
        <Block className="mt-2 rounded-md border border-gray-200 bg-gray-50">
          {/* Header của bảng */}
          <Block className="min-h-10 flex-row items-center rounded-t-md border-b border-gray-200 bg-gray-100 px-3 py-2">
             <Text type="semiBold12" className="flex-[1.5] text-center text-gray-600">Loại hình HH</Text>
             <Text type="semiBold12" className="flex-1 mx-2 text-center text-gray-600">Doanh thu từ</Text>
             <Text type="semiBold12" className="flex-[1.5] text-center text-gray-600">Bảng hoa hồng</Text>
             {/* Khoảng trống cho nút xóa */}
             <View style={styles.headerActionSpacer} />
           </Block>

          {/* Lặp qua danh sách các bậc hoa hồng */}
          {(formData.commissionTiers || []).map((tier, index) => (
            <Block key={tier.id} className="min-h-11 flex-row items-center border-b border-gray-200 px-3 py-1 last:border-b-0">
              {/* Cột 1: Loại hình HH (TextField viền bao quanh) */}
              <Block className='mr-2 flex-[1.5]'>
                <TextField
                  placeholder="Nhập loại..."
                  value={tier.type || ''}
                  // Gọi hàm cập nhật khi text thay đổi
                  onChangeText={(text) => onCommissionTierChange(index, 'type', text)}
                  containerClassName="h-9 border border-gray-300 rounded"
                  className="px-2 text-xs"
                  // Input này có thể nhập liệu
                />
              </Block>
              {/* Cột 2: Doanh thu từ (TextField viền bao quanh, kiểu số) */}
              <Block className="mr-2 flex-1">
                <TextField
                  placeholder="Nhập số..."
                  value={tier.revenueThreshold || ''}
                  // Gọi hàm cập nhật khi text thay đổi
                  onChangeText={(text) => onCommissionTierChange(index, 'revenueThreshold', text)}
                  keyboardType="numeric" // Bàn phím số
                  containerClassName="h-9 border border-gray-300 rounded"
                  className="px-2 text-xs"
                   // Input này có thể nhập liệu
                />
              </Block>

              {/* --- Cột 3: Bảng hoa hồng (Hiển thị tên + Nút "+") --- */}
              <Block className="mr-1 flex-[1.5]">
                   {/* Container gạch chân */}
                   <Block className="flex-row items-end">
                       {/* Input hiển thị tên (không cho sửa) */}
                       <Block className="flex-1 mr-1">
                           <TextField
                               // Hiển thị tên lấy được từ hàm getCommissionTableNameById
                               value={getCommissionTableNameById(tier.commissionTableId)}
                               placeholder="Chọn bảng HH..." // Placeholder khi chưa có giá trị
                               containerClassName="border-b border-gray-300 px-0" // Style gạch chân
                               className="bg-transparent px-0 pb-1 text-xs text-gray-800" // Style text bên trong
                               style={styles.textFieldStyle} // Style chiều cao tối thiểu
                           />
                       </Block>
                       {/* Nút "+" để mở modal chọn/tạo */}
                       {onSelectCommissionTable && ( // Chỉ hiện nút nếu có hàm xử lý được truyền vào
                           <TouchableOpacity
                               // Gọi hàm mở modal, truyền index của dòng này
                               onPress={() => onSelectCommissionTable(index)}
                               style={[styles.iconWrapper, styles.plusIconAdjust]} // Style vị trí icon
                               hitSlop={styles.iconHitSlop} // Tăng vùng bấm
                           >
                               <AntDesign name="plus" size={18} color={colors.gray[600]} />
                           </TouchableOpacity>
                       )}
                   </Block>
              </Block>

              {/* Nút xóa dòng */}
              <TouchableOpacity onPress={() => onRemoveCommissionTier(tier.id)} style={styles.deleteButton}>
                <MaterialCommunityIcons name="delete-outline" size={18} color={colors.red[500]} />
              </TouchableOpacity>
            </Block>
          ))}

          {/* Nút "+ Thêm mức hoa hồng" ở cuối */}
          <TouchableOpacity onPress={onAddCommissionTier} style={[externalStyles?.addButton, styles.localAddButton]}>
            <Text type='bold12' style={[externalStyles?.addButtonText, styles.localAddButtonText]}>+ Thêm mức hoa hồng</Text>
          </TouchableOpacity>
        </Block>
      </Block>
    </ConfigSection>
  );
};

// --- StyleSheet NỘI BỘ ---
const styles = StyleSheet.create({
    // Style cho input hiển thị tên Bảng HH (gạch chân)
    textFieldStyle: {
       minHeight: 35, // Đảm bảo đủ cao
    },
    // Style chung cho vùng chứa icon "+"
    iconWrapper: {
        paddingHorizontal: 4, // Padding ngang
    },
    // Style căn chỉnh icon "+" thẳng hàng với gạch chân input
    plusIconAdjust: {
        height: 36, // Cao hơn minHeight của input một chút
        justifyContent: 'flex-end', // Đẩy icon xuống dưới
        paddingBottom: Platform.OS === 'ios' ? 6 : 7, // Điều chỉnh cho thẳng hàng
    },
    // Tăng vùng bấm cho icon "+"
    iconHitSlop: { top: 10, bottom: 10, left: 5, right: 5 },
    // Style cho nút xóa dòng
    deleteButton: {
        width: 32, // Chiều rộng cố định bằng khoảng trống header
        height: 36, // Chiều cao bằng icon "+" để căn giữa dễ hơn
        alignItems: 'center',
        justifyContent: 'center', // Căn giữa icon xóa
    },
     // Khoảng trống ở header tương ứng với nút xóa
    headerActionSpacer: {
        width: 32, // Bằng chiều rộng nút xóa
    },
    // Style cho nút "+ Thêm mức hoa hồng" ở cuối (nếu không dùng style từ cha)
    localAddButton: {
        borderWidth: 1,
        borderColor: colors.blue[500],
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 5,
        marginVertical: spacing.iv, // Margin trên dưới
        marginHorizontal: spacing.iv, // Margin trái phải
        alignItems: 'center',
        borderStyle: 'dashed',
    },
    localAddButtonText: {
        color: colors.blue[500],
        fontSize: 13,
        fontWeight: '500',
    }
});