import React, { useState, useEffect } from 'react';
import { ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { TextField, Button } from '@components';
import { ProductType } from 'firebase/types';

interface ProductInfoTabProps {
  onChange: (data: any) => void;
}

const ProductInfoTab = ({ onChange }: ProductInfoTabProps) => {
  const [productInfo, setProductInfo] = useState<any>({
    name: '',
    type: ProductType.GOODS,
    costPrice: 0,
    sellingPrice: 0,
    description: '',
    group: '',
    brand: '',
    location: '',
    commissionType: 'percentage',
    commissionValue: 0,
    inventory: { current: 0, minStock: 0, maxStock: 0 },
    weight: '',
  });

  // Cập nhật dữ liệu khi thay đổi trong form
  const handleChange = (field: string, value: any) => {
    const updatedProductInfo = { ...productInfo, [field]: value };
    setProductInfo(updatedProductInfo);
    onChange(updatedProductInfo); // Truyền dữ liệu lên parent component
  };
  return (
    <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
      <Block>
        <Text type="semiBold16">Thông tin sản phẩm</Text>

        {/* Tên sản phẩm */}
        <TextField
          label="Tên sản phẩm"
          placeholder="Nhập tên sản phẩm"
          value={productInfo.name}
          onChangeText={(value) => handleChange('name', value)}
        />

        {/* Loại sản phẩm */}
        <TextField
          label="Loại sản phẩm"
          placeholder="Chọn loại sản phẩm"
          value={productInfo.type}
          onChangeText={(value) => handleChange('type', value)}
        />

        {/* Nhóm hàng */}
        <TextField
          label="Nhóm hàng"
          placeholder="Nhập nhóm hàng"
          value={productInfo.group}
          onChangeText={(value) => handleChange('group', value)}
        />

        {/* Thương hiệu */}
        <TextField
          label="Thương hiệu"
          placeholder="Nhập thương hiệu"
          value={productInfo.brand}
          onChangeText={(value) => handleChange('brand', value)}
        />

        {/* Vị trí */}
        <TextField
          label="Vị trí"
          placeholder="Nhập vị trí"
          value={productInfo.location}
          onChangeText={(value) => handleChange('location', value)}
        />

        {/* Hoa hồng */}
        <TextField
          label="Hoa hồng"
          placeholder="Nhập giá trị hoa hồng"
          value={String(productInfo.commissionValue)}
          keyboardType="numeric"
          onChangeText={(value) => handleChange('commissionValue', Number(value))}
        />

        {/* Loại hoa hồng */}
        <TextField
          label="Loại hoa hồng"
          placeholder="Chọn loại hoa hồng"
          value={productInfo.commissionType}
          onChangeText={(value) => handleChange('commissionType', value)}
        />

        {/* Giá vốn */}
        <TextField
          label="Giá vốn"
          placeholder="Nhập giá vốn"
          value={String(productInfo.costPrice)}
          keyboardType="numeric"
          onChangeText={(value) => handleChange('costPrice', Number(value))}
        />

        {/* Giá bán */}
        <TextField
          label="Giá bán"
          placeholder="Nhập giá bán"
          value={String(productInfo.sellingPrice)}
          keyboardType="numeric"
          onChangeText={(value) => handleChange('sellingPrice', Number(value))}
        />

        {/* Tồn kho */}
        <TextField
          label="Tồn kho"
          placeholder="Nhập tồn kho"
          value={String(productInfo.inventory.current)}
          keyboardType="numeric"
          onChangeText={(value) => handleChange('inventory', { current: Number(value) })}
        />

        {/* Trọng lượng */}
        <TextField
          label="Trọng lượng"
          placeholder="Nhập trọng lượng"
          value={productInfo.weight}
          onChangeText={(value) => handleChange('weight', value)}
        />


      </Block>
    </ScrollView >
  );
};

export default ProductInfoTab;