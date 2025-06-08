import React from 'react';
import { TextInput, TouchableOpacity } from 'react-native';
import { Block, Text } from '@components';
import AntDesign from '@expo/vector-icons/AntDesign';
import { DrawerParamList } from '@navigation/Stack';
import { requestCloseDrawer, requestNavigate } from '@services/NavigationService';
import routes from '@navigation/routes';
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
  const navigateTo = (route?: keyof DrawerParamList) => {
    if (route) {
      requestCloseDrawer();
      requestNavigate(route);
    } else {
    }
  };
  return (
    <Block className="mb-4">
      <Block className="flex-row justify-between ">
        <TouchableOpacity
          className="flex-row items-center rounded-lg px-4 py-2"
          onPress={() => navigateTo(routes.ORDER)}>
          <AntDesign name="left" size={24} color="black" />
          <Text type="medium14" className="color-black">
            Hoá đơn
          </Text>
        </TouchableOpacity>
        <Block className="flex-row">
          <TouchableOpacity
            onPress={onOpenProductsModal}
            className="mr-20 rounded-lg bg-blue-500 px-4 py-2">
            <Text type="medium14" className="color-white">
              Danh sách sản phẩm
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              onOpenCustomersModal();
            }}
            className="rounded-lg bg-blue-500 px-4 py-2">
            <Text type="medium14" className="color-white">
              Danh sách khách hàng
            </Text>
          </TouchableOpacity>
        </Block>
      </Block>
    </Block>
  );
};
