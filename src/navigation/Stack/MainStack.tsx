import React, { useState } from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { NavigatorScreenParams } from '@react-navigation/native';

import HomeContainer, { BottomTabParamList } from '@navigation/HomeContainer';
import routes from '@navigation/routes';

import { RightDrawerModal } from '../../components/common/RightDrawerModal';
import LeftDrawerContent from '../../components/common/LeftDrawerContent';
import Header from '../../components/common/Header';

import { ListOfGoods, Account } from '@screens/main';

// Define types for drawer navigation
export type DrawerParamList = {
  [routes.MAIN]: NavigatorScreenParams<BottomTabParamList>;
  [routes.LISTOFGOODS]: undefined;
  [routes.ACCOUNT]: undefined;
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
        screenOptions={{
          drawerStyle: { width: '70%' },
          headerShown: true,
        }}
      >
        <Drawer.Screen
          name={routes.MAIN}
          component={HomeContainer}
          options={({ navigation }) => ({
            header: () => (
              <Header
                onMenuPress={() => navigation.openDrawer()}
                onUserPress={toggleRightDrawer}
              />
            ),
            headerTitle: '',
          })}
        />

        <Drawer.Screen
          name={routes.LISTOFGOODS}
          component={ListOfGoods}
          options={({ navigation }) => ({
            header: () => (
              <Header
                onMenuPress={() => navigation.openDrawer()}
                onUserPress={toggleRightDrawer}
              />
            ),
            headerTitle: '',
          })}
        />

        <Drawer.Screen
          name={routes.ACCOUNT}
          component={Account}
          options={({ navigation }) => ({
            header: () => (
              <Header
                onMenuPress={() => navigation.openDrawer()}
                onUserPress={toggleRightDrawer}
              />
            ),
            headerTitle: '',
          })}
        />
      </Drawer.Navigator>

      <RightDrawerModal
        isVisible={isRightDrawerVisible}
        onClose={toggleRightDrawer}
      />
    </>
  );
};
