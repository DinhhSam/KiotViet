import React from 'react';
import { TouchableOpacity } from 'react-native';
import { Block, Text } from '@components';

interface FooterSummaryProps {
  totalAmount: number;
  onCheckout: () => void;
}

export const FooterSummary: React.FC<FooterSummaryProps> = ({ totalAmount, onCheckout }) => {
  const formatCurrency = (amount: number) => amount.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });

  return (
    <Block className="mt-4 h-24 flex-row items-center justify-between border-t border-gray-200 pt-4 bg-white px-4">
      <Text type="bold16" className="text-gray-800">
        Tổng tiền hàng: {formatCurrency(totalAmount)}
      </Text>
      <TouchableOpacity onPress={onCheckout} className="rounded-lg bg-blue-500 px-4 py-3">
        <Text type="bold16" className="text-white">
          THANH TOÁN
        </Text>
      </TouchableOpacity>
    </Block>
  );
};