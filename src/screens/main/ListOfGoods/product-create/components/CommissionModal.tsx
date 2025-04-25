import React, { useState } from 'react';
import { Modal, TextInput, TouchableOpacity } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';

type CommissionModalProps = {
    visible: boolean;
    onClose: () => void;
  };
  const CommissionModal = ({ visible, onClose }: CommissionModalProps) => {
  const [commissionList, setCommissionList] = useState<{ name: string }[]>([])

  const handleClearAll = () => {
    setCommissionList([]);
  };

  const handleAddCommission = () => {
    setCommissionList([...commissionList, { name: '' }]);
  };

  const updateCommissionName = (index: number, value: string) => {
    const newList = [...commissionList];
    newList[index].name = value;
    setCommissionList(newList);
  };

  return (
    <Modal
      animationType="fade"
      transparent
      visible={visible}
      onRequestClose={onClose}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPress={onClose}
        className="flex-1 bg-black/40 justify-center items-center"
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => {}}
          className="bg-white rounded-xl w-[90%] max-h-[90%] p-4"
        >
          <Text className="text-lg font-bold mb-4" type={'regular12'}>Thiết lập hoa hồng cho nhân viên</Text>

          {/* Header bảng */}
          <Block className="flex-row px-4 py-2 bg-[#e9f0fd] rounded-t-lg">
            <Text className="flex-1 font-semibold" type={'regular12'}>Bảng hoa hồng</Text>
            <Text className="flex-1 font-semibold" type={'regular12'}>Phạm vi áp dụng</Text>
          </Block>

          {/* Danh sách hoa hồng */}
          <Block className="border border-t-0 rounded-b-lg overflow-hidden">
            {commissionList.length === 0 ? (
              <Block className="items-center justify-center py-8">
                <Text className="text-gray-400" type={'regular12'}>Chưa có dữ liệu bảng hoa hồng</Text>
              </Block>
            ) : (
              commissionList.map((item, index) => (
                <Block
                  key={index}
                  className="flex-row items-center px-4 py-2 border-t bg-[#f5f5f5]"
                >
                  <TextInput
                    value={item.name}
                    onChangeText={(text) => updateCommissionName(index, text)}
                    placeholder="Nhập tên bảng hoa hồng"
                    className="flex-1 border-b border-blue-500 text-black px-1 pb-1"
                    placeholderTextColor="#999"
                  />
                  <Text className="flex-1 text-gray-700 pl-4" type={'regular12'}>Toàn hệ thống</Text>
                </Block>
              ))
            )}
          </Block>

          {/* Nút thêm bảng hoa hồng */}
          <TouchableOpacity
            onPress={handleAddCommission}
            className="flex-row items-center border mt-4 rounded px-4 py-2 self-start border-black"
          >
            <Text className="text-base font-medium text-black" type={'regular12'}>＋ Thêm bảng hoa hồng</Text>
          </TouchableOpacity>

          {/* Nút hành động */}
          <Block className="flex-row justify-between mt-6 items-center">
            {/* Bỏ áp dụng tất cả */}
            <TouchableOpacity onPress={handleClearAll}>
              <Text className="text-blue-600 text-sm underline" type={'regular12'}>Bỏ áp dụng tất cả</Text>
            </TouchableOpacity>

            {/* 2 nút hành động */}
            <Block className="flex-row space-x-4">
              <TouchableOpacity onPress={onClose} className="px-4 py-2 rounded bg-gray-500">
                <Text className="text-white" type={'regular12'}>Bỏ qua</Text>
              </TouchableOpacity>
              <TouchableOpacity className="px-4 py-2 rounded bg-green-500 ml-4">
                <Text className="text-white" type={'regular12'}>Xong</Text>
              </TouchableOpacity>
            </Block>
          </Block>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

export default CommissionModal;
