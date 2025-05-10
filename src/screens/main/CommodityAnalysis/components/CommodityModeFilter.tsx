import React, { useState } from 'react';
import { Modal, TouchableOpacity } from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { Button } from '@components/base/Button';
import { TextField } from '@components';
import { Formik } from 'formik';

const CommodityModeFilter = ({
  visible,
  onClose,
  onSubmit,
}: {
  visible: boolean;
  onClose: () => void;
  onSubmit: (values: any) => void;
}) => {
  const [showDropdown, setShowDropdown] = useState<string | null>(null);
  const [datePickerField, setDatePickerField] = useState<string | null>(null);

  const initialValues = {
    interest: '',
    singleDate: '',
    fromHour: '',
    toHour: '',
    fromDate: '',
    toDate: '',
    customer: '',
    employee: '',
    creator: '',
    paymentMethod: '',
  };

  const dropdownOptions: { [key: string]: string[] } = {
    interest: ['Bán hàng', 'Lợi nhuận', 'Giá trị kho', 'Xuất nhập tồn', 'Xuất nhập tồn chi tiết'],
    employee: ['Nhân viên A', 'Nhân viên B'],
    creator: ['Người tạo A', 'Người tạo B'],
    paymentMethod: ['Tiền mặt', 'Chuyển khoản', 'QR Code'],
  };

  const renderDropdown = (field: string, setFieldValue: any) => (
    <Modal transparent visible={showDropdown === field} animationType="fade">
      <Block className="flex-1 justify-center items-center bg-black/50">
        <Block className="bg-white rounded p-4 w-3/4">
          {dropdownOptions[field].map((item) => (
            <TouchableOpacity
              key={item}
              className="p-2"
              onPress={() => {
                setFieldValue(field, item);
                setShowDropdown(null);
              }}
            >
              <Text className="text-base">{item}</Text>
            </TouchableOpacity>
          ))}
  
          {/* Nút đóng */}
          <TouchableOpacity
            onPress={() => setShowDropdown(null)}
            className="mt-4 p-2 rounded bg-gray-200 items-center"
          >
            <Text className="text-gray-700 font-bold">Đóng</Text>
          </TouchableOpacity>
        </Block>
      </Block>
    </Modal>
  );
  
  const renderDatePicker = (setFieldValue: any) => (
    <DateTimePickerModal
      isVisible={!!datePickerField}
      mode={datePickerField?.includes('Hour') ? 'time' : 'date'}
      onConfirm={(date) => {
        const value = datePickerField?.includes('Hour')
          ? date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
          : date.toLocaleDateString('vi-VN');
        setFieldValue(datePickerField as string, value);
        setDatePickerField(null);
      }}
      onCancel={() => setDatePickerField(null)}
    />
  );

  return (
    <Modal visible={visible} transparent animationType="slide">
      <Block className="flex-1 justify-end bg-black/30">
        <Block className="bg-white rounded-t-2xl p-4 max-h-[90%]">
          {/* Header */}
          <Block className="flex-row justify-between items-center mb-4">
            <Text className="text-lg font-bold">Bộ lọc</Text>
            <TouchableOpacity onPress={onClose}>
              <Text className="text-primary">Đóng</Text>
            </TouchableOpacity>
          </Block>

          {/* Formik content */}
          <Formik initialValues={initialValues} onSubmit={onSubmit}>
            {({ handleChange, handleSubmit, values, setFieldValue, resetForm }) => (
              <Block className="space-y-4">
                {/* Mối quan tâm */}
                <Block>
                  <Text className="font-bold mb-2">Mối quan tâm</Text>
                  <TouchableOpacity
                    className="border border-gray-300 bg-gray-50 rounded p-3"
                    onPress={() => setShowDropdown('interest')}
                  >
                    <Text>{values.interest || 'Chọn mối quan tâm'}</Text>
                  </TouchableOpacity>
                  {showDropdown === 'interest' && renderDropdown('interest', setFieldValue)}
                </Block>

                {/* Thời gian */}
                <Block>
                  <Text className="font-bold mb-2">Thời gian</Text>

                  {/* Nếu chưa chọn Từ ngày/Đến ngày thì cho chọn ngày + giờ */}
                  {!values.fromDate && !values.toDate && (
                    <>
                      {/* Single Date */}
                      <TouchableOpacity
                        className="border border-gray-300 bg-gray-50 rounded p-3"
                        onPress={() => setDatePickerField('singleDate')}
                      >
                        <Text>{values.singleDate || 'Chọn ngày'}</Text>
                      </TouchableOpacity>

                      {/* From Hour - To Hour */}
                      {values.singleDate && (
                        <Block className="flex-row space-x-2 mt-2">
                          <TouchableOpacity
                            className="border border-gray-300 bg-gray-50 rounded p-3 flex-1"
                            onPress={() => setDatePickerField('fromHour')}
                          >
                            <Text>{values.fromHour || 'Từ giờ'}</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            className="border border-gray-300 bg-gray-50 rounded p-3 flex-1"
                            onPress={() => setDatePickerField('toHour')}
                          >
                            <Text>{values.toHour || 'Đến giờ'}</Text>
                          </TouchableOpacity>
                        </Block>
                      )}
                    </>
                  )}

                  {/* Nếu chưa chọn Chọn ngày thì cho chọn Từ ngày - Đến ngày */}
                  {!values.singleDate && (
                    <Block className="flex-row space-x-2 mt-2">
                      <TouchableOpacity
                        className="border border-gray-300 bg-gray-50 rounded p-3 flex-1"
                        onPress={() => setDatePickerField('fromDate')}
                      >
                        <Text>{values.fromDate || 'Từ ngày'}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        className="border border-gray-300 bg-gray-50 rounded p-3 flex-1"
                        onPress={() => setDatePickerField('toDate')}
                      >
                        <Text>{values.toDate || 'Đến ngày'}</Text>
                      </TouchableOpacity>
                    </Block>
                  )}
                </Block>

                {/* Khách hàng */}
                <Block>
                  <Text className="font-bold mb-2">Khách hàng</Text>
                  <TextField
                    placeholder="Theo mã, tên, số điện thoại"
                    value={values.customer}
                    onChangeText={handleChange('customer')}
                  />
                </Block>

                {/* Nhân viên */}
                <Block>
                  <Text className="font-bold mb-2">Nhân viên</Text>
                  <TouchableOpacity
                    className="border border-gray-300 bg-gray-50 rounded p-3"
                    onPress={() => setShowDropdown('employee')}
                  >
                    <Text>{values.employee || 'Chọn nhân viên'}</Text>
                  </TouchableOpacity>
                  {showDropdown === 'employee' && renderDropdown('employee', setFieldValue)}
                </Block>

                {/* Người tạo */}
                <Block>
                  <Text className="font-bold mb-2">Người tạo</Text>
                  <TouchableOpacity
                    className="border border-gray-300 bg-gray-50 rounded p-3"
                    onPress={() => setShowDropdown('creator')}
                  >
                    <Text>{values.creator || 'Chọn người tạo'}</Text>
                  </TouchableOpacity>
                  {showDropdown === 'creator' && renderDropdown('creator', setFieldValue)}
                </Block>

                {/* Phương thức thanh toán */}
                <Block>
                  <Text className="font-bold mb-2">Phương thức thanh toán</Text>
                  <TouchableOpacity
                    className="border border-gray-300 bg-gray-50 rounded p-3"
                    onPress={() => setShowDropdown('paymentMethod')}
                  >
                    <Text>{values.paymentMethod || 'Chọn phương thức thanh toán'}</Text>
                  </TouchableOpacity>
                  {showDropdown === 'paymentMethod' && renderDropdown('paymentMethod', setFieldValue)}
                </Block>

                {/* Buttons */}
                <Block className="flex-row space-x-4 mt-4">
                {/* Nút Áp dụng */}
                    <TouchableOpacity
                        className="flex-1 items-center justify-center bg-green-500 rounded p-3"
                        onPress={handleSubmit as any}
                    >
                    <Text className="text-white font-bold">Áp dụng</Text>
                    </TouchableOpacity>
                {/* Nút Xóa lọc */}
                    <TouchableOpacity
                        className="flex-1 items-center justify-center border border-green-500 bg-white rounded p-3"
                        onPress={() => {
                        resetForm();
                        onClose(); // Nếu muốn đóng modal sau khi xóa
                        }}
                    >
                    <Text className="text-green-500 font-bold">Xóa lọc</Text>
                    </TouchableOpacity>
                </Block>
                {/* DateTimePickerModal */}
                {renderDatePicker(setFieldValue)}
              </Block>
            )}
          </Formik>
        </Block>
      </Block>
    </Modal>
  );
};

export default CommodityModeFilter;
