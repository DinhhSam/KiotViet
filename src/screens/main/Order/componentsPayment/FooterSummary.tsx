import React from 'react';
import { TouchableOpacity } from 'react-native';
import { Block, Text } from '@components';
import { DiscountType } from 'firebase/types/receipt';

interface FooterSummaryProps {
  totalAmount: number;
  amountDue: number;
  discount: number;
  invoiceDiscountType: DiscountType;
  onCheckout: () => void;
}

export const FooterSummary: React.FC<FooterSummaryProps> = ({ 
  totalAmount, 
  amountDue, 
  discount, 
  invoiceDiscountType,
  onCheckout 
}) => {
  const formatCurrency = (amount: number) => amount.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });

  // Tính số tiền giảm giá thực tế
  const actualDiscountAmount = invoiceDiscountType === DiscountType.PERCENTANCE
    ? totalAmount * (discount / 100)
    : discount;

  return (
    <Block className="mt-4 h-24 flex-row items-center justify-between border-t border-gray-200 pt-4 bg-white px-4">
      <Block className="flex-1">
        <Text type="bold16" className="text-gray-800">
          Tổng tiền: {formatCurrency(amountDue)}
        </Text>
        {discount > 0 && (
          <Text type="regular12" className="text-gray-600">
            Giảm giá: {formatCurrency(actualDiscountAmount)}
          </Text>
        )}
      </Block>
      <TouchableOpacity onPress={onCheckout} className="rounded-lg bg-blue-500 px-4 py-3">
        <Text type="bold16" className="text-white">
          THANH TOÁN
        </Text>
      </TouchableOpacity>
    </Block>
  );
};