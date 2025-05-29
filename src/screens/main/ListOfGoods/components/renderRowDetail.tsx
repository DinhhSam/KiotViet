import React, { useState } from 'react';
import { TouchableOpacity, ScrollView, TextInput } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { Alert } from 'react-native';
import { Block, Text } from '@components';
import { Product } from 'firebase/types';
import { Timestamp } from 'firebase/firestore';

interface InfoRowProps {
  label: string;
  value: any;
}

const InfoRow = ({ label, value }: InfoRowProps) => {
  const formatValue = (val: any) => {
    if (val === null || val === undefined) return '--';
    if (typeof val === 'object') {
      if ('current' in val) return JSON.stringify(val);
      if ('name' in val) return val.name || '--';
      return JSON.stringify(val);
    }
    if (typeof val === 'string' && val === '') return '--';
    return val.toString();
  };

  return (
    <Block className="mb-2 w-full flex-row">
      {/* Label bên trái */}
      <Block className="w-1/3">
        <Text type="bold14" className="text-gray-600">
          {label}
        </Text>
      </Block>
      {/* Value bên phải */}
      <Block className="w-2/3 pl-2">
        <Text type="regular14" className="text-gray-800" style={{ flexWrap: 'wrap' }}>
          {formatValue(value)}
        </Text>
      </Block>
    </Block>
  );
};

const formatDate = (date?: Timestamp | Date | string | number) => {
  console.log('Đang định dạng ngày:', date);
  if (!date || date === '') {
    console.warn('Ngày không tồn tại:', date);
    return '--';
  }
  try {
    let dateObj: Date;
    if (date && typeof date === 'object' && 'seconds' in date && 'nanoseconds' in date) {
      console.log('Xử lý như Timestamp:', date);
      dateObj = new Date(date.seconds * 1000 + Math.floor(date.nanoseconds / 1000000));
    } else if (date instanceof Date) {
      dateObj = date;
    } else if (typeof date === 'string' || typeof date === 'number') {
      console.log('Chuyển chuỗi/số thành Date:', date);
      dateObj = new Date(date);
    } else {
      console.warn('Định dạng ngày không hỗ trợ:', date);
      return '--';
    }
    if (isNaN(dateObj.getTime())) {
      console.warn('Ngày không hợp lệ sau chuyển đổi:', dateObj);
      return '--';
    }
    const formattedDate = dateObj.toLocaleString();
    console.log('Ngày đã định dạng:', formattedDate);
    return formattedDate;
  } catch (error) {
    console.error('Lỗi định dạng ngày:', error, 'Giá trị:', date);
    return '--';
  }
};

interface ProductDetailProps {
  row: Product;
  onDelete: () => void;
  onUpdate: (updatedData: Partial<Product>, productId: string, branchSpecific: string) => void;
}

