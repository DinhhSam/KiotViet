import React, { useState, useEffect } from 'react';
import {
  Modal,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Keyboard,
  Alert,
} from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import ProductInfoTab from './ProductInfoTab';
import ProductDescriptionTab from './ProductDescriptionTab';
import ProductBranchTab from './ProductBranchTab';
import productService from 'firebase/service/productService';
import { ProductType } from 'firebase/types';

const TABS = [
  { key: 'info', label: 'Thông tin' },
  { key: 'description', label: 'Mô tả chi tiết' },
  { key: 'branch', label: 'Chi nhánh kinh doanh' },
];

interface ProductCreateModalProps {
  visible: boolean;
  onClose: () => void;
  initialType: ProductType;
  onSaved?: (item: any) => void;  
}

const ProductCreateModal = ({
  visible,
  onClose,
  initialType,
  onSaved,
}: ProductCreateModalProps) => {
  const [activeTab, setActiveTab] = useState('info');
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [productData, setProductData] = useState<any>({ type: initialType });

  useEffect(() => {
    if (visible) {
      setProductData({ type: initialType });
      setActiveTab('info');
    }
  }, [visible, initialType]);

  // Keyboard 
  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // rendr tab
  const renderTab = () => {
    switch (activeTab) {
      case 'info':
        return (
          <ProductInfoTab
            initialType={initialType}
            onChange={(data) => setProductData((prev) => ({ ...prev, ...data }))}
          />
        );
      case 'description':
        return (
          <ProductDescriptionTab
            onChange={(desc) => setProductData((prev) => ({ ...prev, description: desc }))}
          />
        );
      case 'branch':
        return (
          <ProductBranchTab
            onChange={(branches) => setProductData((prev) => ({ ...prev, branchSpecific: branches }))}
          />
        );
      default:
        return null;
    }
  };

  // Handle saving the product
  const handleSave = async () => {
    try {
      const branchId = 'branch10'; 
  
      const payload = {
        ...productData,
        branchSpecific: branchId, 
        isDirectSales: productData.isDirectSales ?? true,
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
      };
  
      console.log('Đang lưu sản phẩm lên Firestore:', payload);
  
      const newId = await productService.createProduct(payload);
  
      onSaved?.({ id: newId, ...payload });
  
      Alert.alert('Thành công', 'Đã thêm sản phẩm mới!');
      onClose();
    } catch (error: any) {
      console.error('Lỗi khi tạo sản phẩm:', error);
      Alert.alert('Lỗi', error.message || 'Không thể tạo sản phẩm.');
    }
  };
  

  return (
    <Modal visible={visible} transparent animationType="fade">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <Block
            className="absolute left-0 right-0 mx-4 bg-white rounded-xl p-4 shadow-lg z-50 max-h-[95%]"
            style={{ top: keyboardVisible ? 0 : '10%' }}
          >
            {/* Header */}
            <Block className="flex-row justify-between items-center mb-4">
              <Text type="semiBold16">Tạo sản phẩm mới</Text>
              <TouchableOpacity onPress={onClose}>
                <Text className="text-red-500" type="regular12">
                  Close
                </Text>
              </TouchableOpacity>
            </Block>

            {/* Tabs */}
            <Block className="flex-row gap-x-2 mb-3">
              {TABS.map((tab) => (
                <TouchableOpacity
                  key={tab.key}
                  className={`flex-1 py-3 rounded-xl items-center justify-center ${
                    activeTab === tab.key ? 'bg-green-500' : 'bg-gray-200'
                  }`}
                  onPress={() => setActiveTab(tab.key)}
                >
                  <Text
                    className={`${
                      activeTab === tab.key ? 'text-white' : 'text-gray-700'
                    } text-sm`}
                    type="regular12"
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </Block>

            {/* Tab Content */}
            <Block className="flex-1 min-h-[300px]">{renderTab()}</Block>

            {/* Save Button */}
            <Block className="mt-6 mb-4">
              <TouchableOpacity
                onPress={handleSave}
                className="bg-green-600 py-4 rounded-xl items-center justify-center"
              >
                <Text className="text-white text-lg" type="semiBold16">
                  Lưu
                </Text>
              </TouchableOpacity>
            </Block>
          </Block>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default ProductCreateModal;
