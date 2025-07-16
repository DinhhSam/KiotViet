import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import {
  Modal,
  TouchableOpacity,
  TextInput,
  View,
  ScrollView,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { Block, Text } from '@components';
import AntDesign from '@expo/vector-icons/AntDesign';
import { PaymentMethod, DiscountType } from 'firebase/types/receipt';
import { Picker } from '@react-native-picker/picker';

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
  onConfirm: () => Promise<void> | void;
  invoiceDiscountType?: DiscountType;
  setInvoiceDiscountType?: (type: DiscountType) => void;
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
  invoiceDiscountType: propInvoiceDiscountType,
  setInvoiceDiscountType: propSetInvoiceDiscountType,
}) => {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [localInvoiceDiscountType, setLocalInvoiceDiscountType] = useState<DiscountType>(DiscountType.VND);
  
  // Sử dụng prop nếu có, không thì dùng local state
  const invoiceDiscountType = propInvoiceDiscountType || localInvoiceDiscountType;
  const setInvoiceDiscountType = propSetInvoiceDiscountType || setLocalInvoiceDiscountType;

  // Tính toán số tiền cần trả dựa trên loại giảm giá
  const calculatedAmountDue = invoiceDiscountType === DiscountType.PERCENTANCE
    ? totalAmount - totalAmount * (discount / 100)
    : totalAmount - discount;

  const formatCurrency = (amount: number) =>
    amount.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });

  const paymentMethods = [
    { label: 'Tiền mặt', value: PaymentMethod.CASH },
    { label: 'Chuyển khoản', value: PaymentMethod.TRANSFER },
    { label: 'Thẻ', value: PaymentMethod.CARD },
    { label: 'Ví điện tử', value: PaymentMethod.E_WALLET },
  ];

  const handleConfirm = async () => {
    if (calculatedAmountDue < 0) {
      setError('Số tiền phải trả không hợp lệ.');
      return;
    }
    if (selectedProducts.length === 0) {
      setError('Vui lòng chọn ít nhất một sản phẩm.');
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      await onConfirm();
    } catch (err) {
      setError('Đã xảy ra lỗi khi xử lý thanh toán.');
    } finally {
      setIsLoading(false);
    }
  };

  // Get screen height for dynamic maxHeight calculation
  const { height } = Dimensions.get('window');

  return (
    <Modal animationType="slide" transparent={true} visible={visible} onRequestClose={onClose}>
      <View className="flex-1 items-center justify-center bg-black/50">
        <Block className="w-11/12 rounded-lg bg-white p-6">
          {/* Header */}
          <Block className="mb-4 flex-row items-center justify-between">
            <Text type="bold18" className="text-gray-800">
              {customerName}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <AntDesign name="close" size={24} color="#374151" />
            </TouchableOpacity>
          </Block>

          <Text type="regular14" className="mb-2 text-gray-600">
            Công nợ: {formatCurrency(customerDebt)}
          </Text>

          {/* Scrollable Content */}
          <ScrollView
            style={{ maxHeight: height * 0.6 }} // Fixed height (60% of screen height, adjust as needed)
            showsVerticalScrollIndicator={true}
            contentContainerStyle={{ paddingBottom: 16 }}>
            {/* Product List */}
            <Block className="mb-4">
              <Text type="bold16" className="mb-2 text-gray-800">
                Danh sách sản phẩm
              </Text>
              {selectedProducts.length > 0 ? (
                selectedProducts.map((item) => (
                  <Block
                    key={item.id}
                    className="flex-row justify-between border-b border-gray-200 py-2">
                    <View className="flex-1">
                      <Text type="regular14" className="text-gray-800">
                        {item.name}
                      </Text>
                      <Text type="regular12" className="text-gray-600">
                        Số lượng: {item.quantity} | Giá: {formatCurrency(item.price)}
                      </Text>
                      {item.notes && (
                        <Text type="regular12" className="text-gray-600">
                          Ghi chú: {item.notes}
                        </Text>
                      )}
                      {item.discount?.value ? (
                        <Text type="regular12" className="text-gray-600">
                          Giảm giá: {item.discount.value.toString()}
                          {item.discount.type === DiscountType.PERCENTANCE ? '%' : ' VND'}
                        </Text>
                      ) : null}
                    </View>
                    <Text type="regular14" className="text-gray-800">
                      {formatCurrency(item.total)}
                    </Text>
                  </Block>
                ))
              ) : (
                <Text type="regular14" className="text-gray-600">
                  Không có sản phẩm
                </Text>
              )}
            </Block>

            {/* Amount Details */}
            <Block className="mb-4">
              <Block className="mb-2 flex-row justify-between">
                <Text type="regular14" className="text-gray-800">
                  Tổng tiền hàng:
                </Text>
                <Text type="regular14" className="text-gray-800">
                  {formatCurrency(totalAmount)}
                </Text>
              </Block>
              <Block className="mb-2 flex-row justify-between">
                <Text type="regular14" className="text-gray-800">
                  Giảm giá hóa đơn:
                </Text>
                <View className="flex-row items-center">
                  <TextInput
                    className="w-32 rounded-md border border-gray-300 p-2 text-right text-gray-800"
                    keyboardType="numeric"
                    value={discount.toString()}
                    onChangeText={(text) => {
                      const value = parseFloat(text) || 0;
                      if (invoiceDiscountType === DiscountType.PERCENTANCE) {
                        // Khi giảm giá theo phần trăm, giá trị phải từ 0-100
                        if (value >= 0 && value <= 100) {
                          setDiscount(value);
                          setError(null);
                        } else {
                          setError('Phần trăm giảm giá phải từ 0-100%.');
                        }
                      } else {
                        // Khi giảm giá theo VND, giá trị không được vượt quá tổng tiền
                        if (value >= 0 && value <= totalAmount) {
                          setDiscount(value);
                          setError(null);
                        } else {
                          setError('Giảm giá không hợp lệ.');
                        }
                      }
                    }}
                    placeholder="0"
                    placeholderTextColor="#9CA3AF"
                  />
                  <Text type="regular14" className="ml-2">
                    {invoiceDiscountType === DiscountType.PERCENTANCE ? '%' : 'VND'}
                  </Text>
                  <Picker
                    selectedValue={invoiceDiscountType}
                    onValueChange={(value) => {
                      setInvoiceDiscountType(value);
                      // Reset discount khi chuyển đổi loại giảm giá
                      setDiscount(0);
                      setError(null);
                    }}
                    style={{ width: 80 }}>
                    <Picker.Item label="VND" value={DiscountType.VND} />
                    <Picker.Item label="%" value={DiscountType.PERCENTANCE} />
                  </Picker>
                </View>
              </Block>
              {/* Hiển thị số tiền giảm giá thực tế */}
              {discount > 0 && (
                <Block className="mb-2 flex-row justify-between">
                  <Text type="regular12" className="text-gray-600">
                    Số tiền giảm giá:
                  </Text>
                  <Text type="regular12" className="text-gray-600">
                    {formatCurrency(
                      invoiceDiscountType === DiscountType.PERCENTANCE
                        ? totalAmount * (discount / 100)
                        : discount
                    )}
                  </Text>
                </Block>
              )}
              <Block className="mb-2 flex-row justify-between">
                <Text type="bold16" className="text-gray-800">
                  Khách cần trả:
                </Text>
                <Text type="bold16" className="text-gray-800">
                  {formatCurrency(calculatedAmountDue)}
                </Text>
              </Block>
            </Block>

            {/* Notes */}
            <Block className="mb-4">
              <Text type="regular14" className="mb-1 text-gray-600">
                Ghi chú hóa đơn
              </Text>
              <TextInput
                className="rounded-md border border-gray-300 p-2 text-gray-800"
                placeholder="Nhập ghi chú hóa đơn (nếu có)"
                value={noted}
                onChangeText={setNoted}
                placeholderTextColor="#9CA3AF"
              />
            </Block>

            {/* Payment Methods */}
            <Text type="bold16" className="mb-2 text-gray-800">
              Phương thức thanh toán
            </Text>
            <Block className="mb-4 flex-row flex-wrap">
              {paymentMethods.map((method) => (
                <TouchableOpacity
                  key={method.value}
                  onPress={() => setPaymentMethod(method.value)}
                  className={`mb-2 mr-2 rounded-full border px-4 py-2 ${
                    paymentMethod === method.value
                      ? 'border-blue-500 bg-blue-100'
                      : 'border-gray-300 bg-white'
                  }`}>
                  <Text
                    type="regular14"
                    className={`text-gray-800 ${paymentMethod === method.value ? 'text-blue-500' : ''}`}>
                    {method.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </Block>

            {/* Error Message */}
            {error && (
              <Text type="regular14" className="mb-4 text-red-500">
                {error}
              </Text>
            )}
          </ScrollView>

          {/* Fixed Payment Button */}
          <Block style={{ flexShrink: 0, marginTop: 16 }}>
            <TouchableOpacity
              onPress={handleConfirm}
              className="rounded-lg bg-blue-500 px-4 py-3"
              disabled={calculatedAmountDue < 0 || !!error || isLoading}>
              {isLoading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text type="bold16" className="text-center text-white">
                  THANH TOÁN
                </Text>
              )}
            </TouchableOpacity>
          </Block>
        </Block>
      </View>
    </Modal>
  );
};
