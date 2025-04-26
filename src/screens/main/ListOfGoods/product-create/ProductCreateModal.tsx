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
import { createProduct } from 'firebase/service/productService';
import { getCurrentUser } from 'firebase/service/authService';

const TABS = [
  { key: 'info', label: 'Thông tin' },
  { key: 'description', label: 'Mô tả chi tiết' },
  { key: 'branch', label: 'Chi nhánh kinh doanh' },
];

const ProductCreateModal = ({ visible, onClose }: { visible: boolean; onClose: () => void }) => {
  const [activeTab, setActiveTab] = useState('info');
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [productData, setProductData] = useState<any>({});

  // Lắng nghe sự kiện bàn phím
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardVisible(true);
    });
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);
    });

    return () => {
      keyboardDidHideListener.remove();
      keyboardDidShowListener.remove();
    };
  }, []);

  const renderTab = () => {
    switch (activeTab) {
      case 'info':
        return <ProductInfoTab onChange={(data) => setProductData((prev) => ({ ...prev, ...data }))} />;
      case 'description':
        return <ProductDescriptionTab onChange={(desc) => setProductData((prev) => ({ ...prev, description: desc }))} />;
      case 'branch':
        return <ProductBranchTab onChange={(branches) => setProductData((prev) => ({ ...prev, branchSpecific: branches }))} />;
      default:
        return null;
    }
  };

  const handleSave = async () => {
    try {
      const user = await getCurrentUser();
      if (!user?.branch) throw new Error('Không tìm thấy chi nhánh người dùng.');

      const payload = {
        ...productData,
        branchSpecific: productData.branchSpecific ?? [user.branch],
        isDirectSales: productData.isDirectSales ?? true,
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
      };

      // Log dữ liệu sản phẩm trước khi lưu
      console.log("Dữ liệu sản phẩm đang lưu vào Firestore:", payload);

      // Gọi hàm createProduct để lưu sản phẩm vào Firestore
      const productId = await createProduct(payload);

      // Xác nhận lưu thành công
      Alert.alert('Thành công', 'Đã thêm sản phẩm mới!');
      onClose();
    } catch (error) {
      console.error('Lỗi khi tạo sản phẩm:', error);
      Alert.alert('Lỗi', 'Không thể tạo sản phẩm.');
    }
  };
  return (
    <Modal visible={visible} transparent animationType="fade">
       <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <Block className="absolute left-0 right-0 mx-4 bg-white rounded-xl p-4 shadow-lg z-50 max-h-[95%]" style={{ top: keyboardVisible ? 0 : '10%' }}>
              {/* Header */}
              <Block className="flex-row justify-between items-center mb-4">
              <Text type="semiBold16">Tạo sản phẩm mới</Text>
                <TouchableOpacity onPress={onClose}>
                  <Text className="text-red-500" type="regular12">
                    Đóng
                  </Text>
                </TouchableOpacity>
              </Block>

              {/* Tabs */}
              <Block className="flex-row gap-x-2 mb-3">
                {TABS.map((tab) => (
                  <TouchableOpacity
                    key={tab.key}
                    className={`flex-1 py-3 rounded-xl items-center justify-center ${activeTab === tab.key ? 'bg-green-500' : 'bg-gray-200'}`}
                    onPress={() => setActiveTab(tab.key)}
                  >
                    <Text className={`${activeTab === tab.key ? 'text-white' : 'text-gray-700'} text-sm`} type="regular12">
                      {tab.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </Block>

              {/* Tab Content */}
              <Block className="flex-1 min-h-[300px]">{renderTab()}</Block>
              <Block className="mt-6 mb-4">
                <TouchableOpacity onPress={handleSave} className="bg-green-600 py-4 rounded-xl items-center justify-center">
                  <Text className="text-white text-lg" type="semiBold16">Lưu</Text>
                </TouchableOpacity>
              </Block>
            </Block>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default ProductCreateModal;
