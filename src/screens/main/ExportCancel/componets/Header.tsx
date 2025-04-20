import React, { useState } from 'react';
import { Pressable, TextInput, TouchableOpacity } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Block, CheckBox, Text } from '@components';
import FilterModal from './Filter';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import routes from '@navigation/routes';
import { requestCloseDrawer, requestNavigate } from '@services/NavigationService';

const Header = () => {
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  type DrawerParamList = {
    [routes.MAIN]: undefined;
    [routes.IMPORTFILESCREENEXPOERTCANCEL]: undefined;
  };

  const navigateTo = (route?: keyof DrawerParamList) => {
    if (route) {
      requestCloseDrawer();
      requestNavigate(route);
    } else {
      console.log('Item without route clicked or section header');
    }
  };

  // Danh sách các mục trong menu
  const [menuItems, setMenuItems] = useState([
    { label: 'Mã xuất huỷ', checked: true },
    { label: 'Tổng giá trị huỷ', checked: true },
    { label: 'Thời gian', checked: true },
    { label: 'Thời gian tạo', checked: false },
    { label: 'Chi nhánh', checked: false },
    { label: 'Người xuất huỷ', checked: true },
    { label: 'Người tạo', checked: false },
    { label: 'Ghi chú', checked: false },
    { label: 'Trạng thái', checked: false },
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
        <Block className="flex-row items-center  bg-white p-2">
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
          <TouchableOpacity
            className="mr-1 rounded-md bg-green-500 p-2"
            onPress={() => navigateTo(routes.IMPORTFILESCREENEXPOERTCANCEL)}>
            <AntDesign name="plus" size={20} color="#fff" />
          </TouchableOpacity>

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
                {menuItems.slice(0, 5).map((item, index) => (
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
                {menuItems.slice(5).map((item, index) => (
                  <Pressable key={index} className="flex-row items-center py-1">
                    <CheckBox
                      value={item.checked}
                      onValueChange={() => toggleMenuItem(index + 5)}
                      label={item.label}
                      labelClassName="text-sm text-gray-70"
                      showLabel={false} // Ẩn label của CheckBox vì đã có Text bên cạnh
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
      <FilterModal visible={isFilterModalVisible} onClose={() => setIsFilterModalVisible(false)} />
    </Block>
  );
};

export default Header;
