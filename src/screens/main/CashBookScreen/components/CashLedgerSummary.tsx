import React from 'react';
import { TouchableOpacity } from 'react-native';
import { AntDesign } from '@expo/vector-icons';
import { Block, Text } from '@components';

interface CashLedgerSummaryProps {
  openingBalance?: number | string; 
  totalIncome?: number | string;
  totalExpense?: number | string;
  closingBalance?: number | string;
}

export const CashLedgerSummary: React.FC<CashLedgerSummaryProps> = ({
  openingBalance = '18,321,296,267', 
  totalIncome = 0,
  totalExpense = 0,
  closingBalance = '18,321,296,267',
}) => {
  return (
    <Block className="bg-white p-4 shadow-sm">
      <Block className="flex-row justify-between mb-3">
        {/* Quỹ đầu kỳ */}
        <Block className="items-center flex-1 px-1">
          <Text type="regular14" className="text-gray-600 mb-1 text-center" numberOfLines={1}>
            Quỹ đầu kỳ
          </Text>
          <Text type="semiBold16" className="text-gray-800 text-center" numberOfLines={1}>
            {typeof openingBalance === 'number' ? openingBalance.toLocaleString() : openingBalance}
          </Text>
        </Block>
        {/* Tổng thu */}
        <Block className="items-center flex-1 px-1">
          <Text type="regular14" className="text-gray-600 mb-1 text-center" numberOfLines={1}>
            Tổng thu
          </Text>
          <Text type="semiBold16" className="text-blue-600 text-center" numberOfLines={1}>
            {typeof totalIncome === 'number' ? totalIncome.toLocaleString() : totalIncome}
          </Text>
        </Block>
      </Block>
      <Block className="flex-row justify-between">
        {/* Tổng chi */}
        <Block className="items-center flex-1 px-1">
          <Text type="regular14" className="text-gray-600 mb-1 text-center" numberOfLines={1}>
            Tổng chi
          </Text>
          <Text type="semiBold16" className="text-red-600 text-center" numberOfLines={1}>
             {typeof totalExpense === 'number' ? totalExpense.toLocaleString() : totalExpense}
          </Text>
        </Block>
        {/* Tồn quỹ */}
        <Block className="items-center flex-1 px-1">
          <Block className="flex-row items-center justify-center mb-1">
            <Text type="regular14" className="text-gray-600 mr-1 text-center" numberOfLines={1}>
              Tồn quỹ
            </Text>
            <TouchableOpacity>
              <AntDesign name="infocirlceo" size={14} color="#9CA3AF" />
            </TouchableOpacity>
          </Block>
          <Text type="semiBold16" className="text-green-600 text-center" numberOfLines={1}>
            {typeof closingBalance === 'number' ? closingBalance.toLocaleString() : closingBalance}
          </Text>
        </Block>
      </Block>
    </Block>
  );
};