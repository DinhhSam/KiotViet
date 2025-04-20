import React, { useState } from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import routes from '@navigation/routes';
import {
  ListOfGoods,
  Account,
  Dashboard,
  CheckInventory,
  CreatePRScreen,
  ExportCancel,
  ImportFileScreenExpoertCancel,
  ReturnImportedGoods,
  ImpFileReturnImportedGoods,
} from '@screens/main';
import { RightDrawerModal } from '../../components/common/RightDrawerModal';
import LeftDrawerContent from '../../components/common/LeftDrawerContent';
import Header from '../../components/common/Header';
import { PricebookScreen } from '@screens/main/PriceSettingsScreen';
import { NavigatorScreenParams } from '@react-navigation/native';
import HomeContainer, { BottomTabParamList } from '@navigation/HomeContainer';

// Define types for drawer navigation
export type DrawerParamList = {
  [routes.DASHBOARD]: undefined;
  [routes.LISTOFGOODS]: undefined;
  [routes.ACCOUNT]: undefined;
  [routes.CHECKINVENTORY]: undefined;
  [routes.CREATEPRINVENTORY]: undefined;
  [routes.PRICE_SETTINGS_SCREEN]: undefined;
  [routes.EXPORTCANCEL]: undefined;
  [routes.IMPORTFILESCREENEXPOERTCANCEL]: undefined;
  [routes.RETURNIMPORTEDGOODS]: undefined;
  [routes.IMPFILERETURNIMPORTEDGOODS]: undefined;
  [routes.PRICE_SETTINGS_SCREEN]: undefined;
};

const Drawer = createDrawerNavigator<DrawerParamList>();

export const MainStack = () => {
  const [isRightDrawerVisible, setIsRightDrawerVisible] = useState(false);

  const toggleRightDrawer = () => {
    setIsRightDrawerVisible(!isRightDrawerVisible);
  };

  return (
    <>
      <Drawer.Navigator
        drawerContent={(props) => <LeftDrawerContent {...props} />}
        screenOptions={({ navigation }) => ({
          drawerStyle: { width: '70%' },
          headerShown: true,
          header: (props) => (
            <Header onMenuPress={() => navigation.openDrawer()} onUserPress={toggleRightDrawer} />
          ),
          headerTitle: '',
        })}>
        <Drawer.Screen name={routes.DASHBOARD} component={Dashboard} />

        <Drawer.Screen
          name={routes.LISTOFGOODS}
          component={ListOfGoods}
          options={({ navigation }) => ({
            header: () => (
              <Header onMenuPress={() => navigation.openDrawer()} onUserPress={toggleRightDrawer} />
            ),
            headerTitle: '',
          })}
        />

        <Drawer.Screen
          name={routes.ACCOUNT}
          component={Account}
          options={({ navigation }) => ({
            header: () => (
              <Header onMenuPress={() => navigation.openDrawer()} onUserPress={toggleRightDrawer} />
            ),
            headerTitle: '',
          })}
        />

        <Drawer.Screen
          name={routes.CHECKINVENTORY}
          component={CheckInventory}
          options={({ navigation }) => ({
            header: () => (
              <Header onMenuPress={() => navigation.openDrawer()} onUserPress={toggleRightDrawer} />
            ),
            headerTitle: '',
          })}
        />

        <Drawer.Screen
          name={routes.CREATEPRINVENTORY}
          component={CreatePRScreen}
          options={({ navigation }) => ({
            header: () => (
              <Header onMenuPress={() => navigation.openDrawer()} onUserPress={toggleRightDrawer} />
            ),
            headerTitle: '',
          })}
        />

        <Drawer.Screen
          name={routes.EXPORTCANCEL}
          component={ExportCancel}
          options={({ navigation }) => ({
            header: () => (
              <Header onMenuPress={() => navigation.openDrawer()} onUserPress={toggleRightDrawer} />
            ),
            headerTitle: '',
          })}
        />
        <Drawer.Screen
          name={routes.IMPORTFILESCREENEXPOERTCANCEL}
          component={ImportFileScreenExpoertCancel}
          options={({ navigation }) => ({
            header: () => (
              <Header onMenuPress={() => navigation.openDrawer()} onUserPress={toggleRightDrawer} />
            ),
            headerTitle: '',
          })}
        />
        <Drawer.Screen
          name={routes.RETURNIMPORTEDGOODS}
          component={ReturnImportedGoods}
          options={({ navigation }) => ({
            header: () => (
              <Header onMenuPress={() => navigation.openDrawer()} onUserPress={toggleRightDrawer} />
            ),
            headerTitle: '',
          })}
        />
        <Drawer.Screen
          name={routes.IMPFILERETURNIMPORTEDGOODS}
          component={ImpFileReturnImportedGoods}
          options={({ navigation }) => ({
            header: () => (
              <Header onMenuPress={() => navigation.openDrawer()} onUserPress={toggleRightDrawer} />
            ),
            headerTitle: '',
          })}
        />
        <Drawer.Screen name={routes.PRICE_SETTINGS_SCREEN} component={PricebookScreen} />
      </Drawer.Navigator>
      <RightDrawerModal isVisible={isRightDrawerVisible} onClose={toggleRightDrawer} />
    </>
  );
};
