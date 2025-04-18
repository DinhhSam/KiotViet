import React, { useState } from 'react';
import { TextInput, TouchableOpacity } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { Image } from '@components/base/Image';
import { filter, impost, list, magnify, plus } from '@config/images';
import ProductCreateModal from '@screens/main/ListOfGoods/product-create/ProductCreateModal';

const ProductHeader = () => {
  const [showMenu, setShowMenu] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  return (
    <Block className="flex-row items-center bg-gray-100 px-4 py-3 relative z-50">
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

      {/* Nút + và dropdown */}
      <Block className="relative mr-2">
        <TouchableOpacity
          className="bg-green-500 px-3 py-2 rounded"
          onPress={() => setShowMenu(!showMenu)}
        >
          <Image source={plus} className="w-5 h-5" />
        </TouchableOpacity>

        {showMenu && (
          <Block className="absolute right-0 top-full w-64 bg-white rounded border border-gray-300 shadow z-50">
            <TouchableOpacity
              className="px-4 py-3 border-b border-gray-200"
              onPress={() => {
                setShowCreateModal(true);
                setShowMenu(false);
              }}
            >
              <Text className="text-sm text-gray-800" type={'regular14'}>
                Thêm hàng hoá
              </Text>
            </TouchableOpacity>
            <TouchableOpacity className="px-4 py-3 border-b border-gray-200">
              <Text className="text-sm text-gray-800" type={'regular14'}>
                Thêm dịch vụ
              </Text>
            </TouchableOpacity>
            <TouchableOpacity className="px-4 py-3">
              <Text className="text-sm text-gray-800" type={'regular14'}>
                Thêm combo - đóng gói
              </Text>
            </TouchableOpacity>
          </Block>
        )}
      </Block>

      <TouchableOpacity className="bg-green-500 px-3 py-2 rounded mr-2">
        <Image source={impost} className="w-5 h-5" />
      </TouchableOpacity>

      <TouchableOpacity className="bg-green-500 px-3 py-2 rounded">
        <Image source={list} className="w-5 h-5" />
      </TouchableOpacity>

      {/* Modal tạo hàng hoá */}
      <ProductCreateModal visible={showCreateModal} onClose={() => setShowCreateModal(false)} />
    </Block>
  );
};

export default ProductHeader;
