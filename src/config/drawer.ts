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


export const rightDrawerPressTypes = {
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
    pressType: rightDrawerPressTypes.NAVIGATE_ACCOUNT,
  },
  {
    key: 'storeSettings',
    iconName: 'cog-outline',
    title: 'Thiết lập cửa hàng',
    pressType: rightDrawerPressTypes.NAVIGATE_STORE_SETTINGS,
  },
  {
    key: 'printTemplates',
    iconName: 'printer-outline',
    title: 'Quản lý mẫu in',
    pressType: rightDrawerPressTypes.NAVIGATE_PRINT_TEMPLATES,
  },
  {
    key: 'userManagement',
    iconName: 'account-multiple-outline',
    title: 'Quản lý người dùng',
    pressType: rightDrawerPressTypes.NAVIGATE_USER_MANAGEMENT,
  },
  {
    key: 'branchManagement',
    iconName: 'map-marker-outline',
    title: 'Quản lý chi nhánh',
    pressType: rightDrawerPressTypes.NAVIGATE_BRANCH_MANAGEMENT,
  },
  {
    key: 'actionHistory',
    iconName: 'history',
    title: 'Lịch sử thao tác',
    pressType: rightDrawerPressTypes.NAVIGATE_ACTION_HISTORY,
  },
  {
    key: 'logout',
    iconName: 'logout',
    title: 'Đăng xuất',
    pressType: rightDrawerPressTypes.ACTION_LOGOUT,
    iconColor: colors.black, 
  },
];