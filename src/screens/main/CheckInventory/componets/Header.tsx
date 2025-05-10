import React, { useState, useRef } from 'react';
import { Modal, Pressable, TextInput, TouchableOpacity } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Block, CheckBox, Text } from '@components';
import FilterModal from './Filter';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import routes from '@navigation/routes';
import { requestCloseDrawer, requestNavigate } from '@services/NavigationService';
import { DrawerParamList } from '@navigation/Stack';
import {
  InventoryTransactionType,
  InventoryTransaction,
} from 'firebase/types/inventory-transactions.ts';
import FeatureInProgress from '@components/common/FeatureInProgress';

interface HeaderProps {
  branchId: string;
  transactionType: InventoryTransactionType;
  onApplyFilters: (filteredData: InventoryTransaction[]) => void;
  inventories: InventoryTransaction[];
}

const Header = ({ branchId, transactionType, onApplyFilters, inventories }: HeaderProps) => {
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [showFeatureNotice, setShowFeatureNotice] = useState(false);

  const navigateTo = (route?: keyof DrawerParamList) => {
    if (route) {
      requestCloseDrawer();
      requestNavigate(route);
    } else {
      console.log('Item without route clicked or section header');
    }
  };

  const handleCloseFeatureNotice = () => {
    setShowFeatureNotice(false);
  };

  const [menuItems, setMenuItems] = useState([
    { label: 'Mã kiểm kho', checked: true },
    { label: 'Thời gian', checked: true },
    { label: 'SL thực tế', checked: true },
    { label: 'Tổng thực tế', checked: true },
    { label: 'Tổng giá trị lệch', checked: true },
    { label: 'SL lệch tăng', checked: true },
    { label: 'SL lệch giảm', checked: true },
    { label: 'Ghi chú', checked: true },
  ]);

  const toggleMenuItem = (index: number) => {
    setMenuItems((prevItems) =>
      prevItems.map((item, i) => (i === index ? { ...item, checked: !item.checked } : item))
    );
  };

  const handleCloseFilterModal = (result?: {
    branchId: string;
    type: InventoryTransactionType;
    filters: InventoryTransaction[];
  }) => {
    setIsFilterModalVisible(false);
    if (result && result.filters && result.filters.length > 0) {
      console.log('Dữ liệu từ FilterModal:', result.filters);
      onApplyFilters(result.filters);
    } else {
      console.log('Không có bộ lọc từ FilterModal, trả về dữ liệu gốc:', inventories);
      onApplyFilters(inventories);
    }
  };

  const handleSearch = (value: string) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      if (!value.trim()) {
        console.log('Không có từ khóa tìm kiếm, trả về toàn bộ dữ liệu:', inventories);
        onApplyFilters(inventories);
        return;
      }
      const filteredData = inventories.filter((item) =>
        [item.id, item.reason, item.branchId]
          .filter(Boolean)
          .some((field) => field?.toLowerCase().includes(value.toLowerCase()))
      );
      console.log('Dữ liệu sau khi tìm kiếm:', filteredData);
      onApplyFilters(filteredData.length > 0 ? filteredData : inventories);
    }, 300);
  };

  const onSearchChange = (text: string) => {
    setSearchQuery(text);
    handleSearch(text);
  };

  return (
    <Block className="z-50 bg-gray-100">
      <Block className="relative">
        <Block className="flex-row items-center bg-white p-2">
          <TouchableOpacity className="mr-3" onPress={() => setIsFilterModalVisible(true)}>
            <AntDesign name="filter" size={20} color="#3b82f6" />
          </TouchableOpacity>

          <Block className="mr-1 flex-1 flex-row items-center rounded-lg border border-stone-300 p-2">
            <TextInput
              placeholder="Tìm theo mã"
              placeholderTextColor="#9ca3af"
              className="flex-1 text-sm text-gray-700"
              value={searchQuery}
              onChangeText={onSearchChange}
            />
            <TouchableOpacity onPress={() => onSearchChange(searchQuery)}>
              <AntDesign name="search1" size={16} color="gray" />
            </TouchableOpacity>
          </Block>

          <TouchableOpacity
            className="mr-1 rounded-md bg-green-500 p-2"
            onPress={() => setShowFeatureNotice(true)}>
            <AntDesign name="plus" size={20} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setShowFeatureNotice(true)}
            className="flex-row items-center justify-center rounded-md bg-green-500 p-2">
            <AntDesign className="mr-2" name="bars" size={20} color="#fff" />
            <FontAwesome name="caret-down" size={20} color="#fff" />
          </TouchableOpacity>
        </Block>

        {isMenuVisible && (
          <Block className="absolute right-3 top-12 w-96 rounded-lg border border-gray-300 bg-white p-3 shadow-lg">
            <Block className="flex-row">
              <Block className="flex-1">
                {menuItems.slice(0, 4).map((item, index) => (
                  <Pressable key={index} className="flex-row items-center py-1">
                    <CheckBox
                      value={item.checked}
                      onValueChange={() => toggleMenuItem(index)}
                      label={item.label}
                      labelClassName="text-sm text-gray-700"
                      showLabel={false}
                    />
                    <Text type="medium14" className="ml-2 text-sm text-gray-700">
                      {item.label}
                    </Text>
                  </Pressable>
                ))}
              </Block>

              <Block className="ml-10 flex-1">
                {menuItems.slice(4).map((item, index) => (
                  <Pressable key={index} className="flex-row items-center py-1">
                    <CheckBox
                      value={item.checked}
                      onValueChange={() => toggleMenuItem(index + 4)}
                      label={item.label}
                      labelClassName="text-sm text-gray-700"
                      showLabel={false}
                    />
                    <Text type="medium14" className="ml-2 text-sm text-gray-700">
                      {item.label}
                    </Text>
                  </Pressable>
                ))}
              </Block>
            </Block>
          </Block>
        )}
      </Block>
      <FilterModal
        visible={isFilterModalVisible}
        onClose={handleCloseFilterModal}
        branchId={branchId}
        transactionType={transactionType}
        inventories={inventories}
      />
      <Modal visible={showFeatureNotice} transparent animationType="fade">
        <FeatureInProgress onClose={handleCloseFeatureNotice} />
      </Modal>
    </Block>
  );
};

export default Header;
