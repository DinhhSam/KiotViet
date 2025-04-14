import React, { useState } from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import HomeContainer from '@navigation/HomeContainer';
import routes from '@navigation/routes';
import { colors } from '@themes';
import { RightDrawerModal } from '../../components/common/RightDrawerModal'; 
import LeftDrawerContent from '../../components/common/LeftDrawerContent'; 


import { rightDrawerPressTypes } from '@config/drawer';
import { requestNavigate } from '@services/NavigationService';
import { useAppDispatch } from '@hooks';
import { setLoginStatus } from '@reduxs';

type DrawerParamList = {
  [routes.MAIN]: undefined;
  [routes.ACCOUNT]: undefined; 
 
};

const Drawer = createDrawerNavigator<DrawerParamList>();

export const MainStack = () => {
  const [isRightDrawerVisible, setIsRightDrawerVisible] = useState(false);
  const dispatch = useAppDispatch();
  

  const toggleRightDrawer = () => {
    setIsRightDrawerVisible(!isRightDrawerVisible);
  };

 // xử lý xự kiện bên phải
  const handleRightMenuItemPress = (type: string) => {
    console.log(`MainStack: Handling right drawer press type: ${type}`);

   
    toggleRightDrawer(); 

    switch (type) {
      case rightDrawerPressTypes.NAVIGATE_ACCOUNT:
        requestNavigate(routes.ACCOUNT);
        break;
      case rightDrawerPressTypes.NAVIGATE_STORE_SETTINGS:
       
        console.log('Navigate to Store Settings');
        break;
      case rightDrawerPressTypes.NAVIGATE_PRINT_TEMPLATES:
        
        console.log('Navigate to Print Templates');
        break;
      case rightDrawerPressTypes.NAVIGATE_USER_MANAGEMENT:
        
        console.log('Navigate to User Management');
        break;
      case rightDrawerPressTypes.NAVIGATE_BRANCH_MANAGEMENT:
        
        console.log('Navigate to Branch Management');
        break;
      case rightDrawerPressTypes.NAVIGATE_ACTION_HISTORY:
        
        console.log('Navigate to Action History');
        break;
      case rightDrawerPressTypes.ACTION_LOGOUT:
        console.log('Dispatching logout action');
        dispatch(setLoginStatus(false));
        break;
      default:
        console.warn(`Unhandled right drawer press type: ${type}`);
    }
  };

  return (
    <>
      <Drawer.Navigator
        drawerContent={(props) => <LeftDrawerContent {...props} />}
        screenOptions={({ navigation }) => ({
          headerShown: true,
          drawerStyle: {
            width: '70%',
          },
          headerLeft: () => (
            <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.headerButton}>
               <MaterialCommunityIcons name="menu" size={24} color={colors.black || '#000'} />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity onPress={toggleRightDrawer} style={styles.headerButton}>
                <MaterialCommunityIcons name="account-circle-outline" size={24} color={colors.black || '#000'} />
            </TouchableOpacity>
          ),
          headerTitleAlign: 'center',
        })}
      >
        <Drawer.Screen
          name={routes.MAIN}
          component={HomeContainer}
          options={{
            title: 'KiotViet', 
          }}
        />
       
      </Drawer.Navigator>

      
      <RightDrawerModal
        isVisible={isRightDrawerVisible}
        onClose={toggleRightDrawer}
        onMenuItemPress={handleRightMenuItemPress}
       
      />
    </>
  );
};

const styles = StyleSheet.create({
  headerButton: {
    paddingHorizontal: 15,
    paddingVertical: 10,
  }
});