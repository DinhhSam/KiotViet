import React, { useState } from 'react';
import { Modal, TouchableOpacity } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { Formik } from 'formik';

const SaleModeFilter = ({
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

  const dropdownOptions: { [key: string]: string[] } = {
    interest: ['Bán hàng', 'Lợi nhuận', 'Công nợ', 'Hàng bán theo khách hàng'],
  };

  const renderDropdown = (field: string, setFieldValue: any) => (
    <Modal transparent visible={showDropdown === field} animationType="fade">
      <Block className="flex-1 items-center justify-center bg-black/50">
        <Block className="w-3/4 rounded bg-white p-4">
          {dropdownOptions[field].map((item) => (
            <TouchableOpacity
              key={item}
              className="p-2"
              onPress={() => {
                setFieldValue(field, item);
                setShowDropdown(null);
              }}>
              <Text className="text-base">{item}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            onPress={() => setShowDropdown(null)}
            className="mt-4 items-center rounded bg-gray-200 p-2">
            <Text className="font-bold text-gray-700">Đóng</Text>
          </TouchableOpacity>
        </Block>
      </Block>
    </Modal>
  );

  return (
    <Modal visible={visible} transparent animationType="slide">
      <Block className="flex-1 items-center justify-center bg-black/30">
        <Block className="h-[30%] w-[70%] rounded-t-2xl bg-white p-4">
          {/* Header */}
          <Block className="mb-4 flex-row items-center justify-between">
            <Text className="text-lg font-bold">Bộ lọc</Text>
            <TouchableOpacity onPress={onClose}>
              <Text className="text-primary">Đóng</Text>
            </TouchableOpacity>
          </Block>

          {/* Formik content */}
          <Formik initialValues={initialValues} onSubmit={onSubmit}>
            {({ values, setFieldValue, handleSubmit }) => (
              <Block className="space-y-4">
                {/* Mối quan tâm */}
                <Block>
                  <Text className="mb-2 font-bold">Mối quan tâm</Text>
                  <TouchableOpacity
                    className="rounded border border-gray-300 bg-gray-50 p-3"
                    onPress={() => setShowDropdown('interest')}>
                    <Text>{values.interest || 'Chọn mối quan tâm'}</Text>
                  </TouchableOpacity>
                  {showDropdown === 'interest' && renderDropdown('interest', setFieldValue)}
                </Block>

                {/* Buttons */}
                <Block className="mt-4 flex-row space-x-4">
                  <TouchableOpacity
                    className="flex-1 items-center justify-center rounded bg-green-500 p-3"
                    onPress={handleSubmit as any}>
                    <Text className="font-bold text-white">Áp dụng</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    className="flex-1 items-center justify-center rounded border border-green-500 bg-white p-3"
                    onPress={onClose}>
                    <Text className="font-bold text-green-500">Đóng</Text>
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

export default SaleModeFilter;
