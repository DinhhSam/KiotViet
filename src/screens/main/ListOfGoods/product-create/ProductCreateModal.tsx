import React, { useState, useEffect } from 'react';
import { Modal, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, Keyboard } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import ProductInfoTab from './ProductInfoTab';
import ProductDescriptionTab from './ProductDescriptionTab';
import ProductBranchTab from './ProductBranchTab';

const TABS = [
  { key: 'info', label: 'Thông tin' },
  { key: 'description', label: 'Mô tả chi tiết' },
  { key: 'branch', label: 'Chi nhánh kinh doanh' },
];

const ProductCreateModal = ({ visible, onClose }: { visible: boolean; onClose: () => void }) => {
  const [activeTab, setActiveTab] = useState('info');
  const [keyboardVisible, setKeyboardVisible] = useState(false);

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
        return <ProductInfoTab />;
      case 'description':
        return <ProductDescriptionTab />;
      case 'branch':
        return <ProductBranchTab />;
      default:
        return null;
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <Block className="flex-1 bg-black/40">
            <Block
              className="absolute left-0 right-0 mx-4 bg-white rounded-xl p-4 shadow-lg z-50 max-h-[95%]"
              style={{ top: keyboardVisible ? 0 : '10%' }} // Đặt modal xuống 1 tý khi bàn phím đóng
            >
              {/* Header */}
              <Block className="flex-row justify-between items-center mb-4">
                <Text type="semiBold16">Tạo hàng hóa</Text>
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
            </Block>
          </Block>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default ProductCreateModal;
