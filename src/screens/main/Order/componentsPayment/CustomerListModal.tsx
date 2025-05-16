import React, { useState } from 'react';
import { Modal, FlatList, Text, TouchableOpacity, TextInput } from 'react-native';
import { Block } from '@components';
import { Customer } from '../../../../firebase/types/customer';

interface CustomerListModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectCustomer: (customer: Customer & { currentDebt: number }) => void;
  customers: (Customer & { currentDebt: number })[];
}

export const CustomerListModal: React.FC<CustomerListModalProps> = ({
  visible,
  onClose,
  onSelectCustomer,
  customers,
}) => {
  const [searchText, setSearchText] = useState('');

  const filteredCustomers = customers.filter((customer) =>
    (customer.fullName || '')
      .toLowerCase()
      .includes(searchText.toLowerCase())
  );

  const renderItem = ({ item }: { item: Customer & { currentDebt: number } }) => (
    <TouchableOpacity
      onPress={() => onSelectCustomer(item)}
      className="p-4 border-b border-gray-200 bg-white rounded-lg mx-2 my-1"
    >
      <Text type="bold16" className="text-gray-800">
        {item.fullName || 'Khách hàng không tên'}
      </Text>
      <Text type="regular14" className="text-gray-600">
        Công nợ: {(item.currentDebt || 0).toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}
      </Text>
    </TouchableOpacity>
  );

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <Block className="flex-1 p-4 bg-gray-100">
        <Text type="bold18" className="text-gray-800 mb-4">
          Chọn khách hàng
        </Text>

        <TextInput
          placeholder="Tìm khách hàng theo tên..."
          value={searchText}
          onChangeText={setSearchText}
          className="mb-4 rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-800"
          placeholderTextColor="#9CA3AF"
        />

        <FlatList
          data={filteredCustomers}
          renderItem={renderItem}
          keyExtractor={(item) => item.id || Math.random().toString()}
          ListEmptyComponent={<Text type="regular14" className="text-gray-600 text-center">Không tìm thấy khách hàng</Text>}
          initialNumToRender={10}
          showsVerticalScrollIndicator={false}
        />

        <TouchableOpacity
          onPress={onClose}
          className="mt-4 rounded-lg bg-red-500 px-4 py-3"
        >
          <Text type="bold16" className="text-white text-center">
            Đóng
          </Text>
        </TouchableOpacity>
      </Block>
    </Modal>
  );
};