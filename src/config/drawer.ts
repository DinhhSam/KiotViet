import React from 'react'; 
import { colors } from '@themes';
import { MaterialCommunityIcons } from '@expo/vector-icons';


type MaterialCommunityIconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

export interface RightDrawerItemConfig {
  key: string;
  iconName: MaterialCommunityIconName; 
  title: string;
  pressType: string;
  iconColor?: string;
}


export const RightDrawerPressTypes = {
  NAVIGATE_ACCOUNT: 'NAVIGATE_ACCOUNT',
  NAVIGATE_STORE_SETTINGS: 'NAVIGATE_STORE_SETTINGS',
  NAVIGATE_PRINT_TEMPLATES: 'NAVIGATE_PRINT_TEMPLATES',
  NAVIGATE_USER_MANAGEMENT: 'NAVIGATE_USER_MANAGEMENT',
  NAVIGATE_BRANCH_MANAGEMENT: 'NAVIGATE_BRANCH_MANAGEMENT',
  NAVIGATE_ACTION_HISTORY: 'NAVIGATE_ACTION_HISTORY',
  ACTION_LOGOUT: 'ACTION_LOGOUT',
} as const;

// Danh sách các mục menu cho right drawer
export const rightDrawerMenuItems: RightDrawerItemConfig[] = [
  {
    key: 'account',
    iconName: 'account-circle-outline',
    title: 'Tài khoản',
    pressType: RightDrawerPressTypes.NAVIGATE_ACCOUNT,
  },
  {
    key: 'branchManagement',
    iconName: 'map-marker-outline',
    title: 'Quản lý chi nhánh',
    pressType: RightDrawerPressTypes.NAVIGATE_BRANCH_MANAGEMENT,
  },
  {
    key: 'logout',
    iconName: 'logout',
    title: 'Đăng xuất',
    pressType: RightDrawerPressTypes.ACTION_LOGOUT,
    iconColor: colors.black, 
  },
];