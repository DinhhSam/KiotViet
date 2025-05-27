import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { TextField } from '@components/base/TextField';

interface ProductDescriptionTabProps {
  onChange: (data: any) => void;
  initialData: any; // Nhận dữ liệu ban đầu từ productData
}

const ProductDescriptionTab = ({ onChange }: ProductDescriptionTabProps) => {
  const [minStock, setMinStock] = useState('');
  const [maxStock, setMaxStock] = useState('');
  const [description, setDescription] = useState('');
  const [invoiceNote, setInvoiceNote] = useState('');

  const handleMinStockChange = (value: string) => {
    if (/^\d*$/.test(value)) {
      setMinStock(value);
      onChange({
        inventory: { minStock: Number(value), maxStock: Number(maxStock) },
        notes: { description, invoiceNote },
      });
    }
  };

  const handleMaxStockChange = (value: string) => {
    if (/^\d*$/.test(value)) {
      setMaxStock(value);
      onChange({
        inventory: { minStock: Number(minStock), maxStock: Number(value) },
        notes: { description, invoiceNote },
      });
    }
  };

  const handleDescriptionChange = (value: string) => {
    setDescription(value);
    onChange({
      inventory: { minStock: Number(minStock), maxStock: Number(maxStock) },
      notes: { description: value, invoiceNote },
    });
  };

  const handleInvoiceNoteChange = (value: string) => {
    setInvoiceNote(value);
    onChange({
      inventory: { minStock: Number(minStock), maxStock: Number(maxStock) },
      notes: { description, invoiceNote: value },
    });
  };

  return (
    <ScrollView
      contentContainerStyle={{ padding: 16, backgroundColor: '#f5f5f5' }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Block className="space-y-4">
        <Block className="bg-white p-4 rounded-xl shadow-md border border-gray-200">
          <Text className="text-lg mb-4 text-gray-800" type="semiBold16">Định mức tồn kho</Text>
          <Text className="text-sm mb-2 text-gray-600" type="regular14">Ít nhất</Text>
          <TextField
            placeholder="Nhập mức tồn kho ít nhất"
            keyboardType="numeric"
            value={minStock}
            onChangeText={handleMinStockChange}
            multiline={false}
            numberOfLines={1}
          />
          <Text className="text-sm mb-2 mt-4 text-gray-600" type="regular14">Nhiều nhất</Text>
          <TextField
            placeholder="Nhập mức tồn kho nhiều nhất"
            keyboardType="numeric"
            value={maxStock}
            onChangeText={handleMaxStockChange}
            multiline={false}
            numberOfLines={1}
          />
        </Block>

        <Block className="bg-white p-4 rounded-xl shadow-md border border-gray-200">
          <Text className="text-lg mb-4 text-gray-800" type="semiBold16">Mô tả</Text>
          <TextField
            placeholder="Nhập mô tả chi tiết sản phẩm"
            value={description}
            onChangeText={handleDescriptionChange}
            multiline
            numberOfLines={4}
          />
        </Block>

        <Block className="bg-white p-4 rounded-xl shadow-md border border-gray-200">
          <Text className="text-lg mb-4 text-gray-800" type="semiBold16">Ghi chú hóa đơn</Text>
          <TextField
            placeholder="Nhập ghi chú hóa đơn"
            value={invoiceNote}
            onChangeText={handleInvoiceNoteChange}
            multiline
            numberOfLines={4}
          />
        </Block>
      </Block>
    </ScrollView>
  );
};

export default ProductDescriptionTab;