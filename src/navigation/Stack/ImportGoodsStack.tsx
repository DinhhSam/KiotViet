import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ImportGoodsScreen from '@screens/main/ImportGoods';
import ImportGoodsCreateScreen from '@screens/main/ImportGoods/Create';

export type ImportGoodsStackParamList = {
  ImportGoodsIndex: undefined;
  ImportGoodsCreate: undefined;
};

const Stack = createNativeStackNavigator<ImportGoodsStackParamList>();

const ImportGoodsStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="ImportGoodsIndex" 
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="ImportGoodsIndex" component={ImportGoodsScreen} />
      <Stack.Screen name="ImportGoodsCreate" component={ImportGoodsCreateScreen} />
    </Stack.Navigator>
  );
};

export default ImportGoodsStack;
