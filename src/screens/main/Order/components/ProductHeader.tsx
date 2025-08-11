import React, { useState } from 'react';
import { Modal, Pressable, TextInput, TouchableOpacity } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { Image } from '@components/base/Image';
import { filter, magnify } from '@config/images';
import ImportExcel from './ImportExcel';
import ExportExcel from './ExportExcel';
import FilterModal from '../Filter/FilterModal';
import DeleteMultipleOrders from './DeleteMultipleOrders';
import AntDesign from '@expo/vector-icons/AntDesign';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import Feather from '@expo/vector-icons/Feather';
import { CheckBox } from '@components';
import { DrawerParamList } from '@navigation/Stack';
import { requestCloseDrawer, requestNavigate } from '@services/NavigationService';
import FeatureInProgress from '@components/common/FeatureInProgress';
import routes from '@navigation/routes';

const ProductHeader = ({
  products,
  setProducts,
  applyFilters,
  branchId,
  currentFilters,
  fetchOrders,
  deleteMultipleOrders,
  selectedCount = 0,
}: any) => {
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

  const handleImportSuccess = async () => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
  };

  return (
    <Block className="relative z-50 flex-row items-center px-6 py-4">
      <TouchableOpacity className="mr-4" onPress={() => setShowFilterModal(true)}>
        <Image source={filter} className="h-6 w-6" />
      </TouchableOpacity>

      <Block className="mr-4 flex-1 flex-row items-center rounded border border-gray-300 bg-white px-4 py-3">
        <Image source={magnify} className="mr-3 h-5 w-5" />
        <TextInput
          placeholder="Theo mã, tên hàng"
          placeholderTextColor="#6b7280"
          className="flex-1 text-lg text-gray-800"
          value={searchQuery}
          onChangeText={handleSearch}
        />
      </Block>

      {/* Thêm hoá đơn */}
      <Block className="relative mr-4">
        <TouchableOpacity
          className="rounded bg-green-500 px-4 py-3"
          onPress={() => {
            setShowMenu(!showMenu);
            setShowFile(false);
          }}>
          <AntDesign name="plus" size={24} color="#fff" />
        </TouchableOpacity>
        {showMenu && (
          <Block className="absolute right-0 top-full z-50 w-72 rounded border border-gray-300 bg-white shadow-lg">
            <TouchableOpacity
              className="border-b border-gray-200 px-6 py-4"
              onPress={() => navigateTo(routes.PAYMENT)}>
              <Text className="text-lg text-gray-800" type="regular14">
                Thêm hoá đơn
              </Text>
            </TouchableOpacity>
          </Block>
        )}
      </Block>

      {/* Import / Export */}
      <Block className="relative mr-4">
        <TouchableOpacity
          className="rounded bg-green-500 px-4 py-3"
          onPress={() => {
            setShowFile(!showFile);
            setShowMenu(false);
          }}>
          <FontAwesome name="file" size={24} color="#fff" />
        </TouchableOpacity>
        {showFile && (
          <Block className="absolute right-0 top-full z-50 w-72 rounded border border-gray-300 bg-white p-4 shadow-lg">
            <ImportExcel
              renderAsDropdownItem={true}
              branchId={branchId}
              onImportSuccess={handleImportSuccess}
            />
            <ExportExcel
              renderAsDropdownItem={true}
              products={products}
              onExport={() => {
                setShowFile(false);
              }}
            />
          </Block>
        )}
      </Block>

      {/* Nút xóa nhiều hóa đơn */}
      <DeleteMultipleOrders
        selectedCount={selectedCount}
        onDelete={deleteMultipleOrders}
        disabled={false}
      />

      {/* Nút menu mở rộng */}
      {/* <TouchableOpacity
        className="flex-row items-center justify-center rounded bg-green-500 px-4 py-3"
        onPress={() => {
          setIsMenuVisible(!isMenuVisible);
          setShowMenu(false);
          setShowFile(false);
        }}>
        <Feather name="menu" size={24} color="#fff" style={{ marginRight: 8 }} />
        <AntDesign name="caretdown" size={16} color="#fff" />
      </TouchableOpacity> */}

      {/* Thanh menu xổ xuống */}
      {/* {isMenuVisible && (
        <Block className="absolute right-6 top-16 mt-3 w-[600px] rounded-lg border border-gray-300 bg-white p-4 shadow-lg">
          <Block className="flex-row">
            <Block className="flex-1">
              {menuItems.slice(0, 12).map((item, index) => (
                <Pressable key={index} className="mt-2 flex-row items-center py-2">
                  <CheckBox value={item.checked} onValueChange={() => toggleMenuItem(index)} />
                  <Text type="medium14" className="ml-3 text-lg text-gray-700">
                    {item.label}
                  </Text>
                </Pressable>
              ))}
            </Block>
            <Block className="ml-6 flex-1">
              {menuItems.slice(12).map((item, index) => (
                <Pressable key={index} className="mt-2 flex-row items-center py-2">
                  <CheckBox value={item.checked} onValueChange={() => toggleMenuItem(index + 12)} />
                  <Text type="medium14" className="ml-3 text-lg text-gray-700">
                    {item.label}
                  </Text>
                </Pressable>
              ))}
            </Block>
          </Block>
        </Block>
      )} */}

      <FilterModal
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        onApplyFilters={applyFilters}
        currentFilters={currentFilters}
      />
      <Modal visible={showFeatureNotice} transparent animationType="fade">
        <FeatureInProgress onClose={handleCloseFeatureNotice} />
      </Modal>
    </Block>
  );
};

export default ProductHeader;
