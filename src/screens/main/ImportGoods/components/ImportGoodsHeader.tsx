import React, { useState } from 'react';
import { TextInput, TouchableOpacity, Platform } from 'react-native';
import { Block } from '@components/base/Block';
import { Image } from '@components/base/Image';
import { filter, magnify, plus, list } from '@config/images';
import { useNavigation } from '@react-navigation/native';
import FilterModal from './Filter'; // Cập nhật import
import { Text } from '@components';

type Props = {
  onSearch: (code: string) => void;
  onFilter: (orders: any[]) => void; // Thêm prop onFilter
};

const ImportGoodsHeader = ({ onSearch, onFilter }: Props) => {
  const navigation = useNavigation();
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [searchText, setSearchText] = useState<string>('');

  const toggleFilterModal = () => {
    setIsFilterModalVisible(!isFilterModalVisible);
  };

  const handleSearchTextChange = (text: string) => {
    setSearchText(text);
    onSearch(text);
  };

  return (
    <Block className="flex-row items-center bg-gray-100 px-4 py-3">
      <TouchableOpacity className="mr-3" onPress={toggleFilterModal}>
        <Image source={filter} className="tint-blue-600 h-5 w-5" />
      </TouchableOpacity>

      <Block className="mr-3 flex-1 flex-row items-center rounded border border-gray-300 bg-white px-3 py-2">
        <Image source={magnify} className="tint-gray-500 mr-2 h-4 w-4" />
        <TextInput
          placeholder="Theo mã phiếu nhập"
          placeholderTextColor="#6b7280"
          className="flex-1 text-sm text-gray-800"
          value={searchText}
          onChangeText={handleSearchTextChange}
        />
      </Block>

      <TouchableOpacity
        onPress={() => navigation.navigate('ImportGoodsCreate')}
        className="bg-green-500 px-3 py-2 rounded flex-row items-center mr-2"
      >
        <Image source={plus} className="w-5 h-5 tint-white" />
      </TouchableOpacity>

      <TouchableOpacity className="flex-row items-center rounded bg-green-500 px-3 py-2">
        <Image source={list} className="tint-white mr-1 h-5 w-5" />
      </TouchableOpacity>

      <FilterModal
        visible={isFilterModalVisible}
        onClose={toggleFilterModal}
        onFilter={onFilter}
      />
    </Block>
  );
};

export default ImportGoodsHeader;