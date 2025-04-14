import React, { useState } from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { NavigatorScreenParams } from '@react-navigation/native';
import HomeContainer, { BottomTabParamList } from '@navigation/HomeContainer';
import routes from '@navigation/routes';
import { RightDrawerModal } from '../../components/common/RightDrawerModal';
import LeftDrawerContent from '../../components/common/LeftDrawerContent';
import Header from '../../components/common/Header'; // <-- Import Header bạn vừa sửa


export type DrawerParamList = {
  [routes.MAIN]: NavigatorScreenParams<BottomTabParamList>; // Chỉ còn route MAIN
  // Bỏ ACCOUNT và DASHBOARD
};

const Drawer = createDrawerNavigator<DrawerParamList>();

export const MainStack = () => {
  const [isRightDrawerVisible, setIsRightDrawerVisible] = useState(false);
  // const dispatch = useAppDispatch(); // Bỏ nếu không dùng

  const toggleRightDrawer = () => {
    setIsRightDrawerVisible(!isRightDrawerVisible);
  };

  return (
    <>
    <Drawer.Navigator
      drawerContent={(props) => <LeftDrawerContent {...props} />}
      screenOptions={{
        drawerStyle: {
          width: '70%',
         },
         headerShown: true,
      }}
    >
      <Drawer.Screen
        name={routes.MAIN}
        component={HomeContainer}
        options={({ navigation }) => ({
          header: (props) => (
            <Header
              onMenuPress={() => navigation.openDrawer()}
              onUserPress={toggleRightDrawer}
            />
          ),
          headerTitle: '',
        })}
      />
    </Drawer.Navigator>

    {/* ---> THÊM LẠI KHỐI NÀY VÀO ĐÂY <--- */}
    <RightDrawerModal
      isVisible={isRightDrawerVisible} // <-- Điều khiển hiển thị bằng state
      onClose={toggleRightDrawer}      // <-- Truyền hàm đóng
      // username="Tên User" // Truyền nếu cần
    />
    {/* ---> Kết thúc thêm RightDrawerModal <--- */}
  </>
  );
};

