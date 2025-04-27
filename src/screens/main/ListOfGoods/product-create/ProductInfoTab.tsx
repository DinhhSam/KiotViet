import React, { useState, useEffect } from 'react';
import { ScrollView, TouchableOpacity } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { TextField } from '@components';
import { ProductType } from 'firebase/types'; // Import ProductType for type checking

interface ProductInfoTabProps {
  onChange: (data: any) => void;
  initialType: ProductType; // Receive initial type as prop
}

const ProductInfoTab = ({ onChange, initialType }: ProductInfoTabProps) => {
  const [productInfo, setProductInfo] = useState<any>({
    name: '',
    type: initialType, // Set the initial type from props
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

  // Update the state when the type changes (from parent)
  useEffect(() => {
    setProductInfo((prev) => ({ ...prev, type: initialType }));
  }, [initialType]);

  const handleChange = (field: string, value: any) => {
    const updatedProductInfo = { ...productInfo, [field]: value };
    setProductInfo(updatedProductInfo);
    onChange(updatedProductInfo); // Send updated data to parent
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
        <Text type="semiBold16" style={{ marginTop: 16, marginBottom: 8 }}>
          Loại sản phẩm
        </Text>
        <Block row style={{ marginBottom: 16 }}>
          {[
            { label: 'Hàng hóa', value: ProductType.GOODS },
            { label: 'Dịch vụ', value: ProductType.SERVICE },
            { label: 'Combo Deere', value: ProductType.COMBO },
          ].map((item) => (
            <TouchableOpacity
              key={item.value}
              onPress={() => handleChange('type', item.value)}
              style={{
                backgroundColor: productInfo.type === item.value ? '#0066ff' : '#e0e0e0',
                paddingVertical: 8,
                paddingHorizontal: 12,
                borderRadius: 8,
                marginRight: 8,
              }}
            >
              <Text style={{ color: productInfo.type === item.value ? 'white' : 'black' }}>
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </Block>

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
    </ScrollView>
  );
};

export default ProductInfoTab;
