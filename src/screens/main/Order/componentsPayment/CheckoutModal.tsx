import React, { useState } from 'react';
import { Modal, TouchableOpacity, TextInput, View, FlatList } from 'react-native';
import { Block, Text } from '@components';
import AntDesign from '@expo/vector-icons/AntDesign';
import { PaymentMethod, DiscountType } from 'firebase/types/receipt';

interface Product {
  id: string;
  name: string;
  price: number;
  quantity: number;
  total: number;
  notes?: string;
  discount?: { type: DiscountType; value: number };
}

interface CheckoutModalProps {
  visible: boolean;
  onClose: () => void;
  customerName: string;
  customerDebt: number;
  totalAmount: number;
  discount: number;
  setDiscount: (discount: number) => void;
  noted: string;
  setNoted: (noted: string) => void;
  amountDue: number;
  selectedProducts: Product[];
  paymentMethod: PaymentMethod;
  setPaymentMethod: (method: PaymentMethod) => void;
  onConfirm: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  visible,
  onClose,
  customerName,
  customerDebt,
  totalAmount,
  discount,
  setDiscount,
  noted,
  setNoted,
  amountDue,
  selectedProducts,
  paymentMethod,
  setPaymentMethod,
  onConfirm,
}) => {
  const [error, setError] = useState<string | null>(null);

  const formatCurrency = (amount: number) => amount.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });

  const paymentMethods = [
    { label: 'Tiền mặt', value: PaymentMethod.CASH },
    { label: 'Chuyển khoản', value: PaymentMethod.TRANSFER },
    { label: 'Thẻ', value: PaymentMethod.CARD },
    { label: 'Ví điện tử', value: PaymentMethod.E_WALLET },
  ];

  const handleConfirm = () => {
    if (amountDue < 0) {
      setError('Số tiền phải trả không hợp lệ.');
      return;
    }
    if (selectedProducts.length === 0) {
      setError('Vui lòng chọn ít nhất một sản phẩm.');
      return;
    }
    setError(null);
    onConfirm();
  };

  return (
    <Modal animationType="slide" transparent={true} visible={visible} onRequestClose={onClose}>
      <View className="flex-1 items-center justify-center bg-black/50">
        <Block className="w-11/12 rounded-lg bg-white p-6">
          <Block className="mb-4 flex-row items-center justify-between">
            <Text type="bold18" className="text-gray-800">
              {customerName}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <AntDesign name="close" size={24} color="#374151" />
            </TouchableOpacity>
          </Block>

          <Text type="regular14" className="text-gray-600 mb-2">
            Công nợ: {formatCurrency(customerDebt)}
          </Text>

          <Block className="mb-4">
            <Text type="bold16" className="text-gray-800 mb-2">Danh sách sản phẩm</Text>
            <FlatList
              data={selectedProducts}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <Block className="flex-row justify-between py-2 border-b border-gray-200">
                  <View className="flex-1">
                    <Text type="regular14" className="text-gray-800">{item.name}</Text>
                    <Text type="regular12" className="text-gray-600">
                      Số lượng: {item.quantity} | Giá: {formatCurrency(item.price)}
                    </Text>
                    {item.notes && (
                      <Text type="regular12" className="text-gray-600">Ghi chú: {item.notes}</Text>
                    )}
                    {item.discount?.value ? (
                      <Text type="regular12" className="text-gray-600">
                        Giảm giá: {item.discount.value.toString()}{item.discount.type === DiscountType.PERCENTAGE ? '%' : ' VND'}
                      </Text>
                    ) : null}
                  </View>
                  <Text type="regular14" className="text-gray-800">{formatCurrency(item.total)}</Text>
                </Block>
              )}
              ListEmptyComponent={<Text type="regular14" className="text-gray-600">Không có sản phẩm</Text>}
            />
          </Block>

          <Block className="mb-4">
            <Block className="flex-row justify-between mb-2">
              <Text type="regular14" className="text-gray-800">Tổng tiền hàng:</Text>
              <Text type="regular14" className="text-gray-800">{formatCurrency(totalAmount)}</Text>
            </Block>
            <Block className="flex-row justify-between mb-2">
              <Text type="regular14" className="text-gray-800">Giảm giá hóa đơn:</Text>
              <TextInput
                className="border border-gray-300 rounded-md p-2 text-gray-800 w-32 text-right"
                keyboardType="numeric"
                value={discount.toString()}
                onChangeText={(text) => {
                  const value = parseFloat(text) || 0;
                  if (value >= 0 && value <= totalAmount) {
                    setDiscount(value);
                    setError(null);
                  } else {
                    setError('Giảm giá không hợp lệ.');
                  }
                }}
                placeholder="0"
                placeholderTextColor="#9CA3AF"
              />
            </Block>
            <Block className="flex-row justify-between mb-2">
              <Text type="bold16" className="text-gray-800">Khách cần trả:</Text>
              <Text type="bold16" className="text-gray-800">{formatCurrency(amountDue)}</Text>
            </Block>
          </Block>

          <Block className="mb-4">
            <Text type="regular14" className="text-gray-600 mb-1">Ghi chú hóa đơn</Text>
            <TextInput
              className="border border-gray-300 rounded-md p-2 text-gray-800"
              placeholder="Nhập ghi chú hóa đơn (nếu có)"
              value={noted}
              onChangeText={setNoted}
              placeholderTextColor="#9CA3AF"
            />
          </Block>

          <Text type="bold16" className="text-gray-800 mb-2">Phương thức thanh toán</Text>
          <Block className="mb-4 flex-row flex-wrap">
            {paymentMethods.map((method) => (
              <TouchableOpacity
                key={method.value}
                onPress={() => setPaymentMethod(method.value)}
                className={`mb-2 mr-2 rounded-full border px-4 py-2 ${
                  paymentMethod === method.value ? 'border-blue-500 bg-blue-100' : 'border-gray-300 bg-white'
                }`}
              >
                <Text
                  type="regular14"
                  className={`text-gray-800 ${paymentMethod === method.value ? 'text-blue-500' : ''}`}
                >
                  {method.label}
                </Text>
              </TouchableOpacity>
            ))}
          </Block>

          {error && (
            <Text type="regular14" className="text-red-500 mb-4">
              {error}
            </Text>
          )}

          <TouchableOpacity
            onPress={handleConfirm}
            className="rounded-lg bg-blue-500 px-4 py-3"
            disabled={amountDue < 0 || !!error}
          >
            <Text type="bold16" className="text-center text-white">
              THANH TOÁN
            </Text>
          </TouchableOpacity>
        </Block>
      </View>
    </Modal>
  );
};