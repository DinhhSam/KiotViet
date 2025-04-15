import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native'; 
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons'; 
import { Block, Text } from '@components';
import { colors, spacing } from '@themes';
import { rightDrawerMenuItems,RightDrawerItemConfig,RightDrawerPressTypes } from '@config/drawer'; 
import { useNavigation } from '@react-navigation/native'; 
import { useAppDispatch } from '@hooks'; 
import routes from '@navigation/routes'; 
import { setLoginStatus } from '@reduxs';
import { DrawerParamList } from '../../navigation/Stack/MainStack';
import { DrawerNavigationProp } from '@react-navigation/drawer';

// Interface 
interface RightMenuItemProps {
  config: RightDrawerItemConfig;           
  onItemPress: (type: string) => void;  
}

// Component cho từng mục menu bên phải
const RightMenuItem = ({ config, onItemPress }: RightMenuItemProps) => (
  <TouchableOpacity
    key={config.key}
    onPress={() => onItemPress(config.pressType)} 
    className="flex-row items-center px-4 py-3"
  >
    <MaterialCommunityIcons 
      name={config.iconName}
      size={spacing.xx} 
      color={config.iconColor || colors.black} 
      className="mr-4" 
    />
    <Text type="regular14" className="text-gray-800 flex-1">
      {config.title}
    </Text>
  </TouchableOpacity>
);

// Props của RightDrawerContent
interface RightDrawerContentProps {
  onClose: () => void;                   
  //onMenuItemPress: (type: string) => void; 
  username?: string;                       
}

export const RightDrawerContent = ({
  onClose,
  //onMenuItemPress,
  username = 'Người dùng', 
}: RightDrawerContentProps) => {

  const navigation = useNavigation<DrawerNavigationProp<DrawerParamList>>()
  const dispatch = useAppDispatch();

  // Hàm để gọi cả xử lý và đóng drawer
  const handleMenuItemPress = (type: string) => {
    console.log(`RightDrawerContent: Handling press type: ${type}`); 

    switch (type) {
      case RightDrawerPressTypes.NAVIGATE_ACCOUNT:
        navigation.navigate(routes.MAIN, { screen: routes.ACCOUNT });
        break;
      case RightDrawerPressTypes.NAVIGATE_STORE_SETTINGS:
        console.log('Navigate to Store Settings (implementation needed)');
        // navigation.navigate('StoreSettings'); // Thay thế khi có màn hình
        break;
      case RightDrawerPressTypes.NAVIGATE_PRINT_TEMPLATES:
        console.log('Navigate to Print Templates (implementation needed)');
        // navigation.navigate('PrintTemplates'); // Thay thế khi có màn hình
        break;
      case RightDrawerPressTypes.NAVIGATE_USER_MANAGEMENT:
         console.log('Navigate to User Management (implementation needed)');
         // navigation.navigate('UserManagement'); // Thay thế khi có màn hình
         break;
      case RightDrawerPressTypes.NAVIGATE_BRANCH_MANAGEMENT:
          console.log('Navigate to Branch Management (implementation needed)');
          // navigation.navigate('BranchManagement'); // Thay thế khi có màn hình
          break;
      case RightDrawerPressTypes.NAVIGATE_ACTION_HISTORY:
          console.log('Navigate to Action History (implementation needed)');
          // navigation.navigate('ActionHistory'); // Thay thế khi có màn hình
          break;
      case RightDrawerPressTypes.ACTION_LOGOUT:
        console.log('Dispatching logout action from Drawer');
        dispatch(setLoginStatus(false)); // Dispatch action logout
        return; 
      default:
        console.warn(`Unhandled right drawer press type: ${type}`);
    }
    onClose();
  }

  return (
    
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'right']}>
      {/* Phần Header */}
      <Block className="flex-row items-center justify-between p-4 border-b border-gray-200">
       
        <Block className="flex-row items-center">
        <MaterialCommunityIcons 
             name="account-circle"
             size={spacing.xxiv} 
             color={colors.black} 
             className="mr-3"
          />
           <Text type="semiBold16" className="text-black">{username}</Text>
        </Block>
       
        <TouchableOpacity onPress={onClose}>
        <MaterialCommunityIcons 
             name="close" 
             size={spacing.xxiv} 
             color={colors.black} 
          />
        </TouchableOpacity>
      </Block>

      {/* Phần danh sách menu */}
      <View style={styles.menuContainer}>
        {rightDrawerMenuItems.map((itemConfig) => (
          <RightMenuItem
            key={itemConfig.key}
            config={itemConfig}
            onItemPress={handleMenuItemPress} 
          />
        ))}
      </View>
    </SafeAreaView>
  );
};
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff', 
  },
  menuContainer: { 
    flex: 1, 
    paddingTop: spacing.viii, 
  }
});