import React, { useState, useEffect } from 'react';
import {
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  Alert,
  Modal,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { Block, Text } from '@components';
import { Product } from 'firebase/types';
import { Timestamp } from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { launchImageLibrary } from 'react-native-image-picker';
import auth from '@react-native-firebase/auth';

interface InfoRowProps {
  label: string;
  value: any;
}

const InfoRow = ({ label, value }: InfoRowProps) => {
  const formatValue = (val: any) => {
    if (val === null || val === undefined) return '--';
    if (Array.isArray(val)) {
      return val.length > 0 ? val.join(', ') : '--';
    }
    if (typeof val === 'object') {
      if ('current' in val && 'minStock' in val && 'maxStock' in val) {
        return `Hiện tại: ${val.current}, Tối thiểu: ${val.minStock}, Tối đa: ${val.maxStock}`;
      }
      if ('name' in val) return val.name || '--';
      if ('id' in val && 'quantity' in val) {
        return val.map((item: any) => `${item.id} (Số lượng: ${item.quantity})`).join(', ');
      }
      return JSON.stringify(val);
    }
    if (typeof val === 'string' && val === '') return '--';
    return val.toString();
  };

  if (Array.isArray(value) && value.length > 0 && value.every((url) => typeof url === 'string')) {
    return (
      <Block className="mb-2 w-full flex-row">
        <Block className="w-1/3">
          <Text type="bold14" className="text-gray-600">
            {label}
          </Text>
        </Block>
        <Block className="w-2/3 flex-row flex-wrap pl-2">
          {value.map((url, index) => (
            <Image
              key={index}
              source={{ uri: url }}
              style={{ width: 100, height: 100, margin: 5 }}
              resizeMode="contain"
            />
          ))}
        </Block>
      </Block>
    );
  }

  return (
    <Block className="mb-2 w-full flex-row">
      <Block className="w-1/3">
        <Text type="bold14" className="text-gray-600">
          {label}
        </Text>
      </Block>
      <Block className="w-2/3 pl-2">
        <Text type="regular14" className="text-gray-800" style={{ flexWrap: 'wrap' }}>
          {formatValue(value)}
        </Text>
      </Block>
    </Block>
  );
};

const formatDate = (date?: Timestamp | Date | string | number) => {
  if (!date || date === '') {
    return '--';
  }
  try {
    let dateObj: Date;
    if (date && typeof date === 'object' && 'seconds' in date && 'nanoseconds' in date) {
      dateObj = new Date(date.seconds * 1000 + Math.floor(date.nanoseconds / 1000000));
    } else if (date instanceof Date) {
      dateObj = date;
    } else if (typeof date === 'string' || typeof date === 'number') {
      dateObj = new Date(date);
    } else {
      return '--';
    }
    if (isNaN(dateObj.getTime())) {
      return '--';
    }
    return dateObj.toLocaleString('vi-VN');
  } catch (error) {
    return '--';
  }
};

interface ProductDetailProps {
  row: Product;
  onDelete: () => void;
  onUpdate: (
    updatedData: Partial<Product>,
    productId: string,
    branchSpecific: string,
    fileUris?: string[]
  ) => void;
}

const ProductDetail = ({ row, onDelete, onUpdate }: ProductDetailProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | null>(null); // Theo dõi hành động: 'update', 'delete', hoặc null
  const [name, setName] = useState(row.name || '');
  const [type, setType] = useState(row.type || '');
  const [categoryName, setCategoryName] = useState(row.category?.name || '');
  const [brandName, setBrandName] = useState(row.brand?.name || '');
  const [locate, setLocate] = useState(row.locate || '');
  const [costPrice, setCostPrice] = useState(row.costPrice?.toString() || '');
  const [sellingPrice, setSellingPrice] = useState(row.sellingPrice?.toString() || '');
  const [commissionValue, setCommissionValue] = useState(row.commission?.value?.toString() || '');
  const [commissionType, setCommissionType] = useState(row.commission?.type || '');
  const [currentStock, setCurrentStock] = useState(row.inventory?.current?.toString() || '');
  const [minStock, setMinStock] = useState(row.inventory?.minStock?.toString() || '');
  const [maxStock, setMaxStock] = useState(row.inventory?.maxStock?.toString() || '');
  const [customerOrders, setCustomerOrders] = useState(row.customerOrders?.toString() || '');
  const [expectedOutOfStock, setExpectedOutOfStock] = useState(row.expectedOutOfStock || '');
  const [unit, setUnit] = useState(row.unit || '');
  const [imgs, setImgs] = useState<string[]>(row.imgs || []);
  const [selectedImages, setSelectedImages] = useState<any[]>([]);
  const [weight, setWeight] = useState(row.weight?.toString() || '');
  const [description, setDescription] = useState(row.notes?.description || '');
  const [invoiceNote, setInvoiceNote] = useState(row.notes?.invoiceNote || '');
  const [itemDetails, setItemDetails] = useState(
    row.itemDetails?.map((item: any) => `${item.id} (Số lượng: ${item.quantity})`).join(', ') || ''
  );
  const [branchSpecific, setBranchSpecific] = useState(row.branchSpecific || '');
  const [isDirectSales, setIsDirectSales] = useState(row.isDirectSales ? 'Có' : 'Không');
  const [isActive, setIsActive] = useState(row.isActive ? 'Hoạt động' : 'Không hoạt động');

  const pickImage = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        maxWidth: 1000,
        maxHeight: 1000,
        quality: 0.8,
        selectionLimit: 5,
      },
      (response) => {
        if (response.didCancel) {
        } else if (response.errorCode) {
          Alert.alert('Lỗi', `Không thể chọn ảnh: ${response.errorMessage}`);
        } else if (response.assets) {
          setSelectedImages((prev) => [...prev, ...response.assets]);
        }
      }
    );
  };

  const removeImage = (index: number) => {
    setSelectedImages((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (index: number) => {
    setImgs((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveEdit = async () => {
    if (isProcessing) return;
    setIsProcessing('update');

    const fileUris = selectedImages.map((image) => image.uri);
    const updatedData: Partial<Product> = {
      name,
      type,
      category: categoryName ? { name: categoryName } : undefined,
      brand: brandName ? { name: brandName } : undefined,
      locate,
      costPrice: parseFloat(costPrice) || 0,
      sellingPrice: parseFloat(sellingPrice) || 0,
      commission: commissionValue
        ? {
            value: parseFloat(commissionValue) || 0,
            type: commissionType as 'percentage' | 'fixed',
          }
        : undefined,
      inventory: {
        current: parseInt(currentStock) || 0,
        minStock: parseInt(minStock) || 0,
        maxStock: parseInt(maxStock) || 0,
      },
      customerOrders: parseFloat(customerOrders) || 0,
      expectedOutOfStock: expectedOutOfStock || '--',
      unit,
      imgs,
      weight: parseFloat(weight) || 0,
      notes: { description, invoiceNote },
      itemDetails: itemDetails
        ? itemDetails.split(',').map((item) => {
            const [id, quantity] = item.split('(Số lượng:').map((s) => s.trim());
            return { id, quantity: parseInt(quantity?.replace(')', '') || '1') };
          })
        : [],
      branchSpecific,
      isDirectSales: isDirectSales === 'Có',
      isActive: isActive === 'Hoạt động',
    };

    try {
      await onUpdate(updatedData, row.id, row.branchSpecific || '', fileUris);
      setIsEditing(false);
      setSelectedImages([]);
      Alert.alert('Thành công', `Sản phẩm ${row.id} đã được cập nhật.`);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể cập nhật sản phẩm: ' + (error as Error).message);
    } finally {
      setIsProcessing(null);
    }
  };

  const handleDelete = async () => {
    if (isProcessing) return;
    setIsProcessing('delete');
    try {
      await onDelete();
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể xóa sản phẩm: ' + (error as Error).message);
    } finally {
      setIsProcessing(null);
    }
  };

  const handleCancelEdit = () => {
    setName(row.name || '');
    setType(row.type || '');
    setCategoryName(row.category?.name || '');
    setBrandName(row.brand?.name || '');
    setLocate(row.locate || '');
    setCostPrice(row.costPrice?.toString() || '');
    setSellingPrice(row.sellingPrice?.toString() || '');
    setCommissionValue(row.commission?.value?.toString() || '');
    setCommissionType(row.commission?.type || '');
    setCurrentStock(row.inventory?.current?.toString() || '');
    setMinStock(row.inventory?.minStock?.toString() || '');
    setMaxStock(row.inventory?.maxStock?.toString() || '');
    setCustomerOrders(row.customerOrders?.toString() || '');
    setExpectedOutOfStock(row.expectedOutOfStock || '');
    setUnit(row.unit || '');
    setImgs(row.imgs || []);
    setWeight(row.weight?.toString() || '');
    setDescription(row.notes?.description || '');
    setInvoiceNote(row.notes?.invoiceNote || '');
    setItemDetails(
      row.itemDetails?.map((item: any) => `${item.id} (Số lượng: ${item.quantity})`).join(', ') ||
        ''
    );
    setBranchSpecific(row.branchSpecific || '');
    setIsDirectSales(row.isDirectSales ? 'Có' : 'Không');
    setIsActive(row.isActive ? 'Hoạt động' : 'Không hoạt động');
    setIsEditing(false);
    setSelectedImages([]);
  };

  return (
    <ScrollView className="bg-white">
      <Block className="p-4">
        <Text type="bold16" className="mb-4">
          Chi tiết sản phẩm
        </Text>
        {isEditing ? (
          <>
            <Block className="mb-3">
              <Text type="regular14" className="mb-1 text-gray-600">
                Tên sản phẩm
              </Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Nhập tên sản phẩm"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
              />
            </Block>
            <Block className="mb-3">
              <Text type="regular14" className="mb-1 text-gray-600">
                Loại sản phẩm
              </Text>
              <Block className="flex-row">
                <TouchableOpacity
                  onPress={() => setType('GOODS')}
                  disabled={isProcessing !== null}
                  style={{ flexDirection: 'row', alignItems: 'center', marginRight: 20 }}>
                  <Ionicons
                    name={type === 'GOODS' ? 'radio-button-on' : 'radio-button-off'}
                    size={20}
                    color={type === 'GOODS' ? '#007AFF' : '#000'}
                  />
                  <Text className="ml-2">Hàng hóa</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setType('SERVICE')}
                  disabled={isProcessing !== null}
                  style={{ flexDirection: 'row', alignItems: 'center', marginRight: 20 }}>
                  <Ionicons
                    name={type === 'SERVICE' ? 'radio-button-on' : 'radio-button-off'}
                    size={20}
                    color={type === 'SERVICE' ? '#007AFF' : '#000'}
                  />
                  <Text className="ml-2">Dịch vụ</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setType('COMBO')}
                  disabled={isProcessing !== null}
                  style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons
                    name={type === 'COMBO' ? 'radio-button-on' : 'radio-button-off'}
                    size={20}
                    color={type === 'COMBO' ? '#007AFF' : '#000'}
                  />
                  <Text className="ml-2">Combo</Text>
                </TouchableOpacity>
              </Block>
            </Block>
            <Block className="mb-3">
              <Text type="regular14" className="mb-1 text-gray-600">
                Nhóm hàng
              </Text>
              <TextInput
                value={categoryName}
                onChangeText={setCategoryName}
                placeholder="Nhập nhóm hàng"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
              />
            </Block>
            <Block className="mb-3">
              <Text type="regular14" className="mb-1 text-gray-600">
                Thương hiệu
              </Text>
              <TextInput
                value={brandName}
                onChangeText={setBrandName}
                placeholder="Nhập thương hiệu"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
              />
            </Block>
            <Block className="mb-3">
              <Text type="regular14" className="mb-1 text-gray-600">
                Vị trí
              </Text>
              <TextInput
                value={locate}
                onChangeText={setLocate}
                placeholder="Nhập vị trí"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
              />
            </Block>
            <Block className="mb-3">
              <Text type="regular14" className="mb-1 text-gray-600">
                Giá vốn
              </Text>
              <TextInput
                value={costPrice}
                onChangeText={setCostPrice}
                placeholder="Nhập giá vốn"
                keyboardType="numeric"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
              />
            </Block>
            <Block className="mb-3">
              <Text type="regular14" className="mb-1 text-gray-600">
                Giá bán
              </Text>
              <TextInput
                value={sellingPrice}
                onChangeText={setSellingPrice}
                placeholder="Nhập giá bán"
                keyboardType="numeric"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
              />
            </Block>
            <Block className="mb-3">
              <Text type="regular14" className="mb-1 text-gray-600">
                Giá trị hoa hồng
              </Text>
              <TextInput
                value={commissionValue}
                onChangeText={setCommissionValue}
                placeholder="Nhập giá trị hoa hồng"
                keyboardType="numeric"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
              />
            </Block>
            <Block className="mb-3">
              <Text type="regular14" className="mb-1 text-gray-600">
                Loại hoa hồng
              </Text>
              <TextInput
                value={commissionType}
                onChangeText={setCommissionType}
                placeholder="Nhập loại hoa hồng (percentage hoặc fixed)"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
              />
            </Block>
            <Block className="mb-3">
              <Text type="regular14" className="mb-1 text-gray-600">
                Tồn kho hiện tại
              </Text>
              <TextInput
                value={currentStock}
                onChangeText={setCurrentStock}
                placeholder="Nhập tồn kho hiện tại"
                keyboardType="numeric"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
              />
            </Block>
            <Block className="mb-3">
              <Text type="regular14" className="mb-1 text-gray-600">
                Tồn kho tối thiểu
              </Text>
              <TextInput
                value={minStock}
                onChangeText={setMinStock}
                placeholder="Nhập tồn kho tối thiểu"
                keyboardType="numeric"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
              />
            </Block>
            <Block className="mb-3">
              <Text type="regular14" className="mb-1 text-gray-600">
                Tồn kho tối đa
              </Text>
              <TextInput
                value={maxStock}
                onChangeText={setMaxStock}
                placeholder="Nhập tồn kho tối đa"
                keyboardType="numeric"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
              />
            </Block>
            <Block className="mb-3">
              <Text type="regular14" className="mb-1 text-gray-600">
                KH đặt
              </Text>
              <TextInput
                value={customerOrders}
                onChangeText={setCustomerOrders}
                placeholder="Nhập số lượng KH đặt"
                keyboardType="numeric"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
              />
            </Block>
            <Block className="mb-3">
              <Text type="regular14" className="mb-1 text-gray-600">
                Hình ảnh
              </Text>
              <TouchableOpacity
                onPress={pickImage}
                disabled={isProcessing !== null}
                className={`mb-2 rounded-lg border border-gray-300 bg-gray-100 px-4 py-2 ${
                  isProcessing ? 'opacity-50' : ''
                }`}>
                <Text>Chọn ảnh từ thư viện</Text>
              </TouchableOpacity>
              {imgs.length > 0 && (
                <Block className="mb-2 flex-row flex-wrap">
                  {imgs.map((url, index) => (
                    <Block key={index} className="relative m-1">
                      <Image
                        source={{ uri: url }}
                        style={{ width: 100, height: 100 }}
                        resizeMode="contain"
                      />
                      <TouchableOpacity
                        onPress={() => removeExistingImage(index)}
                        disabled={isProcessing !== null}
                        className="absolute right-0 top-0 rounded-full bg-red-500 p-1">
                        <Ionicons name="close" size={16} color="white" />
                      </TouchableOpacity>
                    </Block>
                  ))}
                </Block>
              )}
              {selectedImages.length > 0 && (
                <Block className="flex-row flex-wrap">
                  {selectedImages.map((image, index) => (
                    <Block key={index} className="relative m-1">
                      <Image
                        source={{ uri: image.uri }}
                        style={{ width: 100, height: 100 }}
                        resizeMode="contain"
                      />
                      <TouchableOpacity
                        onPress={() => removeImage(index)}
                        disabled={isProcessing !== null}
                        className="absolute right-0 top-0 rounded-full bg-red-500 p-1">
                        <Ionicons name="close" size={16} color="white" />
                      </TouchableOpacity>
                    </Block>
                  ))}
                </Block>
              )}
            </Block>
            <Block className="mb-3">
              <Text type="regular14" className="mb-1 text-gray-600">
                Trọng lượng
              </Text>
              <TextInput
                value={weight}
                onChangeText={setWeight}
                placeholder="Nhập trọng lượng"
                keyboardType="numeric"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
              />
            </Block>
            <Block className="mb-3">
              <Text type="regular14" className="mb-1 text-gray-600">
                Mô tả
              </Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Nhập mô tả"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
              />
            </Block>
            <Block className="mb-3">
              <Text type="regular14" className="mb-1 text-gray-600">
                Ghi chú hóa đơn
              </Text>
              <TextInput
                value={invoiceNote}
                onChangeText={setInvoiceNote}
                placeholder="Nhập ghi chú hóa đơn"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
              />
            </Block>
            <Block className="mb-3">
              <Text type="regular14" className="mb-1 text-gray-600">
                Chi nhánh
              </Text>
              <TextInput
                value={branchSpecific}
                onChangeText={setBranchSpecific}
                placeholder="Nhập chi nhánh"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
              />
            </Block>
            <Block className="mb-3">
              <Text type="regular14" className="mb-1 text-gray-600">
                Bán trực tiếp
              </Text>
              <Block className="flex-row">
                <TouchableOpacity
                  onPress={() => setIsDirectSales('Có')}
                  disabled={isProcessing !== null}
                  style={{ flexDirection: 'row', alignItems: 'center', marginRight: 20 }}>
                  <Ionicons
                    name={isDirectSales === 'Có' ? 'radio-button-on' : 'radio-button-off'}
                    size={20}
                    color={isDirectSales === 'Có' ? '#007AFF' : '#000'}
                  />
                  <Text className="ml-2">Có</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setIsDirectSales('Không')}
                  disabled={isProcessing !== null}
                  style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons
                    name={isDirectSales === 'Không' ? 'radio-button-on' : 'radio-button-off'}
                    size={20}
                    color={isDirectSales === 'Không' ? '#007AFF' : '#000'}
                  />
                  <Text className="ml-2">Không</Text>
                </TouchableOpacity>
              </Block>
            </Block>
            <Block className="mb-3">
              <Text type="regular14" className="mb-1 text-gray-600">
                Trạng thái
              </Text>
              <Block className="flex-row">
                <TouchableOpacity
                  onPress={() => setIsActive('Hoạt động')}
                  disabled={isProcessing !== null}
                  style={{ flexDirection: 'row', alignItems: 'center', marginRight: 20 }}>
                  <Ionicons
                    name={isActive === 'Hoạt động' ? 'radio-button-on' : 'radio-button-off'}
                    size={20}
                    color={isActive === 'Hoạt động' ? '#007AFF' : '#000'}
                  />
                  <Text className="ml-2">Hoạt động</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setIsActive('Không hoạt động')}
                  disabled={isProcessing !== null}
                  style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons
                    name={isActive === 'Không hoạt động' ? 'radio-button-on' : 'radio-button-off'}
                    size={20}
                    color={isActive === 'Không hoạt động' ? '#007AFF' : '#000'}
                  />
                  <Text className="ml-2">Không hoạt động</Text>
                </TouchableOpacity>
              </Block>
            </Block>
            <Block className="mt-4 flex-row justify-between">
              <TouchableOpacity
                onPress={handleSaveEdit}
                disabled={isProcessing !== null}
                className={`mr-2 flex-1 rounded-lg py-2 ${
                  isProcessing ? 'bg-gray-400' : 'bg-blue-500'
                }`}>
                <Text type="bold14" className="text-center text-white">
                  Lưu
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleCancelEdit}
                disabled={isProcessing !== null}
                className={`ml-2 flex-1 rounded-lg py-2 ${
                  isProcessing ? 'bg-gray-400' : 'bg-red-500'
                }`}>
                <Text type="bold14" className="text-center text-white">
                  Hủy
                </Text>
              </TouchableOpacity>
            </Block>
          </>
        ) : (
          <>
            <InfoRow label="Mã sản phẩm" value={row.id} />
            <InfoRow label="Tên sản phẩm" value={row.name} />
            <InfoRow label="Loại sản phẩm" value={row.type} />
            <InfoRow label="Nhóm hàng" value={row.category} />
            <InfoRow label="Thương hiệu" value={row.brand} />
            <InfoRow label="Vị trí" value={row.locate} />
            <InfoRow label="Giá vốn" value={row.costPrice?.toLocaleString()} />
            <InfoRow label="Giá bán" value={row.sellingPrice?.toLocaleString()} />
            <InfoRow
              label="Hoa hồng"
              value={
                row.commission?.value && row.commission?.type
                  ? `${row.commission.value}${row.commission.type === 'percentage' ? '%' : ''}`
                  : '--'
              }
            />
            <InfoRow label="Tồn kho" value={row.inventory} />
            <InfoRow label="KH đặt" value={row.customerOrders} />
            <InfoRow label="Hình ảnh" value={row.imgs} />
            <InfoRow label="Trọng lượng" value={row.weight} />
            <InfoRow label="Mô tả" value={row.notes?.description} />
            <InfoRow label="Ghi chú hóa đơn" value={row.notes?.invoiceNote} />
            <InfoRow label="Chi nhánh" value={row.branchSpecific} />
            <InfoRow label="Bán trực tiếp" value={row.isDirectSales ? 'Có' : 'Không'} />
            <InfoRow label="Trạng thái" value={row.isActive ? 'Hoạt động' : 'Không hoạt động'} /> 
            <InfoRow label="Ngày tạo" value={formatDate(row.createdAt)} />
            <InfoRow label="Ngày cập nhật" value={formatDate(row.updatedAt)} />
            <Block className="mt-4 flex-row justify-between">
              <TouchableOpacity
                onPress={() => setIsEditing(true)}
                disabled={isProcessing !== null}
                className={`mr-2 flex-1 rounded-lg py-2 ${
                  isProcessing ? 'bg-gray-400' : 'bg-green-500'
                }`}>
                <Text type="bold14" className="text-center text-white">
                  Sửa
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleDelete}
                disabled={isProcessing !== null}
                className={`ml-2 flex-1 rounded-lg py-2 ${
                  isProcessing ? 'bg-gray-400' : 'bg-red-500'
                }`}>
                <Text type="bold14" className="text-center text-white">
                  Xóa
                </Text>
              </TouchableOpacity>
            </Block>
          </>
        )}
      </Block>
      {/* Full-screen loading overlay */}
      <Modal visible={isProcessing !== null} transparent={true} animationType="fade">
        <Block style={styles.fullScreenOverlay}>
          <ActivityIndicator size="large" color="#ffffff" />
          <Text type="medium14" className="mt-4 text-lg text-white">
            Đang xử lý...
          </Text>
        </Block>
      </Modal>
    </ScrollView>
  );
};

const styles = {
  fullScreenOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
};

export default ProductDetail;
