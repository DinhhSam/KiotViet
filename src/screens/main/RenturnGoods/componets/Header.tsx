import React, { useState } from 'react';
import { Pressable, TextInput, TouchableOpacity } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Block, CheckBox, Text } from '@components';
import ReturnOrderModal from './ReturnOrderModal';
import FilterModal from './Filter'; // Import FilterModal

const Header = () => {
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isReturnOrderModalVisible, setIsReturnOrderModalVisible] = useState(false); // State cho modal trả hàng
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false); // State cho modal filter

  // Danh sách các mục trong menu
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

  // Hàm toggle trạng thái checked của một mục
  const toggleMenuItem = (index: number) => {
    setMenuItems((prevItems) =>
      prevItems.map((item, i) => (i === index ? { ...item, checked: !item.checked } : item))
    );
  };

  return (
    <Block className="z-50 bg-gray-100">
      {/* Header chính */}
      <Block className="relative">
        <Block className="flex-row items-center bg-white p-2">
          <TouchableOpacity className="mr-3" onPress={() => setIsFilterModalVisible(true)}>
            <AntDesign name="filter" size={20} color="#3b82f6" />
          </TouchableOpacity>

          {/* Block chứa TextInput và Icon Dropdown */}
          <Block className="mr-1 flex-1 flex-row items-center rounded-lg border border-stone-300 p-2">
            <TextInput
              placeholder="Theo mã phiếu kiểm"
              placeholderTextColor="#9ca3af"
              className="flex-1 text-sm text-gray-700"
            />
            <TouchableOpacity>
              <AntDesign name="down" size={16} color="gray" />
            </TouchableOpacity>
          </Block>

          {/* Nút Thêm (Plus) */}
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
                {/* Menu Items */}
                <TouchableOpacity
                  className="border-b border-gray-200 px-4 py-3"
                  onPress={() => {
                    setShowMenu(false); // Đóng menu
                    setIsReturnOrderModalVisible(true); // Mở modal trả hàng
                  }}>
                  <Text className="text-sm text-gray-800" type={'regular14'}>
                    Trả hàng
                  </Text>
                </TouchableOpacity>
              </Block>
            )}
          </Block>

          {/* Nút Menu (Bars) */}
          <TouchableOpacity
            onPress={() => setIsMenuVisible(!isMenuVisible)}
            className="flex-row items-center justify-center rounded-md bg-green-500 p-2">
            <AntDesign className="mr-2" name="bars" size={20} color="#fff" />
            <FontAwesome name="caret-down" size={20} color="#fff" />
          </TouchableOpacity>
        </Block>

        {/* Menu hiển thị khi nhấn nút Menu */}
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

      {/* Sử dụng ReturnOrderModal */}
      <ReturnOrderModal
        visible={isReturnOrderModalVisible}
        onClose={() => setIsReturnOrderModalVisible(false)}
      />

      {/* Sử dụng FilterModal */}
      <FilterModal visible={isFilterModalVisible} onClose={() => setIsFilterModalVisible(false)} />
    </Block>
  );
};

export default Header;
