import React, { useState } from 'react';
import { TextInput, TouchableOpacity } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { Image } from '@components/base/Image';
import { filter, impost, magnify, plus, list } from '@config/images';
import ProductCreateModal from '../product-create/ProductCreateModal';
import ImportExcel from './ImportExcel';
import ExportExcel from './ExportExcel';
import FilterModal from '../Filter/FilterModal';
import AntDesign from '@expo/vector-icons/AntDesign';
import FontAwesome from '@expo/vector-icons/FontAwesome';

const ProductHeader = ({ products, setProducts }: any) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showFile, setShowFile] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);

  return (
    <Block className="relative z-50 flex-row items-center bg-gray-100 px-4 py-3">
      <TouchableOpacity
        className="mr-3"
        onPress={() => {
          setShowFilterModal(true);
        }}>
        <Image source={filter} className="h-5 w-5" />
      </TouchableOpacity>
      <Block className="mr-3 flex-1 flex-row items-center rounded border border-gray-300 bg-white px-3 py-2">
        <Image source={magnify} className="mr-2 h-4 w-4" />
        <TextInput
          placeholder="Theo mã, tên hàng"
          placeholderTextColor="#6b7280"
          className="flex-1 text-sm text-gray-800"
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
              onPress={() => {
                setShowCreateModal(true);
                setShowMenu(false);
              }}>
              <Text className="text-sm text-gray-800" type={'regular14'}>
                Thêm hàng hoá
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="border-b border-gray-200 px-4 py-3"
              onPress={() => {
                setShowCreateModal(true);
                setShowMenu(false);
              }}>

              <Text className="text-sm text-gray-800" type={'regular14'}>
                Thêm dịch vụ
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="px-4 py-3"
              onPress={() => {
                setShowCreateModal(true);
                setShowMenu(false);
              }}>
              <Text className="text-sm text-gray-800" type={'regular14'}>
                Thêm combo - đóng gói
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
          <Block className="absolute right-0 top-full z-50 w-64 rounded border border-gray-300 bg-white shadow">
            <ImportExcel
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
            />
          </Block>
        )}
      </Block>
      <TouchableOpacity className="rounded bg-green-500 px-3 py-2">
        <Image source={list} className="h-5 w-5" />
      </TouchableOpacity>
      <ProductCreateModal visible={showCreateModal} onClose={() => setShowCreateModal(false)} />
      <FilterModal visible={showFilterModal} onClose={() => setShowFilterModal(false)} />
    </Block>
  );
};

export default ProductHeader;
