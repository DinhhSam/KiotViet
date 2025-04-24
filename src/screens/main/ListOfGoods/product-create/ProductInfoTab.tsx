import React, { useState } from 'react';
import { ScrollView, TouchableOpacity, FlatList } from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';

import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { TextField } from '@components/base/TextField';
import { CheckBox } from '@components/base/Checkbox';
import { Image } from '@components/base/Image';
import { Container } from '@components/base/Container';

import CommissionModal from './components/CommissionModal';
import AddGroupModal from './components/AddGroupModal';
import AddBrandModal from './components/AddBrandModal';
import AddLocationModal from './components/AddLocationModal';

const mockImages = [
  { id: '1', uri: 'https://cdn-app.kiotviet.vn/retailler/Content/img/default-product.png' },
  { id: '2', uri: 'https://cdn-icons-png.flaticon.com/512/1998/1998611.png' },
  { id: '3', uri: 'https://cdn-icons-png.flaticon.com/512/2662/2662503.png' },
];

const groupOptions = [
  { label: 'Che pham con trung chich hut', value: 'che-pham' },
  { label: 'DIỆT CHUỘT', value: 'diet-chuot' },
  { label: 'NẤM BỆNH', value: 'nam-benh' },
  { label: 'Phân', value: 'phan' },
  { label: 'Phân bón', value: 'phan-bon' },
];

const brandOptions = [
  { label: 'Bayer', value: 'bayer' },
  { label: 'Syngenta', value: 'syngenta' },
  { label: 'Anco', value: 'anco' },
];

const locationOptions = [
  { label: 'Kho A', value: 'kho-a' },
  { label: 'Kho B', value: 'kho-b' },
  { label: 'Kho C', value: 'kho-c' },
];

const dropdownStyle = {
  backgroundColor: 'white',
  borderColor: '#D1D5DB',
  minHeight: 40,
};

