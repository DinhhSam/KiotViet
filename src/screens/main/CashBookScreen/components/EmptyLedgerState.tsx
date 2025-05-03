import React from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Block, Text } from '@components';

export const EmptyLedgerState = () => {
  return (
    <Block className="items-center justify-center flex-1 py-20 bg-white">
      <MaterialCommunityIcons name="folder-outline" size={60} color="#D1D5DB" />
      <Text type="medium16" className="text-gray-500 mt-4">
        Không tìm thấy giao dịch nào phù hợp
      </Text>
    </Block>
  );
};