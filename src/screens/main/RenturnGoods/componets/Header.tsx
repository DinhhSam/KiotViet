import React, { useState } from 'react';
import { Modal, Pressable, TextInput, TouchableOpacity } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Block, CheckBox, Text } from '@components';
import ReturnOrderModal from './ReturnOrderModal';
import FilterModal from './Filter';
import FeatureInProgress from '@components/common/FeatureInProgress';

interface HeaderProps {
  onSearch: (searchCode: string) => void;
}

const Header = ({ onSearch }: HeaderProps) => {
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isReturnOrderModalVisible, setIsReturnOrderModalVisible] = useState(false);
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [searchCode, setSearchCode] = useState<string>('');
  const [showFeatureNotice, setShowFeatureNotice] = useState(false);

  const handleCloseFeatureNotice = () => {
    setShowFeatureNotice(false);
  };
  const [menuItems, setMenuItems] = useState([
    { label: 'Mã trả hàng', checked: true },
    { label: 'Mã hoá đơn', checked: false },
    { label: 'Mã vận đơn bán', checked: false },
    { label: 'Người bán', checked: true },
    { label: 'Thời gian', checked: true },
    { label: 'Thời gian tạo', checked: false },
    { label: 'Khách hàng', checked: true },
    { label: 'Chi nhánh', checked: false },
    { label: 'Người nhận trả', checked: false },
    { label: 'Người tạo', checked: false },
    { label: 'Kênh bán', checked: false },
    { label: 'Ghi chú', checked: false },
    { label: 'Tổng tiền trả hàng', checked: false },
    { label: 'Giảm giá', checked: false },
    { label: 'Tổng sau giảm giá', checked: false },
    { label: 'Giảm thuế hoàn lại', checked: false },
    { label: 'Phí trả hàng', checked: false },
    { label: 'Thu khác hoàn lại', checked: false },
    { label: 'Cần trả khách', checked: true },
    { label: 'Đã trả khách', checked: true },
    { label: 'Trạng thái', checked: true },
  ]);

  const toggleMenuItem = (index: number) => {
    setMenuItems((prevItems) =>
      prevItems.map((item, i) => (i === index ? { ...item, checked: !item.checked } : item))
    );
  };

  const handleSearchChange = (text: string) => {
    setSearchCode(text);
    onSearch(text);
  };

  return (
    <Block className="z-50 bg-gray-100">
      <Block className="relative">
        <Block className="flex-row items-center bg-white p-2">
          <TouchableOpacity className="mr-3" onPress={() => setShowFeatureNotice(true)}>
            <AntDesign name="filter" size={20} color="#3b82f6" />
          </TouchableOpacity>
          <Block className="mr-1 flex-1 flex-row items-center rounded-lg border border-stone-300 p-2">
            <TextInput
              placeholder="Theo mã phiếu kiểm"
              placeholderTextColor="#9ca3af"
              className="flex-1 text-sm text-gray-700"
              value={searchCode}
              onChangeText={handleSearchChange}
            />
            <TouchableOpacity>
              <AntDesign name="down" size={16} color="gray" />
            </TouchableOpacity>
          </Block>
          <Block className="relative mr-2">
            <TouchableOpacity
              className="rounded bg-green-500 px-3 py-2"
              onPress={() => {
                setShowMenu(!showMenu);
              }}>
              <AntDesign name="plus" size={20} color="#fff" />
            </TouchableOpacity>
            {showMenu && (
              <Block className="absolute right-0 top-full z-50 w-64 rounded border border-gray-300 bg-white shadow">
                <TouchableOpacity
                  className="border-b border-gray-200 px-4 py-3"
                  onPress={() => {
                    setShowFeatureNotice(true);
                  }}>
                  <Text className="text-sm text-gray-800" type={'regular14'}>
                    Trả hàng
                  </Text>
                </TouchableOpacity>
              </Block>
            )}
          </Block>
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
                {menuItems.slice(0, 11).map((item, index) => (
                  <Pressable key={index} className="mt-2 flex-row items-center py-1">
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
                {menuItems.slice(11).map((item, index) => (
                  <Pressable key={index} className="mt-2 flex-row items-center py-1">
                    <CheckBox
                      value={item.checked}
                      onValueChange={() => toggleMenuItem(index + 11)}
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
      <ReturnOrderModal
        visible={isReturnOrderModalVisible}
        onClose={() => setIsReturnOrderModalVisible(false)}
      />
      <FilterModal visible={isFilterModalVisible} onClose={() => setIsFilterModalVisible(false)} />
      <Modal visible={showFeatureNotice} transparent animationType="fade">
        <FeatureInProgress onClose={handleCloseFeatureNotice} />
      </Modal>
    </Block>
  );
};

export default Header;
