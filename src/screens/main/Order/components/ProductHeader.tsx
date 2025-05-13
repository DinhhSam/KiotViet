import React, { useState } from 'react';
import { Modal, Pressable, TextInput, TouchableOpacity } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { Image } from '@components/base/Image';
import { filter, impost, magnify, plus, list } from '@config/images';
import ImportExcel from './ImportExcel';
import ExportExcel from './ExportExcel';
import FilterModal from '../Filter/FilterModal';
import AntDesign from '@expo/vector-icons/AntDesign';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import Feather from '@expo/vector-icons/Feather';
import { CheckBox } from '@components';
import { DrawerParamList } from '@navigation/Stack';
import { requestCloseDrawer, requestNavigate } from '@services/NavigationService';
import routes from '@navigation/routes';
import FeatureInProgress from '@components/common/FeatureInProgress';

const ProductHeader = ({ products, setProducts, applyFilters }: any) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showFile, setShowFile] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFeatureNotice, setShowFeatureNotice] = useState(false);

  const handleCloseFeatureNotice = () => {
    setShowFeatureNotice(false);
  };
  const [menuItems, setMenuItems] = useState([
    { label: 'Mã hoá đơn', checked: true },
    { label: 'Thời gian', checked: true },
    { label: 'Thời gian tạo', checked: false },
    { label: 'Ngày cập nhật', checked: false },
    { label: 'Mã trả hàng', checked: true },
    { label: 'Khách hàng', checked: true },
    { label: 'Email', checked: false },
    { label: 'Điện thoại', checked: false },
    { label: 'Địa chỉ', checked: false },
    { label: 'Khu vực', checked: false },
    { label: 'Phường xã', checked: false },
    { label: 'Ngày sinh', checked: false },
    { label: 'Chi nhánh', checked: false },
    { label: 'Người bán', checked: false },
    { label: 'Người tạo', checked: false },
    { label: 'Kênh bán', checked: false },
    { label: 'Ghi Chú', checked: false },
    { label: 'Tổng tiền hàng', checked: true },
    { label: 'Giảm giá', checked: true },
    { label: 'Giảm thuế', checked: false },
    { label: 'Khách cần trả', checked: true },
    { label: 'Khách đã trả', checked: false },
    { label: 'Thời gian giao hàng', checked: false },
    { label: 'Trạng thái', checked: false },
  ]);

  const navigateTo = (route?: keyof DrawerParamList) => {
    if (route) {
      requestCloseDrawer();
      requestNavigate(route);
    } else {
      console.log('Item without route clicked or section header');
    }
  };

  const toggleMenuItem = (index: number) => {
    setMenuItems((prevItems) =>
      prevItems.map((item, i) => (i === index ? { ...item, checked: !item.checked } : item))
    );
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    applyFilters({ searchQuery: query });
  };

  return (
    <Block className="relative z-50 flex-row items-center bg-gray-100 px-4 py-3">
      <TouchableOpacity className="mr-3" onPress={() => setShowFeatureNotice(true)}>
        <Image source={filter} className="h-5 w-5" />
      </TouchableOpacity>
      <Block className="mr-3 flex-1 flex-row items-center rounded border border-gray-300 bg-white px-3 py-2">
        <Image source={magnify} className="mr-2 h-4 w-4" />
        <TextInput
          placeholder="Theo mã, tên hàng"
          placeholderTextColor="#6b7280"
          className="flex-1 text-sm text-gray-800"
          value={searchQuery}
          onChangeText={handleSearch}
        />
      </Block>
      <Block className="relative mr-2">
        <TouchableOpacity
          className="rounded bg-green-500 px-3 py-2"
          onPress={() => {
            setShowMenu(!showMenu);
            setShowFile(false);
          }}>
          <AntDesign name="plus" size={20} color="#fff" />
        </TouchableOpacity>
        {showMenu && (
          <Block className="absolute right-0 top-full z-50 w-64 rounded border border-gray-300 bg-white shadow">
            <TouchableOpacity
              className="border-b border-gray-200 px-4 py-3"
              onPress={() => setShowFeatureNotice(true)}>
              <Text className="text-sm text-gray-800" type={'regular14'}>
                Thêm hoá đơn
              </Text>
            </TouchableOpacity>
          </Block>
        )}
      </Block>
      <Block className="relative mr-2">
        <TouchableOpacity
          className="rounded bg-green-500 px-3 py-2"
          onPress={() => {
            console.log('Import/Export button clicked, showFile:', !showFile);
            setShowFile(!showFile);
            setShowMenu(false);
          }}>
          <FontAwesome name="file" size={20} color="#fff" />
        </TouchableOpacity>
        {showFile && (
          <Block className="absolute right-0 top-full z-50 w-64 rounded border border-gray-300 bg-white p-4 shadow">
            {/* <ImportExcel
              renderAsDropdownItem={true}
              setProducts={setProducts}
              onImport={() => {
                console.log('Import triggered');
                setShowFile(false);
              }}
            />
            <ExportExcel
              renderAsDropdownItem={true}
              products={products}
              onExport={() => {
                console.log('Export triggered');
                setShowFile(false);
              }}
            /> */}
            <TouchableOpacity onPress={() => setShowFeatureNotice(true)}>
              <Text type="medium14">ImportExcel</Text>
            </TouchableOpacity>
            <TouchableOpacity className="mt-3" onPress={() => setShowFeatureNotice(true)}>
              <Text type="medium14">ExportExcel</Text>
            </TouchableOpacity>
          </Block>
        )}
      </Block>
      <TouchableOpacity
        className=" flex-row items-center justify-center rounded bg-green-500 px-3 py-2"
        onPress={() => setShowFeatureNotice(true)}>
        <Feather className="mr-2" name="menu" size={20} color="#fff" />
        <AntDesign name="caretdown" size={12} color="#fff" />
      </TouchableOpacity>

      {isMenuVisible && (
        <Block className="absolute right-3 top-12 mt-3 w-96 rounded-lg border border-gray-300 bg-white p-3 shadow-lg">
          <Block className="flex-row">
            <Block className="flex-1">
              {menuItems.slice(0, 12).map((item, index) => (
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
              {menuItems.slice(12).map((item, index) => (
                <Pressable key={index} className="mt-2 flex-row items-center py-1">
                  <CheckBox
                    value={item.checked}
                    onValueChange={() => toggleMenuItem(index + 12)}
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
      <FilterModal
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        onApplyFilters={applyFilters}
      />
      <Modal visible={showFeatureNotice} transparent animationType="fade">
        <FeatureInProgress onClose={handleCloseFeatureNotice} />
      </Modal>
    </Block>
  );
};

export default ProductHeader;
