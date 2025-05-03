import React, { useState, useMemo, useEffect } from 'react';
import { TouchableOpacity, ScrollView, StyleSheet, Platform } from 'react-native'; 
import { Ionicons, AntDesign, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { Modal, Block, Text, CheckBox, Button, TextField } from '@components';
import { colors, spacing } from '@themes';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker'; 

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
  const typePlaceholder = isReceipt ? '--Chọn loại thu--' : '--Chọn loại chi--';
  const employeeLabel = isReceipt ? 'Nhân viên thu' : 'Nhân viên chi';
  const employeePlaceholder = '--Chọn nhân viên--';
  const partnerLabel = isReceipt ? 'Đối tượng nộp' : 'Đối tượng nhận';
  const partnerPlaceholder = '--Chọn đối tượng--';
  const partnerNameLabel = isReceipt ? 'Tên người nộp' : 'Tên người nhận';
  const partnerSearchPlaceholder = 'Tìm kiếm...'; 
  const notesPlaceholder = 'Nhập ghi chú...';
  const saveButtonText = 'Lưu';
  const saveAndPrintButtonText = 'Lưu & In';
  const cancelButtonText = 'Bỏ qua';

  // --- State ---
  const [code, setCode] = useState('');
  const [transactionType, setTransactionType] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [employee, setEmployee] = useState<string | null>(null);
  const [partnerType, setPartnerType] = useState<string | null>('Khác'); 
  const [partnerName, setPartnerName] = useState('');
  const [notes, setNotes] = useState('');
  const [isAccountingChecked, setIsAccountingChecked] = useState(true);

  //  DATE/TIME PICKER 
  const [selectedDate, setSelectedDate] = useState(new Date()); 
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  // chuoi ngay gio hien thi
  const formattedDateTime = useMemo(() => {
      const day = String(selectedDate.getDate()).padStart(2, '0');
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const year = selectedDate.getFullYear();
      const hours = String(selectedDate.getHours()).padStart(2, '0');
      const minutes = String(selectedDate.getMinutes()).padStart(2, '0');
      return `${day}/${month}/${year} ${hours}:${minutes}`;
  }, [selectedDate]);

  // --- Hàm xử lý ---
  const handleSelectTransactionType = () => console.log(`Mở chọn ${typeLabel}`);
  const handleAddTransactionType = () => console.log(`Thêm mới ${typeLabel}`);
  const handleSelectEmployee = () => console.log(`Mở chọn ${employeeLabel}`);
  const handleSelectPartnerType = () => console.log(`Mở chọn ${partnerLabel}`);
  const handleAddPartner = () => console.log(`Thêm mới ${partnerLabel}`);
  const handleShowInfo = () => console.log('Hiển thị thông tin hạch toán');
  const handleSave = () => { console.log(`Lưu phiếu ${isReceipt ? 'thu' : 'chi'}`); onClose(); };
  const handleSaveAndPrint = () => { console.log(`Lưu và In phiếu ${isReceipt ? 'thu' : 'chi'}`); onClose(); };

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
          setShowTimePicker(false);
          setShowDatePicker(true);
      } else {
          setShowDatePicker(false);
          setShowTimePicker(true);
      }
  };

  const showDatepicker = () => { showMode('date'); };
  const showTimepicker = () => { showMode('time'); };

  // --- Hàm render Dropdown ---
  const renderDropdownField = (label: string, value: string | null, placeholder: string, onSelectPress: () => void, onAddPress?: () => void, useGreenBorder: boolean = false) => (
     <Block className="mb-4">
          <Text type="regular14" className="text-gray-600 mb-1">{label}</Text>
          <TouchableOpacity
            onPress={onSelectPress}
            className={`flex-row items-center justify-between border-b ${useGreenBorder && value ? 'border-green-500' : 'border-gray-200'} h-10`} 
          >
            <Text type="regular14" className={`py-2 ${value ? 'text-black' : 'text-gray-400'}`}>
              {value || placeholder}
            </Text>
            <Block className="flex-row items-center">
                <AntDesign name="down" size={16} color={colors.black} />
                {onAddPress && (
                    <TouchableOpacity onPress={onAddPress} className="ml-3 pl-3 border-l border-gray-200 self-stretch justify-center">
                        <AntDesign name="plus" size={20} color={colors.primary} />
                    </TouchableOpacity>
                )}
            </Block>
          </TouchableOpacity>
        </Block>
  );

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      position="center"
      containerStyle={styles.modalContainer}
    >
      <Block className="bg-white rounded-lg shadow-lg flex-1 max-h-[90vh] w-full">
        {/* Header */}
        <Block className="flex-row items-center justify-between p-4 border-b border-gray-200">
          <Text type="semiBold16" className="text-gray-800">{modalTitle}</Text>
          <TouchableOpacity onPress={onClose}><Ionicons name="close" size={24} color="#6B7280" /></TouchableOpacity>
        </Block>

        {/* Form Content */}
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {/* Mã phiếu */}
          <Block className="mb-4">
            <Text type="regular14" className="text-gray-600 mb-1">{codeLabel}</Text>
            <TextField
              placeholder={codePlaceholder}
              value={code}
              onChangeText={setCode}
              className="text-black"
              containerClassName="border-b border-green-500 h-10"
            />
          </Block>

          {/* Thời gian - SỬA LẠI */}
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
          {renderDropdownField(typeLabel, transactionType, typePlaceholder, handleSelectTransactionType, handleAddTransactionType)}

          {/* Giá trị */}
          <Block className="mb-4">
            <Text type="regular14" className="text-gray-600 mb-1">Giá trị</Text>
            <TextField
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              className="text-black text-right"
              containerClassName="border-b border-gray-200 h-10"
            />
          </Block>

          {/* Nhân viên */}
          {renderDropdownField(employeeLabel, employee, employeePlaceholder, handleSelectEmployee, undefined, true)}

          {/* Đối tượng nộp/nhận */}
          {renderDropdownField(partnerLabel, partnerType, partnerPlaceholder, handleSelectPartnerType, undefined, true)}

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
                onChangeText={setPartnerName}
                leftIcon={<Ionicons name="search" size={20} color="#9CA3AF"/>}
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
                containerClassName="border-b border-gray-200 items-start"
                className="text-black h-10 pt-2 pb-1" 
                style={{ textAlignVertical: 'top' }}
                leftIcon={<Feather name="edit-3" size={18} color={colors.black} style={{ marginTop: 8 }} />} // Icon bút chì
            />
          </Block>

          {/* Hạch toán */}
          <Block className="flex-row items-center mb-4">
              <CheckBox value={isAccountingChecked} onValueChange={setIsAccountingChecked} color={isAccountingChecked ? colors.primary : undefined}/>
              <Text type="regular14" className="text-black ml-2 mr-1">Hạch toán vào kết quả hoạt động kinh doanh</Text>
              <TouchableOpacity onPress={handleShowInfo}><AntDesign name="infocirlceo" size={16} color="#9CA3AF" /></TouchableOpacity>
          </Block>
        </ScrollView>

         {/* <<< ĐẶT PICKER Ở NGOÀI SCROLLVIEW >>> */}
         {showDatePicker && (
              <DateTimePicker
                  testID="datePicker"
                  value={selectedDate}
                  mode={'date'}
                  is24Hour={true}
                  onChange={onChangeDateTime}
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              />
          )}
          {showTimePicker && (
              <DateTimePicker
                  testID="timePicker"
                  value={selectedDate}
                  mode={'time'}
                  is24Hour={true}
                  onChange={onChangeDateTime}
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              />
          )}

        {/* Footer Buttons */}
        <Block className="flex-col items-stretch gap-2 p-4 border-t border-gray-200">
           <Button title={saveButtonText} onTap={handleSave} buttonClassName="bg-green-500" textClassName="text-white"/>
           <Button title={saveAndPrintButtonText} onTap={handleSaveAndPrint} buttonClassName="bg-green-500" textClassName="text-white"/>
           <Button title={cancelButtonText} onTap={onClose} buttonClassName="bg-gray-500" textClassName="text-white"/>
        </Block>
      </Block>
    </Modal>
  );
};

// --- StyleSheet ---
const styles = StyleSheet.create({
  modalContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xvi,
    paddingVertical: 30, 
  },
  scrollContent: {
      paddingHorizontal: spacing.xvi,
      paddingTop: spacing.xvi,
      paddingBottom: spacing.xvi, 
  }
});