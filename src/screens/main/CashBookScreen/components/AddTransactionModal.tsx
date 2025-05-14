import React, { useState, useMemo, useEffect } from 'react';
import { TouchableOpacity, ScrollView, StyleSheet, Platform, Alert } from 'react-native';
import { Ionicons, AntDesign, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { Modal, Block, Text, CheckBox, TextField } from '@components';
import { colors, spacing } from '@themes';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { AddTransactionCategoryModal } from './AddTransactionCategoryModal';
import { AddPartnerModal } from './AddPartnerModal';
import TransactionService from '../../../../firebase/service/transactionService';
import { TransactionType, TransactionStatus, FundSource } from '../../../../firebase/enums/transaction';
import { useAppSelector } from '@hooks';
import { PersonSendOrReceive, TransactionDTO } from '../../../../firebase/types/transaction';

interface AddTransactionModalProps {
  isVisible: boolean;
  onClose: () => void;
  onTransactionCreated?: () => void;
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
    if (isNaN(date.getTime())) {
      throw new Error('Invalid Date');
    }
    return date;
  } catch (e) {
    console.warn('Lỗi parse ngày giờ, dùng ngày giờ hiện tại:', dateTimeString, e);
    return new Date();
  }
};

// Hàm helper để loại bỏ các trường undefined khỏi object
const removeUndefinedFields = (obj: any): any => {
  const result: any = {};
  Object.keys(obj).forEach((key) => {
    if (obj[key] !== undefined && obj[key] !== null) {
      result[key] = obj[key];
    }
  });
  return result;
};

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({
  isVisible,
  onClose,
  onTransactionCreated,
  type,
}) => {
  // --- Xác định các giá trị động dựa trên type ---
  const isReceipt = type === 'receipt';
  const modalTitle = isReceipt ? 'Lập phiếu thu (tiền mặt)' : 'Lập phiếu chi (tiền mặt)';
  const codeLabel = 'Mã phiếu';
  const codePlaceholder = 'Mã phiếu tự động';
  const typeLabel = isReceipt ? 'Loại thu' : 'Loại chi';
  const typePlaceholder = isReceipt ? 'Nhập loại thu' : 'Nhập loại chi';
  const employeeLabel = isReceipt ? 'Nhân viên thu' : 'Nhân viên chi';
  const employeePlaceholder = '--Chọn nhân viên--';
  const partnerLabel = isReceipt ? 'Đối tượng nộp' : 'Đối tượng nhận';
  const partnerPlaceholder = '--Chọn đối tượng--';
  const partnerNameLabel = isReceipt ? 'Tên người nộp' : 'Tên người nhận';
  const partnerSearchPlaceholder = 'Tìm kiếm hoặc thêm mới...';
  const notesPlaceholder = 'Nhập ghi chú...';
  const saveButtonText = 'Lưu';
  const saveAndPrintButtonText = 'Lưu & In';
  const cancelButtonText = 'Bỏ qua';

  // --- State ---
  const [code, setCode] = useState('');
  const [transactionType, setTransactionType] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [employee, setEmployee] = useState<string | null>(null);
  const [partnerType, setPartnerType] = useState<string | null>('');
  const [partner, setPartner] = useState<PersonSendOrReceive | null>(null);
  const [notes, setNotes] = useState('');
  const [isAccountingChecked, setIsAccountingChecked] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // State cho các modal con
  const [isAddCategoryModalVisible, setAddCategoryModalVisible] = useState(false);
  const [isAddPartnerModalVisible, setAddPartnerModalVisible] = useState(false);

  // --- Lấy branchId và createdBy từ Redux ---
  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch;
  const createdBy = user?.uid || 'unknown';

  // DATE/TIME PICKER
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
  const handleSaveTransactionCategory = (
    categoryName: string,
    description: string,
    isAccounting: boolean
  ) => {
    console.log('New Category Saved:', { categoryName, description, isAccounting });
    setTransactionType(categoryName);
    setAddCategoryModalVisible(false);
  };

  // --- Hàm xử lý cho Modal Thêm Người Nộp/Nhận ---
  const handleAddPartner = () => {
    setAddPartnerModalVisible(true);
  };
  // --- Hàm xử lý lưu phiếu thu/chi ---
  const handleSave = async () => {
    try {
      // Validate dữ liệu
      if (!amount || isNaN(parseFloat(amount))) {
        setErrorMessage('Vui lòng nhập số tiền hợp lệ.');
        return;
      }
      if (!partner) {
        setErrorMessage(`Vui lòng chọn hoặc thêm ${partnerLabel}.`);
        return;
      }

      // Chuẩn bị dữ liệu cho TransactionDTO
      const transaction: TransactionDTO = {
        id: code || '',
        type: isReceipt ? TransactionType.REVENUE : TransactionType.EXPENSE,
        amount: parseFloat(amount),
        date: formattedDateTime.split(' ')[0],
        time: formattedDateTime.split(' ')[1],
        branchId: branchId || '',
        fundSource: FundSource.CASH,
        expenseType: transactionType
          ? { id: transactionType, name: transactionType, description: '', type: isReceipt ? TransactionType.REVENUE : TransactionType.EXPENSE }
          : undefined,
        phone: partner.phone,
        address: partner.address,
        employee: employee || undefined,
        relatedPerson: partnerType || undefined,
        recipient: partner,
        note: notes || undefined,
        isAccounted: isAccountingChecked,
        status: TransactionStatus.PENDING,
        createdAt: parseDateTimeString(formattedDateTime),
        createdBy,
      };

      // Loại bỏ các trường undefined khỏi transaction
      const cleanedTransaction = removeUndefinedFields(transaction);

      // Gửi dữ liệu lên Firestore
      const result = await TransactionService.createTransaction(cleanedTransaction, branchId || '');

      if (result.success) {
        Alert.alert(
          'Thành công',
          `Tạo phiếu ${isReceipt ? 'thu' : 'chi'} thành công! Mã: ${result.transactionId}`
        );
        setErrorMessage('');
        onTransactionCreated?.();
        onClose();
      } else {
        setErrorMessage(`Lỗi: ${result.code}`);
      }
    } catch (error) {
      console.error('Lỗi khi tạo phiếu:', error);
      setErrorMessage(`Đã có lỗi xảy ra: ${error.message}`);
    }
  };

  // --- Hàm xử lý lưu và in ---
  const handleSaveAndPrint = async () => {
    await handleSave();
    if (!errorMessage) {
      console.log(`In phiếu ${isReceipt ? 'thu' : 'chi'}`);
      // TODO: Thêm logic in
    }
  };

  // --- Các hàm xử lý DateTimePicker ---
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
  const showDatepicker = () => {
    showMode('date');
  };
  const showTimepicker = () => {
    showMode('time');
  };

  // --- Reset form khi modal đóng ---
  useEffect(() => {
    if (!isVisible) {
      setCode('');
      setTransactionType(null);
      setAmount('');
      setEmployee(null);
      setPartnerType('');
      setPartner(null);
      setNotes('');
      setIsAccountingChecked(true);
      setSelectedDate(new Date());
      setErrorMessage('');
    }
  }, [isVisible]);

  // --- Tự động tạo mã phiếu ---
  useEffect(() => {
    const fetchAutoCode = async () => {
      if (isVisible && branchId) {
        try {
          const type = isReceipt ? TransactionType.REVENUE : TransactionType.EXPENSE;
          const autoCode = await TransactionService.generateTransactionCode(type, branchId);
          setCode(autoCode);
        } catch (error) {
          console.error('Lỗi khi tạo mã phiếu:', error);
        }
      }
    };

    fetchAutoCode();
  }, [isVisible, branchId, isReceipt]);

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
          <Text type="semiBold16" className="text-gray-800">
            {modalTitle}
          </Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color="#6B7280" />
          </TouchableOpacity>
        </Block>

        {/* Form Content */}
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Hiển thị thông báo lỗi */}
          {errorMessage ? (
            <Text type="regular14" className="text-red-500 mb-4">
              {errorMessage}
            </Text>
          ) : null}
          {/* Mã phiếu */}
          <Block className="mb-4">
            <Text type="regular14" className="text-gray-600 mb-1">
              {codeLabel}
            </Text>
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
            <Text type="regular14" className="text-gray-600 mb-1">
              Thời gian
            </Text>
            <TouchableOpacity
              onPress={showDatepicker}
              className="flex-row items-center justify-between border-b border-gray-200 h-10"
            >
              <Text type="regular14" className="text-black py-2">
                {formattedDateTime}
              </Text>
              <Block className="flex-row items-center gap-3">
                <TouchableOpacity onPress={showDatepicker}>
                  <MaterialCommunityIcons
                    name="calendar-month-outline"
                    size={22}
                    color={colors.black}
                  />
                </TouchableOpacity>
                <TouchableOpacity onPress={showTimepicker}>
                  <MaterialCommunityIcons
                    name="clock-time-four-outline"
                    size={22}
                    color={colors.black}
                  />
                </TouchableOpacity>
              </Block>
            </TouchableOpacity>
          </Block>

          {/* Loại thu/chi */}
          <Block className="mb-4">
            <Block className="flex-row justify-between items-center mb-1">
              <Text type="regular14" className="text-gray-600">
                {typeLabel}
              </Text>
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
            <Text type="regular14" className="text-gray-600 mb-1">
              Giá trị
            </Text>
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
            <Text type="regular14" className="text-gray-600 mb-1">
              {employeeLabel}
            </Text>
            <TextField
              placeholder={employeePlaceholder}
              value={employee || ''}
              onChangeText={setEmployee}
              className="text-black"
              containerClassName="border-b border-gray-200 h-10"
            />
          </Block>

          {/* Đối tượng nộp/nhận */}
          <Block className="mb-4">
            <Text type="regular14" className="text-gray-600 mb-1">
              {partnerLabel}
            </Text>
            <TextField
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
              <Text type="regular14" className="text-gray-600">
                {partnerNameLabel}
              </Text>
              <TouchableOpacity onPress={handleAddPartner} className="p-1">
                <AntDesign name="plus" size={20} color={colors.primary} />
              </TouchableOpacity>
            </Block>
            <TextField
              placeholder={partnerSearchPlaceholder}
              value={partner?.name || ''}
              onChangeText={(text) =>
                setPartner((prev) => ({
                  ...prev,
                  name: text,
                  phone: prev?.phone || '',
                  address: prev?.address || '',
                }))
              }
              leftIcon={<Ionicons name="search" size={20} color="#9CA3AF" />}
              containerClassName="border-b border-gray-200 h-10"
              className="text-black"
              inputAlignItems="center"
            />
          </Block>

          {/* Ghi chú */}
          <Block className="mb-4">
            <Text type="regular14" className="text-gray-600 mb-1">
              Ghi chú
            </Text>
            <TextField
              placeholder={notesPlaceholder}
              value={notes}
              onChangeText={setNotes}
              multiline
              containerClassName="border-b border-gray-200 items-start pt-1"
              className="text-black min-h-[40px] max-h-[80px] pb-1"
              style={{ textAlignVertical: 'top' }}
              leftIcon={
                <Feather
                  name="edit-3"
                  size={18}
                  color={colors.black}
                  style={{ marginTop: 8, marginRight: spacing.xs }}
                />
              }
            />
          </Block>

          {/* Hạch toán */}
          <Block className="flex-row items-center mb-4">
            <CheckBox
              value={isAccountingChecked}
              onValueChange={setIsAccountingChecked}
              color={isAccountingChecked ? colors.primary : undefined}
            />
            <Text type="regular14" className="text-black ml-2 mr-1">
              Hạch toán vào kết quả hoạt động kinh doanh
            </Text>
            <TouchableOpacity onPress={() => console.log('Hiển thị thông tin hạch toán')}>
              <AntDesign name="infocirlceo" size={16} color="#9CA3AF" />
            </TouchableOpacity>
          </Block>
        </ScrollView>
        {/* DateTime Pickers */}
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
            onChange={onChangeText}
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          />
        )}

        {/* Footer Buttons */}
        <Block className="flex-col items-stretch gap-2 p-4 border-t border-gray-200">
          <TouchableOpacity
            onPress={handleSave}
            style={styles.button}
            activeOpacity={0.7}
          >
            <Text type="regular16" className="text-white text-center">
              {saveButtonText}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onClose}
            style={styles.cancelButton}
            activeOpacity={0.7}
          >
            <Text type="regular16" className="text-white text-center">
              {cancelButtonText}
            </Text>
          </TouchableOpacity>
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
        type={type}
        branchId={branchId || ''}
        createdBy={createdBy}
        onPartnerAdded={(person) => setPartner(person)}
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
    marginTop: 50,
  },
  scrollContent: {
    paddingHorizontal: spacing.iv,
    paddingTop: spacing.iv,
    paddingBottom: spacing.iv,
  },
  button: {
    backgroundColor: colors.green[500],
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: colors.gray[500],
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
});