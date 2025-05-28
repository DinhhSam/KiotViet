import React, { useState, useEffect } from 'react';
import { FlatList, TouchableOpacity, Switch, Image } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { TextField } from '@components';
import { Picker } from '@react-native-picker/picker';
import { ProductType, Category, Brand } from 'firebase/types';
import productService from 'firebase/service/productService';
import * as ImagePicker from 'expo-image-picker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAppSelector } from '@hooks';


interface ProductInfoTabProps {
  onChange: (data: any) => void;
  initialType: ProductType;
  branchId: string;
  initialData: any;
}

const ProductInfoTab = ({ onChange, initialType, branchId, initialData }: ProductInfoTabProps) => {
  const [productInfo, setProductInfo] = useState({
    name: initialData?.name || '',
    type: initialData?.type || initialType,
    costPrice: initialData?.costPrice || 0,
    sellingPrice: initialData?.sellingPrice || 0,
    group: initialData?.group || '',
    brand: initialData?.brand || '',
    locate: initialData?.locate || '',
    commissionType: initialData?.commission?.type || 'percentage',
    commissionValue: initialData?.commission?.value || 0,
    inventory: initialData?.inventory || { current: 0 },
    weight: initialData?.weight || '',
    priceSheet: initialData?.priceSheet || '',
    itemDetails: initialData?.itemDetails || [],
    isDirectSales: initialData?.isDirectSales ?? true,
    isActive: initialData?.isActive ?? true,
    imgs: initialData?.imgs || [],
    tempComboId: '',
    tempComboQuantity: '',
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [newCategoryName, setNewCategoryName] = useState(''); // Thêm state để nhập tên danh mục mới

  useEffect(() => {
    setProductInfo((prev) => ({ ...prev, type: initialType }));
    const fetchData = async () => {
      try {
        const categoriesData = await productService.getAllProductCategories(branchId);
        const brandsData = await productService.getAllBrands(branchId);
        setCategories(categoriesData);
        setBrands(brandsData);
      } catch (error) {
        console.error('Lỗi khi lấy danh mục/thương hiệu:', error);
      }
    };
    fetchData();
  }, [initialType, branchId]);

  const validateField = (field: string, value: any) => {
    if (['name', 'group', 'costPrice', 'sellingPrice', 'commissionType', 'commissionValue'].includes(field)) {
      if (value === '' || value === undefined || value === null) {
        setErrors((prev) => ({ ...prev, [field]: 'Trường này là bắt buộc' }));
      } else {
        setErrors((prev) => ({ ...prev, [field]: '' }));
      }
    } else if (field === 'inventory') {
      if (value === undefined || value === null || value === '') {
        setErrors((prev) => ({ ...prev, 'inventory.current': 'Trường này là bắt buộc' }));
      } else if (isNaN(value) || value < 0) {
        setErrors((prev) => ({ ...prev, 'inventory.current': 'Vui lòng nhập số không âm' }));
      } else {
        setErrors((prev) => ({ ...prev, 'inventory.current': '' }));
      }
    }
  };

  const handleChange = (field: string, value: any) => {
    let updatedProductInfo = { ...productInfo };
    if (field === 'inventory') {
      updatedProductInfo = { ...productInfo, inventory: value };
    } else if (['costPrice', 'sellingPrice', 'commissionValue'].includes(field)) {
      updatedProductInfo[field] = value === '' ? '' : Number(value);
    } else {
      updatedProductInfo[field] = value;
    }
    setProductInfo(updatedProductInfo);
    validateField(field, field === 'inventory' ? updatedProductInfo.inventory.current : value);
    onChange({
      ...updatedProductInfo,
      category: categories.find((cat) => cat.id === updatedProductInfo.group),
      brand: brands.find((b) => b.id === updatedProductInfo.brand),
      commission: { type: updatedProductInfo.commissionType, value: updatedProductInfo.commissionValue },
    });
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert('Vui lòng cấp quyền truy cập thư viện ảnh!');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
    });
    if (!result.canceled) {
      handleChange('imgs', result.assets.map((asset) => asset.uri));
    }
  };

  const removeImage = (index: number) => {
    const updatedImgs = [...productInfo.imgs];
    updatedImgs.splice(index, 1);
    handleChange('imgs', updatedImgs);
  };

  const addComboItem = () => {
    if (productInfo.tempComboId && productInfo.tempComboQuantity) {
      const newItemDetails = [
        ...productInfo.itemDetails,
        { id: productInfo.tempComboId, quantity: Number(productInfo.tempComboQuantity) },
      ];
      setProductInfo((prev) => ({
        ...prev,
        itemDetails: newItemDetails,
        tempComboId: '',
        tempComboQuantity: '',
      }));
      handleChange('itemDetails', newItemDetails);
    }
  };

  const removeComboItem = (index: number) => {
    const updatedItemDetails = [...productInfo.itemDetails];
    updatedItemDetails.splice(index, 1);
    handleChange('itemDetails', updatedItemDetails);
  };

  // Hàm tạo danh mục mới
  const createNewCategory = async () => {
    if (!newCategoryName) {
      alert('Vui lòng nhập tên danh mục!');
      return;
    }
    try {
      const newCategory = {
        name: newCategoryName,
        branchId,
      };
      const newCategoryId = await productService.createProductCategory(newCategory);
      const newCategoryData = await productService.getProductCategoryById({ id: newCategoryId, branchId });
      if (newCategoryData) {
        setCategories((prev) => [...prev, newCategoryData]);
        handleChange('group', newCategoryId); // Cập nhật danh mục mới được chọn
        setNewCategoryName('');
        alert('Tạo danh mục thành công!');
      }
    } catch (error) {
      console.error('Lỗi khi tạo danh mục:', error);
      alert('Không thể tạo danh mục!');
    }
  };

  const sections = [
    {
      title: 'Thông tin cơ bản',
      content: (
        <Block className="space-y-4">
          <Block className="mb-4">
            <Text type="regular14" className="mb-1 text-gray-600">Tên sản phẩm *</Text>
            <TextField
              placeholder="Nhập tên sản phẩm"
              value={productInfo.name}
              onChangeText={(value) => handleChange('name', value)}
            />
            {errors.name && <Text className="text-red-500 text-xs mt-1">{errors.name}</Text>}
          </Block>

          <Block className="mb-4">
            <Text type="regular14" className="mb-1 text-gray-600">Loại sản phẩm *</Text>
            <Block row className="flex-wrap gap-x-2 gap-y-2">
              {[
                { label: 'Hàng hóa', value: ProductType.GOODS },
                { label: 'Dịch vụ', value: ProductType.SERVICE },
                { label: 'Combo', value: ProductType.COMBO },
              ].map((item) => (
                <TouchableOpacity
                  key={item.value}
                  onPress={() => handleChange('type', item.value)}
                  className={`flex-1 min-w-[100px] items-center justify-center py-2 rounded-lg ${
                    productInfo.type === item.value ? 'bg-blue-500' : 'bg-gray-200'
                  }`}
                >
                  <Text
                    className={`${productInfo.type === item.value ? 'text-white' : 'text-gray-700'} text-sm font-medium`}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </Block>
          </Block>

          <Block className="mb-4">
            <Text type="regular14" className="mb-1 text-gray-600">Nhóm hàng *</Text>
            <Block className="border border-gray-300 rounded-lg bg-gray-50">
              <Picker
                selectedValue={productInfo.group}
                onValueChange={(value) => handleChange('group', value)}
                style={{ height: 50 }}
              >
                <Picker.Item label="Chọn nhóm hàng" value="" />
                {categories.map((category) => (
                  <Picker.Item key={category.id} label={category.name} value={category.id} />
                ))}
              </Picker>
            </Block>
            {errors.group && <Text className="text-red-500 text-xs mt-1">{errors.group}</Text>}
            {/* Thêm input để tạo danh mục mới */}
            <Block className="mt-4">
              <Text type="regular14" className="mb-1 text-gray-600">Tạo danh mục mới</Text>
              <TextField
                placeholder="Nhập tên danh mục mới"
                value={newCategoryName}
                onChangeText={setNewCategoryName}
              />
              <TouchableOpacity
                onPress={createNewCategory}
                className="mt-2 items-center justify-center rounded-lg bg-blue-500 py-3"
              >
                <Text className="text-white text-sm font-medium">Tạo danh mục</Text>
              </TouchableOpacity>
            </Block>
          </Block>

          <Block className="mb-4">
            <Text type="regular14" className="mb-1 text-gray-600">Thương hiệu</Text>
            <Block className="border border-gray-300 rounded-lg bg-gray-50">
              <Picker
                selectedValue={productInfo.brand}
                onValueChange={(value) => handleChange('brand', value)}
                style={{ height: 50 }}
              >
                <Picker.Item label="Chọn thương hiệu" value="" />
                {brands.map((brand) => (
                  <Picker.Item key={brand.id} label={brand.name} value={brand.id} />
                ))}
              </Picker>
            </Block>
          </Block>
        </Block>
      ),
    },
    {
      title: 'Giá và hoa hồng',
      content: (
        <Block className="space-y-4">
          <Block className="mb-4">
            <Text type="regular14" className="mb-1 text-gray-600">Giá vốn *</Text>
            <TextField
              placeholder="Nhập giá vốn"
              value={productInfo.costPrice !== undefined ? String(productInfo.costPrice) : ''}
              keyboardType="numeric"
              onChangeText={(value) => handleChange('costPrice', value)}
            />
            {errors.costPrice && <Text className="text-red-500 text-xs mt-1">{errors.costPrice}</Text>}
          </Block>

          <Block className="mb-4">
            <Text type="regular14" className="mb-1 text-gray-600">Giá bán *</Text>
            <TextField
              placeholder="Nhập giá bán"
              value={productInfo.sellingPrice !== undefined ? String(productInfo.sellingPrice) : ''}
              keyboardType="numeric"
              onChangeText={(value) => handleChange('sellingPrice', value)}
            />
            {errors.sellingPrice && <Text className="text-red-500 text-xs mt-1">{errors.sellingPrice}</Text>}
          </Block>

          <Block className="mb-4">
            <Text type="regular14" className="mb-1 text-gray-600">Loại hoa hồng *</Text>
            <TextField
              placeholder="Chọn loại hoa hồng (percentage/fixed)"
              value={productInfo.commissionType}
              onChangeText={(value) => handleChange('commissionType', value)}
            />
            {errors.commissionType && <Text className="text-red-500 text-xs mt-1">{errors.commissionType}</Text>}
          </Block>

          <Block className="mb-4">
            <Text type="regular14" className="mb-1 text-gray-600">Giá trị hoa hồng *</Text>
            <TextField
              placeholder="Nhập giá trị hoa hồng"
              value={productInfo.commissionValue !== undefined ? String(productInfo.commissionValue) : ''}
              keyboardType="numeric"
              onChangeText={(value) => handleChange('commissionValue', value)}
            />
            {errors.commissionValue && <Text className="text-red-500 text-xs mt-1">{errors.commissionValue}</Text>}
          </Block>

          <Block className="mb-4">
            <Text type="regular14" className="mb-1 text-gray-600">Bảng giá</Text>
            <TextField
              placeholder="Nhập ID bảng giá"
              value={productInfo.priceSheet}
              onChangeText={(value) => handleChange('priceSheet', value)}
            />
          </Block>
        </Block>
      ),
    },
    {
      title: 'Tồn kho và trọng lượng',
      content: (
        <Block className="space-y-4">
          <Block className="mb-4">
            <Text type="regular14" className="mb-1 text-gray-600">Tồn kho hiện tại *</Text>
            <TextField
              placeholder="Nhập tồn kho"
              value={productInfo.inventory.current !== undefined ? String(productInfo.inventory.current) : ''}
              keyboardType="numeric"
              onChangeText={(value) => {
                if (value === '' || /^\d*$/.test(value)) {
                  handleChange('inventory', { ...productInfo.inventory, current: value === '' ? 0 : Number(value) });
                }
              }}
            />
            {errors['inventory.current'] && <Text className="text-red-500 text-xs mt-1">{errors['inventory.current']}</Text>}
          </Block>

          <Block className="mb-4">
            <Text type="regular14" className="mb-1 text-gray-600">Trọng lượng</Text>
            <TextField
              placeholder="Nhập trọng lượng"
              value={productInfo.weight}
              onChangeText={(value) => handleChange('weight', value)}
            />
          </Block>

          <Block className="mb-4">
            <Text type="regular14" className="mb-1 text-gray-600">Vị trí</Text>
            <TextField
              placeholder="Nhập vị trí"
              value={productInfo.locate}
              onChangeText={(value) => handleChange('locate', value)}
            />
          </Block>
        </Block>
      ),
    },
    ...(productInfo.type === ProductType.COMBO
      ? [
          {
            title: 'Chi tiết combo',
            content: (
              <Block className="space-y-4">
                <Block className="mb-4">
                  <TextField
                    placeholder="Nhập ID sản phẩm"
                    value={productInfo.tempComboId}
                    onChangeText={(value) => setProductInfo((prev) => ({ ...prev, tempComboId: value }))}
                  />
                  <TextField
                    placeholder="Nhập số lượng"
                    keyboardType="numeric"
                    value={productInfo.tempComboQuantity}
                    onChangeText={(value) => setProductInfo((prev) => ({ ...prev, tempComboQuantity: value }))}
                  />
                  <TouchableOpacity
                    onPress={addComboItem}
                    className="items-center justify-center rounded-lg bg-blue-500 py-3"
                  >
                    <Text className="text-white text-sm font-medium">Thêm sản phẩm vào combo</Text>
                  </TouchableOpacity>
                </Block>
                <FlatList
                  data={productInfo.itemDetails}
                  keyExtractor={(item, index) => index.toString()}
                  renderItem={({ item, index }) => (
                    <Block className="flex-row justify-between items-center p-3 bg-gray-100 rounded-lg mb-2">
                      <Text className="text-gray-700">ID: {item.id}, Số lượng: {item.quantity}</Text>
                      <TouchableOpacity onPress={() => removeComboItem(index)}>
                        <Icon name="delete" size={24} color="#ef4444" />
                      </TouchableOpacity>
                    </Block>
                  )}
                  nestedScrollEnabled
                />
              </Block>
            ),
          },
        ]
      : []),
    {
      title: 'Trạng thái',
      content: (
        <Block className="space-y-4">
          <Block row className="justify-between items-center mb-4">
            <Text type="regular14" className="text-gray-600">Bán trực tiếp *</Text>
            <Switch
              value={productInfo.isDirectSales}
              onValueChange={(value) => handleChange('isDirectSales', value)}
              trackColor={{ false: '#d1d5db', true: '#3b82f6' }}
              thumbColor={productInfo.isDirectSales ? '#ffffff' : '#f3f4f6'}
            />
          </Block>
          <Block row className="justify-between items-center">
            <Text type="regular14" className="text-gray-600">Kích hoạt *</Text>
            <Switch
              value={productInfo.isActive}
              onValueChange={(value) => handleChange('isActive', value)}
              trackColor={{ false: '#d1d5db', true: '#3b82f6' }}
              thumbColor={productInfo.isActive ? '#ffffff' : '#f3f4f6'}
            />
          </Block>
        </Block>
      ),
    },
    {
      title: 'Ảnh sản phẩm',
      content: (
        <Block className="space-y-4">
          <TouchableOpacity
            onPress={pickImage}
            className="flex-row items-center justify-center rounded-lg bg-blue-500 py-3"
          >
            <Icon name="image" size={20} color="#ffffff" />
            <Text className="text-white text-sm font-medium ml-2">Chọn ảnh sản phẩm</Text>
          </TouchableOpacity>
          <FlatList
            horizontal
            data={productInfo.imgs}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item, index }) => (
              <Block className="relative mr-2">
                <Image source={{ uri: item }} className="w-20 h-20 rounded-lg" />
                <TouchableOpacity
                  onPress={() => removeImage(index)}
                  className="absolute top-0 right-0 bg-red-500 rounded-full p-1"
                >
                  <Icon name="close" size={16} color="#ffffff" />
                </TouchableOpacity>
              </Block>
            )}
            nestedScrollEnabled
          />
        </Block>
      ),
    },
  ];

  const renderSection = ({ item }: { item: { title: string; content: JSX.Element } }) => (
    <Block className="bg-white p-4 rounded-xl shadow-md border border-gray-200 mb-4">
      <Text type="semiBold16" className="mb-4 text-gray-800">{item.title}</Text>
      {item.content}
    </Block>
  );

  return (
    <FlatList
      data={sections}
      renderItem={renderSection}
      keyExtractor={(item) => item.title}
      contentContainerStyle={{ padding: 16, backgroundColor: '#f5f5f5' }}
      keyboardShouldPersistTaps="handled"
    />
  );
};

export default ProductInfoTab;