import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Block } from '@components';
import CustomerInfoTab from './detail-tabs/CustomerInfoTab';
import SaleHistoryTab from './detail-tabs/SaleHistoryTab';  // Import đúng file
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
    <Block className="bg-gray-50 p-3 rounded-md">
      {/* Tabs */}
      <View className="flex-row flex-wrap gap-4 mb-3">
        {tabOptions.map(({ key, label }) => (
          <TouchableOpacity key={key} onPress={() => setTab(key as any)}>
            <Text
              className={`font-semibold text-sm px-3 py-1 rounded-full ${
                tab === key ? 'bg-blue-600 text-white' : 'text-gray-600 bg-gray-200'
              }`}
            >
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
