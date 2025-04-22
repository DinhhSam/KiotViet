import React from 'react';
import {  TouchableOpacity } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Block, Text } from '@components';

const ActionButtons = ({ onExport, onImport }:any) => {
  return (
    <Block className="flex-row justify-between p-4">
      <TouchableOpacity
        className="mr-2 flex-row items-center justify-center rounded bg-blue-500 px-4 py-2"
        onPress={onExport}
      >
        <AntDesign name="download" size={18} color="#fff" />
        <Text type="bold12" className="ml-2 text-center text-sm font-bold text-white">
          Export ra Excel
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        className="flex-row items-center justify-center rounded bg-green-500 px-4 py-2"
        onPress={onImport}
      >
        <Ionicons name="cloud-upload-outline" size={18} color="#fff" />
        <Text type="bold12" className="ml-2 text-center text-sm font-bold text-white">
          Import từ Excel
        </Text>
      </TouchableOpacity>
    </Block>
  );
};

export default ActionButtons;