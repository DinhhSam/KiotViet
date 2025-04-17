import React from 'react';
import { TextInput, TouchableOpacity } from 'react-native';
import { Text, Block, Image } from '@components';
import { filter, impost, list, magnify, plus } from '@config/images';

const ProductHeader = () => {
  return (
    <Block className="flex-row items-center bg-gray-100 px-4 py-3">
      <TouchableOpacity className="mr-3">
        <Image source={filter} className="w-5 h-5" />
      </TouchableOpacity>

      <Block className="flex-1 flex-row items-center bg-white rounded px-3 py-2 mr-3 border border-gray-300">
        <Image source={magnify} className="w-4 h-4 mr-2" />
        <TextInput
          placeholder="Theo mã, tên hàng"
          placeholderTextColor="#6b7280"
          className="flex-1 text-sm text-gray-800"
        />
      </Block>

      <TouchableOpacity className="bg-green-500 px-3 py-2 rounded mr-2">
        <Image source={plus} className="w-5 h-5" />
      </TouchableOpacity>

      <TouchableOpacity className="bg-green-500 px-3 py-2 rounded mr-2">
        <Image source={impost} className="w-5 h-5" />
      </TouchableOpacity>

      <TouchableOpacity className="bg-green-500 px-3 py-2 rounded">
        <Image source={list} className="w-5 h-5" />
      </TouchableOpacity>
    </Block>
  );
};

export default ProductHeader;
