import React from 'react';
import { TouchableOpacity } from 'react-native';
import { Block, Text } from '@components';
import clsx from 'clsx';
import { colors } from '@themes';

interface TabsProps {
  activeTab: 'info' | 'scope' | 'advanced';
  setActiveTab: (tab: 'info' | 'scope' | 'advanced') => void;
}

const Tabs = ({ activeTab, setActiveTab }: TabsProps) => {
  const tabs = [
    { key: 'info', label: 'Thông tin' },
    { key: 'scope', label: 'Phạm vi áp dụng' },
    { key: 'advanced', label: 'Thiết lập nâng cao' },
  ];

  return (
    <Block className="flex-row border-b border-gray-200 mb-4 px-4 bg-gray-100">
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab.key}
          onPress={() => setActiveTab(tab.key as 'info' | 'scope' | 'advanced')}
          className={clsx(
            'flex-1 items-center py-3 border-b-2',
            activeTab === tab.key ? 'border-green-500' : 'border-transparent'
          )}
        >
          <Text
            type="bold12"
            className={clsx(
              activeTab === tab.key ? 'text-green-600' : 'text-gray-500'
            )}
          >
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </Block>
  );
};

export default Tabs;