const ProductInfoTab = () => {
  const [isDirectSale, setIsDirectSale] = useState(true);

  const [showCommissionModal, setShowCommissionModal] = useState(false);
  const [showAddGroupModal, setShowAddGroupModal] = useState(false);
  const [showAddBrandModal, setShowAddBrandModal] = useState(false);
  const [showAddLocationModal, setShowAddLocationModal] = useState(false);

  const [groupOpen, setGroupOpen] = useState(false);
  const [groupValue, setGroupValue] = useState<string | null>(null);
  const [groupItems, setGroupItems] = useState(groupOptions);

  const [brandOpen, setBrandOpen] = useState(false);
  const [brandValue, setBrandValue] = useState<string | null>(null);
  const [brandItems, setBrandItems] = useState(brandOptions);

  const [locationOpen, setLocationOpen] = useState(false);
  const [locationValue, setLocationValue] = useState<string | null>(null);
  const [locationItems, setLocationItems] = useState(locationOptions);

  const handleAddGroup = (groupName: string) => {
    const newGroup = { label: groupName, value: groupName.toLowerCase().replace(/\s+/g, '-') };
    setGroupItems((prev) => [...prev, newGroup]);
    setGroupValue(newGroup.value);
  };

  const handleAddBrand = (brandName: string) => {
    const newBrand = { label: brandName, value: brandName.toLowerCase().replace(/\s+/g, '-') };
    setBrandItems((prev) => [...prev, newBrand]);
    setBrandValue(newBrand.value);
  };

  const handleAddLocation = (locationName: string) => {
    const newLocation = { label: locationName, value: locationName.toLowerCase().replace(/\s+/g, '-') };
    setLocationItems((prev) => [...prev, newLocation]);
    setLocationValue(newLocation.value);
  };

  const handleSave = () => console.log('Lưu sản phẩm');
  const handleSaveAndLink = () => console.log('Lưu và liên kết kênh bán');
  const handleSaveNew = () => console.log('Lưu thêm mới');
  const handleSaveAndCopy = () => console.log('Lưu và sao chép');
  const handleCancel = () => console.log('Bỏ qua');

  return (
    <Container>
      <Block className="flex-1 bg-white">
        <ScrollView contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
          <Block className="space-y-6 mt-3">
            <TextField label="Mã hàng" placeholder="Nhập mã hàng" />
            <Block className="mt-3">
               <TextField label="Tên hàng" placeholder="Nhập tên hàng" />
            </Block>

            {/* Nhóm hàng */}
            <Block className="space-y-2 mt-3">
              <Text type="regular14">Nhóm hàng</Text>
              <Block className="flex-row items-center space-x-2">
                <Block className="flex-1 mt-3">
                  <DropDownPicker
                    open={groupOpen}
                    value={groupValue}
                    items={groupItems}
                    setOpen={setGroupOpen}
                    setValue={setGroupValue}
                    setItems={setGroupItems}
                    placeholder="---Lựa chọn---"
                    searchable
                    searchPlaceholder="Tìm kiếm nhóm hàng"
                    listMode="MODAL"
                    modalProps={{ animationType: 'slide' }}
                    style={dropdownStyle}
                    dropDownContainerStyle={{ borderColor: '#D1D5DB' }}
                  />
                </Block>
                <TouchableOpacity
                  onPress={() => setShowAddGroupModal(true)}
                  className="w-10 h-10 border border-gray-300 rounded justify-center items-center bg-white mt-3 ml-1"
                >
                  <Text className="text-green-600 text-xl" type="regular14">＋</Text>
                </TouchableOpacity>
              </Block>
            </Block>

            {/* Thương hiệu */}
            <Block className="space-y-2 mt-3">
              <Text type="regular14">Thương hiệu</Text>
              <Block className="flex-row items-center space-x-2">
                <Block className="flex-1 mt-3">
                  <DropDownPicker
                    open={brandOpen}
                    value={brandValue}
                    items={brandItems}
                    setOpen={setBrandOpen}
                    setValue={setBrandValue}
                    setItems={setBrandItems}
                    placeholder="---Lựa chọn---"
                    searchable
                    searchPlaceholder="Tìm kiếm thương hiệu"
                    listMode="MODAL"
                    modalProps={{ animationType: 'slide' }}
                    style={dropdownStyle}
                    dropDownContainerStyle={{ borderColor: '#D1D5DB' }}
                  />
                </Block>
                <TouchableOpacity
                  onPress={() => setShowAddBrandModal(true)}
                  className="w-10 h-10 border border-gray-300 rounded justify-center items-center bg-white mt-3 ml-1"
                >
                  <Text className="text-green-600 text-xl" type="regular14">＋</Text>
                </TouchableOpacity>
              </Block>
            </Block>

            {/* Vị trí */}
            <Block className="space-y-2 mt-3">
              <Text type="regular14">Vị trí</Text>
              <Block className="flex-row items-center space-x-2">
                <Block className="flex-1 mt-3">
                  <DropDownPicker
                    open={locationOpen}
                    value={locationValue}
                    items={locationItems}
                    setOpen={setLocationOpen}
                    setValue={setLocationValue}
                    setItems={setLocationItems}
                    placeholder="---Lựa chọn---"
                    searchable
                    searchPlaceholder="Tìm kiếm vị trí"
                    listMode="MODAL"
                    modalProps={{ animationType: 'slide' }}
                    style={dropdownStyle}
                    dropDownContainerStyle={{ borderColor: '#D1D5DB' }}
                  />
                </Block>
                <TouchableOpacity
                  onPress={() => setShowAddLocationModal(true)}
                  className="w-10 h-10 border border-gray-300 rounded justify-center items-center bg-white mt-3 ml-1"
                >
                  <Text className="text-green-600 text-xl" type="regular14">＋</Text>
                </TouchableOpacity>
              </Block>
            </Block>

            {/* Hoa hồng */}
            <Block className="space-y-2 mt-3">
              <Text type="regular14">Hoa hồng nhân viên (%)</Text>
              <TouchableOpacity
                onPress={() => setShowCommissionModal(true)}
                className="border rounded px-3 py-2 bg-white border-gray-300 mt-3"
              >
                <Text className="text-gray-500" type="regular14">Thiết lập hoa hồng</Text>
              </TouchableOpacity>
            </Block>

            {/* Ảnh sản phẩm */}
            <FlatList
              horizontal
              data={mockImages}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <Block className="mr-2">
                  <Image
                    source={{ uri: item.uri }}
                    className="w-20 h-20 rounded border border-gray-300 mt-3"
                  />
                </Block>
              )}
              contentContainerStyle={{ paddingVertical: 4 }}
              showsHorizontalScrollIndicator={false}
            />

            {/* Giá trị số */}
            <Block className="space-y-4">
              <Block className="mt-3">
                <TextField label="Giá vốn" placeholder="Nhập giá vốn" keyboardType="numeric" />
              </Block>
              <Block className="mt-3">
                <TextField label="Giá bán" placeholder="Nhập giá bán" keyboardType="numeric" />
              </Block>
              <Block className="mt-3">
                <TextField label="Tồn kho" placeholder="Nhập số lượng tồn" keyboardType="numeric" />
              </Block>
              <Block className="mt-3">
                <TextField label="Trọng lượng (kg)" placeholder="Nhập trọng lượng" keyboardType="numeric" />
              </Block>
            </Block>

            {/* Checkbox bán trực tiếp */}
            <Block className="flex-row items-center mt-2">
              <CheckBox value={isDirectSale} onValueChange={() => setIsDirectSale(!isDirectSale)} />
              <Text className="ml-2 text-sm" type="regular12">Bán trực tiếp</Text>
            </Block>

            {/* Nút hành động */}
            <Block className="gap-y-3 mt-8">
              <TouchableOpacity onPress={handleSave} className="bg-green-500 py-3 rounded-lg items-center">
                <Text className="text-white text-base font-semibold" type="regular12">Lưu</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSaveAndLink} className="bg-green-500 py-3 rounded-lg items-center">
                <Text className="text-white text-base font-semibold" type="regular12">Lưu và liên kết kênh bán</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSaveNew} className="bg-green-500 py-3 rounded-lg items-center">
                <Text className="text-white text-base font-semibold" type="regular12">Lưu thêm mới</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSaveAndCopy} className="bg-green-500 py-3 rounded-lg items-center">
                <Text className="text-white text-base font-semibold" type="regular12">Lưu và sao chép</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleCancel} className="bg-gray-400 py-3 rounded-lg items-center">
                <Text className="text-white text-base font-semibold" type="regular12">Bỏ qua</Text>
              </TouchableOpacity>
            </Block>

            {/* Lưu ý */}
            <Block>
              <Text type="regular14" className="text-gray-500 mt-4">
                Lưu ý: Vui lòng kiểm tra lại thông tin trước khi lưu sản phẩm.
              </Text>
              <Text type={'regular12'}></Text>
            </Block>
          </Block>
        </ScrollView>

        {/* Modal section */}
        <CommissionModal visible={showCommissionModal} onClose={() => setShowCommissionModal(false)} />
        <AddGroupModal visible={showAddGroupModal} onClose={() => setShowAddGroupModal(false)} />
        <AddBrandModal visible={showAddBrandModal} onClose={() => setShowAddBrandModal(false)} onSave={handleAddBrand} />
        <AddLocationModal visible={showAddLocationModal} onClose={() => setShowAddLocationModal(false)} onSave={handleAddLocation} />
      </Block>
    </Container>
  );
};

export default ProductInfoTab;
