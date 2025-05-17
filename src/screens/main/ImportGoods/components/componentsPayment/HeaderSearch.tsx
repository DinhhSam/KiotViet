import React from 'react';
import { TextInput, TouchableOpacity, Text } from 'react-native';
import { Block } from '@components';

interface HeaderSearchProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onOpenProductsModal: () => void;
  customerSearchQuery: string;
  setCustomerSearchQuery: (query: string) => void;
  onOpenCustomersModal: () => void;
}

export const HeaderSearch: React.FC<HeaderSearchProps> = ({
  searchQuery,
  setSearchQuery,
  onOpenProductsModal,
  customerSearchQuery,
  setCustomerSearchQuery,
  onOpenCustomersModal,
}) => {
  return (
    <Block className="mb-4">
    
      <Block className="flex-row justify-between">
        <TouchableOpacity
          onPress={onOpenProductsModal}
          className="rounded-lg bg-blue-500 px-4 py-2"
          
        >
          <Text style={{ fontWeight: 'bold', fontSize: 14, color: 'white' }}>
            Danh sách sản phẩm
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            console.log('Opening customers modal from button');
            onOpenCustomersModal();
          }}
          className="rounded-lg bg-blue-500 px-4 py-2"
        >
          <Text style={{ fontWeight: 'bold', fontSize: 14, color: 'white' }}>
            Danh sách nhà cung cấp
          </Text>
        </TouchableOpacity>
      </Block>
    </Block>
  );
};