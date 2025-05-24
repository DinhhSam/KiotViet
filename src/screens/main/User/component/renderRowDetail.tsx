import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Block } from '@components';
import CustomerInfoTab from './detail-tabs/CustomerInfoTab';
import SaleHistoryTab from './detail-tabs/SaleHistoryTab'; // Import đúng file
import DebtTab from './detail-tabs/DebtTab';
import DetailTab from './detail-tabs/DetailTab';

type CustomerDetailProps = {
  row: any;
  onCustomerUpdated?: () => Promise<void>;
};

export const CustomerDetail: React.FC<CustomerDetailProps> = ({ row, onCustomerUpdated }) => {
  const [tab, setTab] = useState<'info' | 'history' | 'debt' | 'detail'>('info');

  const tabOptions = [
    { key: 'info', label: 'Thông tin' },
    { key: 'history', label: 'Bán/trả' },
    { key: 'debt', label: 'Nợ cần thu' },
    { key: 'detail', label: 'Chi tiết' },
  ];

  return (
    <Block className="rounded-md bg-gray-50 p-3">
      {/* Tabs */}
      <View className="mb-3 flex-row flex-wrap gap-4">
        {tabOptions.map(({ key, label }) => (
          <TouchableOpacity key={key} onPress={() => setTab(key as any)}>
            <Text
              className={`rounded-full px-6 py-3 text-sm font-semibold ${
                tab === key ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
              }`}>
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Nội dung theo từng tab */}
      {tab === 'info' && <CustomerInfoTab customer={row} onCustomerUpdated={onCustomerUpdated} />}
      {tab === 'history' && <SaleHistoryTab customerId={row.id} />}
      {tab === 'debt' && <DebtTab customer={row} />}
      {tab === 'detail' && <DetailTab customer={row} />}
    </Block>
  );
};
