import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

const FeatureInProgress = ({ onClose }: { onClose: () => void }) => {
  return (
    <View className="absolute top-0 bottom-0 left-0 right-0 bg-white justify-center items-center z-[9999]">
      <View className="p-5 w-4/5 items-center justify-center">
        <Text className="text-base text-gray-800 mb-5 text-center">
          🚧 Tính năng đang phát triển... 🚧
        </Text>
        <TouchableOpacity
          onPress={onClose}
          className="bg-emerald-500 px-6 py-3 rounded-md"
        >
          <Text className="text-white font-bold">Đã hiểu</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default FeatureInProgress;
