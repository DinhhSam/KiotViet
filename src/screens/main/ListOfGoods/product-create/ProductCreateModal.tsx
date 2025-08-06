import React, { useState, useEffect } from 'react';
import {
  Modal,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  View,
  Keyboard,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import ProductInfoTab from './ProductInfoTab';
import ProductDescriptionTab from './ProductDescriptionTab';
import ProductBranchTab from './ProductBranchTab';
import productService from 'firebase/service/productService';
import { ProductType } from 'firebase/types';
import { uploadMultipleFilesToCloudinary } from 'firebase/service/cloudinary/upload';
import { useAppSelector } from '@hooks';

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
  const authState = useAppSelector((state) => state.root?.auth);
  const branchId = authState?.user?.branch || 'default_branch';
  const [activeTab, setActiveTab] = useState('info');
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false); // Theo dõi trạng thái xử lý
  const [productData, setProductData] = useState<any>({ type: initialType });

  useEffect(() => {
    if (visible) {
      setProductData({ type: initialType });
      setActiveTab('info');
    }
  }, [visible, initialType]);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const validateData = () => {
    if (!productData.name) return 'Vui lòng nhập tên sản phẩm';
    if (!productData.category) return 'Vui lòng chọn nhóm hàng';
    if (!productData.type) return 'Vui lòng chọn loại sản phẩm';
    if (productData.costPrice === undefined || productData.costPrice < 0)
      return 'Vui lòng nhập giá vốn hợp lệ';
    if (productData.sellingPrice === undefined || productData.sellingPrice < 0)
      return 'Vui lòng nhập giá bán hợp lệ';
    if (!productData.branchSpecific) return 'Vui lòng chọn chi nhánh áp dụng';
    if (productData.isDirectSales === undefined) return 'Vui lòng chọn trạng thái bán trực tiếp';
    if (productData.isActive === undefined) return 'Vui lòng chọn trạng thái kích hoạt';
    if (productData.inventory && productData.inventory.current === undefined)
      return 'Vui lòng nhập tồn kho hiện tại';
    if (
      productData.commission &&
      (!productData.commission.type || productData.commission.value === undefined)
    )
      return 'Vui lòng nhập đầy đủ thông tin hoa hồng';
    return null;
  };

  const renderTab = () => {
    switch (activeTab) {
      case 'info':
        return (
          <ProductInfoTab
            initialType={initialType}
            branchId={branchId}
            initialData={productData}
            onChange={(data) => setProductData((prev) => ({ ...prev, ...data }))}
          />
        );
      case 'description':
        return (
          <ProductDescriptionTab
            initialData={productData}
            onChange={(data) => setProductData((prev) => ({ ...prev, ...data }))}
          />
        );
      case 'branch':
        return (
          <ProductBranchTab
            branchId={branchId}
            initialData={productData}
            onChange={(data) => setProductData((prev) => ({ ...prev, ...data }))}
          />
        );
      default:
        return null;
    }
  };

  const handleSave = async () => {
    if (isProcessing) return;
    const validationError = validateData();
    if (validationError) {
      Alert.alert('Lỗi', validationError);
      return;
    }

    setIsProcessing(true);
    try {
      // TẠO PAYLOAD GỐC
      const payload = {
        ...productData,
        branchSpecific: productData.branchSpecific || branchId,
        isDirectSales: productData.isDirectSales ?? true,
        isActive: productData.isActive ?? true,
        createdAt: new Date(),
        updatedAt: new Date(),
        imgs:
          productData.imgs && productData.imgs.length > 0
            ? await uploadMultipleFilesToCloudinary(productData.imgs)
            : [],
      };

      // Nếu không có brand, gán nó là một chuỗi rỗng hoặc null để backend không báo lỗi
      if (!payload.brand) {
        payload.brand = null; 
      }

      const newId = await productService.createProduct(payload, payload.imgs);

      onSaved?.({ id: newId, ...payload });

      Alert.alert('Thành công', 'Đã thêm sản phẩm mới!');
      onClose();
    } catch (error: any) {
      Alert.alert('Lỗi', error.message || 'Không thể tạo sản phẩm.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <Block
            className="absolute left-0 right-0 z-50 mx-4 h-[85%] rounded-xl bg-white p-4 shadow-lg"
            style={{
              top: keyboardVisible ? '2%' : '10%',
              paddingBottom: keyboardVisible ? 60 : 20,
            }}>
            <Block className="mb-4 flex-row items-center justify-between">
              <Text type="semiBold16">Tạo sản phẩm mới</Text>
              <TouchableOpacity onPress={onClose} disabled={isProcessing}>
                <Text
                  className={`text-red-500 ${isProcessing ? 'opacity-50' : ''}`}
                  type="regular12">
                  Đóng
                </Text>
              </TouchableOpacity>
            </Block>

            <Block className="mb-3 flex-row gap-x-2">
              {TABS.map((tab) => (
                <TouchableOpacity
                  key={tab.key}
                  className={`flex-1 items-center justify-center rounded-xl py-3 ${
                    activeTab === tab.key ? 'bg-green-500' : 'bg-gray-200'
                  } ${isProcessing ? 'opacity-50' : ''}`}
                  onPress={() => setActiveTab(tab.key)}
                  disabled={isProcessing}>
                  <Text
                    className={`${activeTab === tab.key ? 'text-white' : 'text-gray-700'} text-sm`}
                    type="regular12">
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </Block>

            <Block className="flex-1">{renderTab()}</Block>

            <Block className="mt-2">
              <TouchableOpacity
                onPress={handleSave}
                disabled={isProcessing}
                className={`items-center justify-center rounded-xl py-4 ${
                  isProcessing ? 'bg-gray-400' : 'bg-green-600'
                }`}>
                <Text className="text-lg text-white" type="semiBold16">
                  Lưu
                </Text>
              </TouchableOpacity>
            </Block>
          </Block>
        </View>
      </KeyboardAvoidingView>

      {/* Full-screen loading overlay */}
      <Modal visible={isProcessing} transparent={true} animationType="fade">
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            justifyContent: 'center',
            alignItems: 'center',
            width: Dimensions.get('window').width,
            height: Dimensions.get('window').height,
          }}>
          <ActivityIndicator size="large" color="#ffffff" />
          <Text type="medium14" className="mt-4 text-lg text-white">
            Đang xử lý...
          </Text>
        </View>
      </Modal>
    </Modal>
  );
};

export default ProductCreateModal;
