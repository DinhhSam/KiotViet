import React from 'react';
import { Image, TouchableOpacity } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import Entypo from '@expo/vector-icons/Entypo';
import { Alert } from 'react-native';
import { Block, Text } from '@components';

const ProductDetail = ({ row }:any) => {
  const handleUpdate = () => {
    Alert.alert('Cập nhật', `Cập nhật sản phẩm ${row.id}`);
  };

  const handlePrintLabel = () => {
    Alert.alert('In tem mã', `In tem mã cho sản phẩm ${row.id}`);
  };

  const handleCopy = () => {
    Alert.alert('Sao chép', `Sao chép sản phẩm ${row.id}`);
  };

  const handleStopBusiness = () => {
    Alert.alert('Ngừng kinh doanh', `Ngừng kinh doanh sản phẩm ${row.id}`);
  };

  const handleDelete = () => {
    Alert.alert('Xóa', `Xóa sản phẩm ${row.id}`);
  };

  return (
    <Block className="p-4">
      <Text type="bold12" className="mb-2 text-center text-lg font-bold">
        {row.name}
      </Text>
      <Block className="mb-4 flex-row justify-center">
        <Block className="mx-1 flex-row items-center rounded bg-green-500 px-2 py-1">
          <AntDesign name="check" size={16} color="#fff" />
          <Text type="bold12" className="ml-1 text-xs text-white">
            Bán trực tiếp
          </Text>
        </Block>
        <Block className="mx-1 flex-row items-center rounded bg-red-500 px-2 py-1">
          <AntDesign name="close" size={16} color="#fff" />
          <Text type="bold12" className="ml-1 text-xs text-white">
            Không tích điểm
          </Text>
        </Block>
      </Block>
      <Image
        source={{ uri: row.image }}
        className="mb-4 h-32 w-32 self-center"
        resizeMode="contain"
      />
      <Block className="mb-4">
        {row?.id && (
          <>
            <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
              Mã hàng: {row.id}
            </Text>
            <Block className="mt-1 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.description && (
          <>
            <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
              Mô tả: {row.description}
            </Text>
            <Block className="mt-1 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.group && (
          <>
            <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
              Nhóm hàng: {row.group}
            </Text>
            <Block className="mt-1 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.type && (
          <>
            <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
              Loại hàng: {row.type}
            </Text>
            <Block className="mt-1 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.brand && (
          <>
            <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
              Thuong hiệu: {row.brand}
            </Text>
            <Block className="mt-1 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.note && (
          <>
            <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
              Ghi chú đặt hàng: {row.note}
            </Text>
            <Block className="mt-1 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.stockLimit && (
          <>
            <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
              Định mức tồn: {row.stockLimit}
            </Text>
            <Block className="mt-1 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.salePrice && (
          <>
            <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
              Giá bán: {row.salePrice.toLocaleString()}
            </Text>
            <Block className="mt-1 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.capitalPrice && (
          <>
            <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
              Giá vốn: {row.capitalPrice.toLocaleString()}
            </Text>
            <Block className="mt-1 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.supplier && (
          <>
            <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
              Nhà cung cấp: {row.supplier}
            </Text>
            <Block className="mt-1 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.weight && (
          <>
            <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
              Trọng lượng: {row.weight}
            </Text>
            <Block className="mt-1 h-[1px] w-full bg-gray-300" />
          </>
        )}
        {row?.position && (
          <>
            <Text type="bold12" className="mt-2 text-sm font-bold text-gray-600">
              Vị trí: {row.position}
            </Text>
          </>
        )}
      </Block>
      <Block className="flex-row flex-wrap justify-center">
        <TouchableOpacity
          className="m-1 flex-row items-center justify-center rounded bg-green-500 px-4 py-2"
          onPress={handleUpdate}
        >
          <AntDesign name="check" size={15} color="#fff" />
          <Text type="bold12" className="text-center text-sm font-bold text-white">
            Cập nhật
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="m-1 flex-row items-center justify-center rounded bg-gray-500 px-4 py-2"
          onPress={handlePrintLabel}
        >
          <MaterialCommunityIcons name="barcode" size={24} color="#fff" />
          <Text type="bold12" className="ml-2 text-center text-sm font-bold text-white">
            In tem mã
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="m-1 flex-row items-center justify-center rounded bg-green-500 px-4 py-2"
          onPress={handleCopy}
        >
          <FontAwesome6 name="copy" size={15} color="#fff" />
          <Text type="bold12" className="ml-2 text-center text-sm font-bold text-white">
            Sao chép
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="m-1 flex-row items-center justify-end rounded bg-red-500 px-4 py-2"
          onPress={handleStopBusiness}
        >
          <Entypo name="lock" size={15} color="#fff" />
          <Text type="bold12" className="ml-2 text-center text-sm font-bold text-white">
            Ngừng kinh doanh
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="m-1 flex-row items-center justify-center rounded bg-red-500 px-4 py-2"
          onPress={handleDelete}
        >
          <AntDesign name="delete" size={15} color="#fff" />
          <Text type="bold12" className="ml-2 text-center text-sm font-bold text-white">
            Xóa
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="m-1 flex-row items-center justify-end rounded bg-red-500 px-4 py-2"
          onPress={handleDelete}
        >
          <AntDesign name="shoppingcart" size={18} color="#fff" />
          <Text type="bold12" className="ml-2 text-center text-sm font-bold text-white">
            Nhập hàng
          </Text>
        </TouchableOpacity>
      </Block>
    </Block>
  );
};

export default ProductDetail;