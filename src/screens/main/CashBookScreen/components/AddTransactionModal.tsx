import React, { useState, useMemo, useEffect } from 'react';
import { TouchableOpacity, ScrollView, StyleSheet, Platform } from 'react-native';
import { Ionicons, AntDesign, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { Modal, Block, Text, CheckBox, Button, TextField } from '@components'; // Đảm bảo đường dẫn đúng
import { colors, spacing } from '@themes'; // Đảm bảo đường dẫn đúng
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { AddTransactionCategoryModal } from './AddTransactionCategoryModal'; // Điều chỉnh đường dẫn nếu cần
import { AddPartnerModal, PartnerData } from './AddPartnerModal'; 

interface AddTransactionModalProps {
  isVisible: boolean;
  onClose: () => void;
  type: 'receipt' | 'payment';
}

// Hàm helper để parse chuỗi dd/MM/yyyy HH:mm thành Date
const parseDateTimeString = (dateTimeString: string): Date => {
    try {
        const parts = dateTimeString.split(' ');
        const dateParts = parts[0].split('/');
        const timeParts = parts[1].split(':');
        const year = parseInt(dateParts[2], 10);
        const month = parseInt(dateParts[1], 10) - 1;
        const day = parseInt(dateParts[0], 10);
        const hours = parseInt(timeParts[0], 10);
        const minutes = parseInt(timeParts[1], 10);
        const date = new Date(year, month, day, hours, minutes);
        if (isNaN(date.getTime())) { throw new Error("Invalid Date"); }
        return date;
    } catch (e) {
        console.warn("Lỗi parse ngày giờ, dùng ngày giờ hiện tại:", dateTimeString, e);
        return new Date();
    }
};

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({
  isVisible,
  onClose,
  type,
}) => {
  // --- Xác định các giá trị động dựa trên type ---
  const isReceipt = type === 'receipt';
  const modalTitle = isReceipt ? 'Lập phiếu thu (tiền mặt)' : 'Lập phiếu chi (tiền mặt)';
  const codeLabel = 'Mã phiếu';
  const codePlaceholder = 'Mã phiếu tự động';
  const typeLabel = isReceipt ? 'Loại thu' : 'Loại chi';
  const typePlaceholder = isReceipt ? 'Nhập hoặc chọn loại thu' : 'Nhập hoặc chọn loại chi';
  const employeeLabel = isReceipt ? 'Nhân viên thu' : 'Nhân viên chi';
  const employeePlaceholder = '--Chọn nhân viên--';
  const partnerLabel = isReceipt ? 'Đối tượng nộp' : 'Đối tượng nhận';
  const partnerPlaceholder = '--Chọn đối tượng--';
  const partnerNameLabel = isReceipt ? 'Tên người nộp' : 'Tên người nhận';
  const partnerSearchPlaceholder = 'Tìm kiếm hoặc thêm mới...'; // Cập nhật placeholder
  const notesPlaceholder = 'Nhập ghi chú...';
  const saveButtonText = 'Lưu';
  const saveAndPrintButtonText = 'Lưu & In';
  const cancelButtonText = 'Bỏ qua';

  // --- State ---
  const [code, setCode] = useState('');
  const [transactionType, setTransactionType] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [employee, setEmployee] = useState<string | null>(null);
  const [partnerType, setPartnerType] = useState<string | null>(''); // Mặc định rỗng cho TextField
  const [partnerName, setPartnerName] = useState('');
  const [notes, setNotes] = useState('');
  const [isAccountingChecked, setIsAccountingChecked] = useState(true);

  // State cho các modal con
  const [isAddCategoryModalVisible, setAddCategoryModalVisible] = useState(false);
  const [isAddPartnerModalVisible, setAddPartnerModalVisible] = useState(false);

  //  DATE/TIME PICKER
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const formattedDateTime = useMemo(() => {
      const day = String(selectedDate.getDate()).padStart(2, '0');
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const year = selectedDate.getFullYear();
      const hours = String(selectedDate.getHours()).padStart(2, '0');
      const minutes = String(selectedDate.getMinutes()).padStart(2, '0');
      return `${day}/${month}/${year} ${hours}:${minutes}`;
  }, [selectedDate]);

  // --- Hàm xử lý cho Modal Thêm Loại Thu/Chi ---
  const handleAddTransactionType = () => {
    setAddCategoryModalVisible(true);
  };

  const handleSaveTransactionCategory = (categoryName: string, description: string, isAccounting: boolean) => {
    console.log('New Category Saved in Main Modal:', { categoryName, description, isAccounting });
    setTransactionType(categoryName);
    setAddCategoryModalVisible(false);
    // TODO: Gọi API lưu category mới nếu cần
  };

  // --- Hàm xử lý cho Modal Thêm Người Nộp/Nhận ---
  const handleAddPartner = () => {
    setAddPartnerModalVisible(true);
  };

  const handleSavePartner = (partnerData: PartnerData) => {
    console.log('New Partner Saved in Main Modal:', partnerData);
    setPartnerName(partnerData.name); // Cập nhật tên vào trường "Tên người nộp"
    // Có thể bạn muốn set partnerType thành 'Khác' hoặc một giá trị cụ thể sau khi thêm
    // setPartnerType('Khác'); // Ví dụ
    setAddPartnerModalVisible(false);
    // TODO: Gọi API lưu partner mới nếu cần
  };

  // --- Các hàm xử lý khác ---
  const handleShowInfo = () => console.log('Hiển thị thông tin hạch toán');
  const handleSave = () => {
    console.log(`Lưu phiếu ${isReceipt ? 'thu' : 'chi'}`);
    console.log({
        code,
        dateTime: formattedDateTime,
        transactionType,
        amount,
        employee,
        partnerType,
        partnerName,
        notes,
        isAccountingChecked
    });
    onClose();
  };
  const handleSaveAndPrint = () => {
    console.log(`Lưu và In phiếu ${isReceipt ? 'thu' : 'chi'}`);
    // Tương tự handleSave, sau đó thực hiện in
    onClose();
  };

  // PICKER
  const onChangeDateTime = (event: DateTimePickerEvent, date?: Date) => {
      const currentDate = date || selectedDate;
      if (Platform.OS === 'android') {
          setShowDatePicker(false);
          setShowTimePicker(false);
      }
      if (event.type === 'set' && date) {
          setSelectedDate(currentDate);
      }
  };

  const showMode = (currentMode: 'date' | 'time') => {
      if (currentMode === 'date') {
          setShowTimePicker(false); setShowDatePicker(true);
      } else {
          setShowDatePicker(false); setShowTimePicker(true);
      }
  };
  const showDatepicker = () => { showMode('date'); };
  const showTimepicker = () => { showMode('time'); };

  // Reset form khi modal đóng hoặc type thay đổi (nếu cần)
  // useEffect(() => {
  //   if (!isVisible) {
  //     // Reset các state về giá trị ban đầu
  //     setCode('');
  //     setTransactionType(null);
  //     // ... các state khác
  //   }
  // }, [isVisible]);


  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      position="top"
      containerStyle={styles.modalContainer}

    >
      <Block className="bg-white rounded-lg shadow-lg flex-1 max-h-[90vh] w-full">
        {/* Header */}
        <Block className="flex-row items-center justify-between p-4 border-b border-gray-200">
          <Text type="semiBold16" className="text-gray-800">{modalTitle}</Text>
          <TouchableOpacity onPress={onClose}><Ionicons name="close" size={24} color="#6B7280" /></TouchableOpacity>
        </Block>

        {/* Form Content */}
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Mã phiếu */}
          <Block className="mb-4">
            <Text type="regular14" className="text-gray-600 mb-1">{codeLabel}</Text>
            <TextField
              placeholder={codePlaceholder}
              value={code}
              onChangeText={setCode}
              className="text-black"
              containerClassName="border-b border-green-500 h-10" // Viền xanh
            />
          </Block>

          {/* Thời gian */}
          <Block className="mb-4">
            <Text type="regular14" className="text-gray-600 mb-1">Thời gian</Text>
            <TouchableOpacity
              onPress={showDatepicker}
              className="flex-row items-center justify-between border-b border-gray-200 h-10"
            >
              <Text type="regular14" className="text-black py-2">{formattedDateTime}</Text>
              <Block className="flex-row items-center gap-3">
                <TouchableOpacity onPress={showDatepicker}>
                  <MaterialCommunityIcons name="calendar-month-outline" size={22} color={colors.black} />
                </TouchableOpacity>
                <TouchableOpacity onPress={showTimepicker}>
                  <MaterialCommunityIcons name="clock-time-four-outline" size={22} color={colors.black} />
                </TouchableOpacity>
              </Block>
            </TouchableOpacity>
          </Block>

          {/* Loại thu/chi */}
          <Block className="mb-4">
            <Block className="flex-row justify-between items-center mb-1">
              <Text type="regular14" className="text-gray-600">{typeLabel}</Text>
              <TouchableOpacity onPress={handleAddTransactionType} className="p-1">
                 <AntDesign name="plus" size={20} color={colors.primary} />
              </TouchableOpacity>
            </Block>
            <TextField
              placeholder={typePlaceholder}
              value={transactionType || ''}
              onChangeText={setTransactionType}
              className="text-black"
              containerClassName="border-b border-gray-200 h-10"
            />
          </Block>

          {/* Giá trị */}
          <Block className="mb-4">
            <Text type="regular14" className="text-gray-600 mb-1">Giá trị</Text>
            <TextField
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              className="text-black text-right" // Căn phải cho số tiền
              containerClassName="border-b border-gray-200 h-10"
            />
          </Block>

          {/* Nhân viên */}
          <Block className="mb-4">
            <Text type="regular14" className="text-gray-600 mb-1">{employeeLabel}</Text>
            <TextField // Hiện tại là TextField, nếu muốn dropdown thì phải thay đổi
              placeholder={employeePlaceholder}
              value={employee || ''}
              onChangeText={setEmployee}
              className="text-black"
              containerClassName="border-b border-gray-200 h-10"
            />
          </Block>

          {/* Đối tượng nộp/nhận */}
          <Block className="mb-4">
            <Text type="regular14" className="text-gray-600 mb-1">{partnerLabel}</Text>
            <TextField // Hiện tại là TextField, nếu muốn dropdown thì phải thay đổi
              placeholder={partnerPlaceholder}
              value={partnerType || ''}
              onChangeText={setPartnerType}
              className="text-black"
              containerClassName="border-b border-gray-200 h-10"
            />
          </Block>

          {/* Tên người nộp/nhận */}
          <Block className="mb-4">
            <Block className="flex-row justify-between items-center mb-1">
                <Text type="regular14" className="text-gray-600">{partnerNameLabel}</Text>
                <TouchableOpacity onPress={handleAddPartner} className="p-1">
                   <AntDesign name="plus" size={20} color={colors.primary} />
                </TouchableOpacity>
            </Block>
            <TextField
                placeholder={partnerSearchPlaceholder}
                value={partnerName}
                onChangeText={setPartnerName} // Người dùng vẫn có thể gõ trực tiếp
                leftIcon={<Ionicons name="search" size={20} color="#9CA3AF"/>} // Icon tìm kiếm
                containerClassName="border-b border-gray-200 h-10"
                className="text-black"
                inputAlignItems='center'
            />
          </Block>

          {/* Ghi chú */}
          <Block className="mb-4">
            <Text type="regular14" className="text-gray-600 mb-1">Ghi chú</Text>
            <TextField
                placeholder={notesPlaceholder}
                value={notes}
                onChangeText={setNotes}
                multiline
                // numberOfLines={2} // Có thể bỏ nếu muốn tự động giãn
                containerClassName="border-b border-gray-200 items-start pt-1" // items-start cho multiline
                className="text-black min-h-[40px] max-h-[80px] pb-1" // chiều cao tối thiểu và tối đa
                style={{ textAlignVertical: 'top' }}
                leftIcon={<Feather name="edit-3" size={18} color={colors.black} style={{ marginTop: 8, marginRight: spacing.xs }} />}
            />
          </Block>

          {/* Hạch toán */}
          <Block className="flex-row items-center mb-4">
              <CheckBox value={isAccountingChecked} onValueChange={setIsAccountingChecked} color={isAccountingChecked ? colors.primary : undefined}/>
              <Text type="regular14" className="text-black ml-2 mr-1">Hạch toán vào kết quả hoạt động kinh doanh</Text>
              <TouchableOpacity onPress={handleShowInfo}><AntDesign name="infocirlceo" size={16} color="#9CA3AF" /></TouchableOpacity>
          </Block>
        </ScrollView>

         {/* DateTime Pickers - đặt bên ngoài ScrollView để không bị conflict */}
         {showDatePicker && (
              <DateTimePicker
                  testID="datePicker" value={selectedDate} mode={'date'} is24Hour={true}
                  onChange={onChangeDateTime} display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              />
          )}
          {showTimePicker && (
              <DateTimePicker
                  testID="timePicker" value={selectedDate} mode={'time'} is24Hour={true}
                  onChange={onChangeDateTime} display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              />
          )}

        {/* Footer Buttons */}
        <Block className="flex-col items-stretch gap-2 p-4 border-t border-gray-200">
           <Button title={saveButtonText} onTap={handleSave} buttonClassName="bg-green-500" textClassName="text-white"/>
           <Button title={saveAndPrintButtonText} onTap={handleSaveAndPrint} buttonClassName="bg-green-500" textClassName="text-white"/>
           <Button title={cancelButtonText} onTap={onClose} buttonClassName="bg-gray-500" textClassName="text-white"/>
        </Block>
      </Block>

      {/* Add Transaction Category Modal */}
      <AddTransactionCategoryModal
        isVisible={isAddCategoryModalVisible}
        onClose={() => setAddCategoryModalVisible(false)}
        onSave={handleSaveTransactionCategory}
        type={type}
      />

      {/* Add Partner Modal */}
      <AddPartnerModal
        isVisible={isAddPartnerModalVisible}
        onClose={() => setAddPartnerModalVisible(false)}
        onSave={handleSavePartner}
        type={type}
      />
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    marginTop: 50,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.iv, 
  },
  scrollContent: {
      paddingHorizontal: spacing.iv, // Tăng padding cho nội dung scroll
      paddingTop: spacing.iv,
      paddingBottom: spacing.iv, // Thêm padding dưới để không bị nút che
  }
});