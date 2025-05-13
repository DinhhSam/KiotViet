import React, { useState } from 'react';
import { Modal, TouchableOpacity } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { Button } from '@components/base/Button';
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

  const initialValues = {
    interest: '',
  };

  const dropdownOptions = {
    interest: ['Bán hàng', 'Lợi nhuận', 'Giá trị kho', 'Xuất nhập tồn', 'Xuất nhập tồn chi tiết','Xuất hủy','Nhân viên theo bán hàng','Khách theo hàng bán','Nhà cung cấp theo nhập hàng'],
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

  return (
    <Modal visible={visible} transparent animationType="slide">
      <Block className="flex-1 justify-end bg-black/30">
        <Block className="bg-white rounded-t-2xl p-4 max-h-[90%]">
          {/* Header */}
          <Block className="flex-row justify-between items-center mb-4">
            <Text className="text-lg font-bold">Chọn mối quan tâm</Text>
            <TouchableOpacity onPress={onClose}>
              <Text className="text-primary">Đóng</Text>
            </TouchableOpacity>
          </Block>

          {/* Formik content */}
          <Formik initialValues={initialValues} onSubmit={onSubmit}>
            {({ handleSubmit, values, setFieldValue, resetForm }) => (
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

                {/* Buttons */}
                <Block className="flex-row space-x-4 mt-4">
                  <TouchableOpacity
                    className="flex-1 items-center justify-center bg-green-500 rounded p-3"
                    onPress={handleSubmit as any}
                  >
                    <Text className="text-white font-bold">Áp dụng</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    className="flex-1 items-center justify-center border border-green-500 bg-white rounded p-3"
                    onPress={() => {
                      resetForm();
                      onClose();
                    }}
                  >
                    <Text className="text-green-500 font-bold">Xóa lọc</Text>
                  </TouchableOpacity>
                </Block>
              </Block>
            )}
          </Formik>
        </Block>
      </Block>
    </Modal>
  );
};

export default CommodityModeFilter;
