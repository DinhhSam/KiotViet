import React, { useState } from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { NavigatorScreenParams } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import HomeContainer, { BottomTabParamList } from '@navigation/HomeContainer';
import routes from '@navigation/routes';
import { colors } from '@themes';
import { RightDrawerModal } from '../../components/common/RightDrawerModal'; 
import LeftDrawerContent from '../../components/common/LeftDrawerContent'; 


import { RightDrawerPressTypes } from '@config/drawer';
import { requestNavigate } from '@services/NavigationService';

import { useAppDispatch } from '@hooks';
import { setLoginStatus } from '@reduxs';
import { Dashboard } from '@screens/main';

export type DrawerParamList = {
  [routes.MAIN]: NavigatorScreenParams<BottomTabParamList>;
  [routes.ACCOUNT]: undefined; 
  [routes.DASHBOARD]: undefined;
 
};

const Drawer = createDrawerNavigator<DrawerParamList>();

export const MainStack = () => {
  const [isRightDrawerVisible, setIsRightDrawerVisible] = useState(false);
  const dispatch = useAppDispatch();
  

  const toggleRightDrawer = () => {
    setIsRightDrawerVisible(!isRightDrawerVisible);
  };

  return (
    <>
      <Drawer.Navigator
        drawerContent={(props) => <LeftDrawerContent {...props} />}
        screenOptions={({ navigation }) => ({
          drawerStyle: {
            width: '70%',
          },
        })}
      >
        <Drawer.Screen
          name={routes.DASHBOARD}
          component={Dashboard}
        />
       
      </Drawer.Navigator>

      
      {/* <RightDrawerModal
        isVisible={isRightDrawerVisible}
        onClose={toggleRightDrawer}
        onMenuItemPress={handleRightMenuItemPress}
       
      /> */}
    </>
  );
};

