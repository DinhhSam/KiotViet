import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native'; 
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons'; 
import { Block, Text } from '@components';
import { colors, spacing } from '@themes';
import { rightDrawerMenuItems, RightDrawerItemConfig } from '@config/drawer'; 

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


interface RightDrawerContentProps {
  onClose: () => void;                   
  onMenuItemPress: (type: string) => void; 
  username?: string;                       
}

export const RightDrawerContent = ({
  onClose,
  onMenuItemPress,
  username = 'Người dùng', 
}: RightDrawerContentProps) => {

  // Hàm để gọi cả xử lý và đóng drawer
  const handleItemPressInternal = (pressType: string) => {
    onMenuItemPress(pressType); 
    
  };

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
            onItemPress={handleItemPressInternal} 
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