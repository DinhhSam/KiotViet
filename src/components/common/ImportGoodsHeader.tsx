import React, { useState } from 'react';
import { TextInput, TouchableOpacity, Platform } from 'react-native';
import { Block } from '@components/base/Block';
import { Image } from '@components/base/Image';
import { filter, magnify, plus, list } from '@config/images';
import { useNavigation } from '@react-navigation/native';
import Filter from '../../screens/main/ImportGoods/Filter';
import { Text } from '@components';
const ImportGoodsHeader = () => {
  const navigation = useNavigation();
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);

  const toggleFilterModal = () => {
    setIsFilterModalVisible(!isFilterModalVisible);
  };

  return (
    <Block className="flex-row items-center bg-gray-100 px-4 py-3">
      <TouchableOpacity className="mr-3" onPress={toggleFilterModal}>
        <Image source={filter} className="w-5 h-5 tint-blue-600" />
      </TouchableOpacity>

      <Block className="flex-1 flex-row items-center bg-white rounded px-3 py-2 mr-3 border border-gray-300">
        <Image source={magnify} className="w-4 h-4 mr-2 tint-gray-500" />
        <TextInput
          placeholder="Theo mã phiếu nhập"
          placeholderTextColor="#6b7280"
          className="flex-1 text-sm text-gray-800"
        />
      </Block>

      <TouchableOpacity
        onPress={() => navigation.navigate('ImportGoodsCreate')}
        className="bg-green-500 px-3 py-2 rounded flex-row items-center mr-2"
      >
        <Image source={plus} className="w-5 h-5 tint-white" />
      </TouchableOpacity>

      <TouchableOpacity className="bg-green-500 px-3 py-2 rounded flex-row items-center">
        <Image source={list} className="w-5 h-5 mr-1 tint-white" />
      </TouchableOpacity>

      <Filter visible={isFilterModalVisible} onClose={toggleFilterModal} />
    </Block>
  );
};

export default ImportGoodsHeader;