const ProductDetail = ({ row, onDelete, onUpdate }: ProductDetailProps) => {
  const [isEditing, setIsEditing] = useState(false);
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
  const [weight, setWeight] = useState(row.weight?.toString() || '');
  const [description, setDescription] = useState(row.notes?.description || '');
  const [invoiceNote, setInvoiceNote] = useState(row.notes?.invoiceNote || '');
  const [isDirectSales, setIsDirectSales] = useState(row.isDirectSales ? 'Có' : 'Không');
  const [isActive, setIsActive] = useState(row.isActive ? 'Hoạt động' : 'Không hoạt động');

  const handleUpdate = () => Alert.alert('Cập nhật', `Cập nhật sản phẩm ${row.id}`);
  const handleSave = () => Alert.alert('Lưu', `Lưu sản phẩm ${row.id}`);
  const handleReturn = () => Alert.alert('Trả hàng', `Trả hàng sản phẩm ${row.id}`);
  const handlePrint = () => Alert.alert('In', `In sản phẩm ${row.id}`);
  const handleCopy = () => Alert.alert('Sao chép', `Sao chép sản phẩm ${row.id}`);
  const handleCancel = () => Alert.alert('Hủy bỏ', `Hủy bỏ sản phẩm ${row.id}`);

  const handleEdit = () => setIsEditing(true);

  const handleSaveEdit = () => {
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
      weight: parseFloat(weight) || 0,
      notes: {
        description,
        invoiceNote,
      },
      isDirectSales: isDirectSales === 'Có',
      isActive: isActive === 'Hoạt động',
    };
    onUpdate(updatedData, row.id, row.branchSpecific || '');
    setIsEditing(false);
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
    setWeight(row.weight?.toString() || '');
    setDescription(row.notes?.description || '');
    setInvoiceNote(row.notes?.invoiceNote || '');
    setIsDirectSales(row.isDirectSales ? 'Có' : 'Không');
    setIsActive(row.isActive ? 'Hoạt động' : 'Không hoạt động');
    setIsEditing(false);
  };

  console.log('Dữ liệu sản phẩm row:', row);

  return (
    <ScrollView className="bg-white">
      <Block>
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
              <TextInput
                value={type}
                onChangeText={setType}
                placeholder="Nhập loại sản phẩm (GOODS, SERVICE, COMBO)"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
              />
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
                placeholder="Nhập giá trị hoa hồng (số)"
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
                Bán trực tiếp
              </Text>
              <TextInput
                value={isDirectSales}
                onChangeText={setIsDirectSales}
                placeholder="Nhập Có/Không"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
              />
            </Block>
            <Block className="mb-3">
              <Text type="regular14" className="mb-1 text-gray-600">
                Trạng thái
              </Text>
              <TextInput
                value={isActive}
                onChangeText={setIsActive}
                placeholder="Nhập Hoạt động/Không hoạt động"
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
              />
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
            <InfoRow label="Tồn kho hiện tại" value={row.inventory?.current} />
            <InfoRow label="Tồn kho tối thiểu" value={row.inventory?.minStock} />
            <InfoRow label="Tồn kho tối đa" value={row.inventory?.maxStock} />
            <InfoRow label="Trọng lượng" value={row.weight} />
            <InfoRow label="Mô tả: " value={row.notes?.description} />
            <InfoRow label="Ghi chú hóa đơn: " value={row.notes?.invoiceNote} />
            <InfoRow label="Bán trực tiếp" value={row.isDirectSales ? 'Có' : 'Không'} />
            <InfoRow label="Trạng thái" value={row.isActive ? 'Hoạt động' : 'Không hoạt động'} />
            <InfoRow label="Ngày tạo" value={formatDate(row.createdAt)} />
            <InfoRow label="Ngày cập nhật" value={formatDate(row.updatedAt)} />
          </>
        )}
      </Block>
      <Block className="px-4 pb-4">
        {isEditing ? (
          <>
            <TouchableOpacity
              onPress={handleSaveEdit}
              className="mb-2 flex-row items-center justify-center rounded bg-green-500 py-2">
              <AntDesign name="save" size={16} color="#fff" />
              <Text className="ml-2 text-white" type="bold14">
                Lưu
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleCancelEdit}
              className="mb-2 flex-row items-center justify-center rounded bg-red-500 py-2">
              <AntDesign name="close" size={16} color="#fff" />
              <Text className="ml-2 text-white" type="bold14">
                Hủy
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TouchableOpacity
              // onPress={handleEdit}
              className="mb-2 flex-row items-center justify-center rounded bg-blue-500 py-2">
              <AntDesign name="edit" size={16} color="#fff" />
              <Text className="ml-2 text-white" type="bold14">
                Sửa
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onDelete}
              className="mb-2 flex-row items-center justify-center rounded bg-red-500 py-2">
              <AntDesign name="delete" size={16} color="#fff" />
              <Text className="ml-2 text-white" type="bold14">
                Xóa
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              // onPress={handleUpdate}
              className="mb-2 flex-row items-center justify-center rounded bg-green-500 py-2">
              <AntDesign name="edit" size={16} color="#fff" />
              <Text className="ml-2 text-white" type="bold14">
                Cập nhật
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              // onPress={handleSave}
              className="mb-2 flex-row items-center justify-center rounded bg-blue-500 py-2">
              <AntDesign name="save" size={16} color="#fff" />
              <Text className="ml-2 text-white" type="bold14">
                Lưu
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              // onPress={handleReturn}
              className="mb-2 flex-row items-center justify-center rounded bg-orange-500 py-2">
              <AntDesign name="retweet" size={16} color="#fff" />
              <Text className="ml-2 text-white" type="bold14">
                Trả hàng
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              // onPress={handlePrint}
              className="mb-2 flex-row items-center justify-center rounded bg-gray-700 py-2">
              <MaterialCommunityIcons name="printer" size={16} color="#fff" />
              <Text className="ml-2 text-white" type="bold14">
                In
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              // onPress={handleCopy}
              className="mb-2 flex-row items-center justify-center rounded bg-purple-500 py-2">
              <FontAwesome6 name="copy" size={16} color="#fff" />
              <Text className="ml-2 text-white" type="bold14">
                Sao chép
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              // onPress={handleCancel}
              className="flex-row items-center justify-center rounded bg-red-500 py-2">
              <AntDesign name="close" size={16} color="#fff" />
              <Text className="ml-2 text-white" type="bold14">
                Hủy bỏ
              </Text>
            </TouchableOpacity>
          </>
        )}
      </Block>
    </ScrollView>
  );
};

export default ProductDetail;
