import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DrawerContentScrollView, DrawerContentComponentProps } from '@react-navigation/drawer';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import clsx from 'clsx';
import { requestCloseDrawer, requestNavigate } from '@services/NavigationService';

import { colors, spacing } from '@themes';
import routes from '../../navigation/routes';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { EyeIconSolid } from './Icons/EyeIconSolid';

interface MenuItemProps {
  icon: React.ReactNode;
  title: string;
  onPress: () => void;
  isTitle?: boolean;
  key?: string;
}

const DrawerItem = ({ icon, title, onPress, isTitle = false }: MenuItemProps) => {
  const WrapperComponent = isTitle ? Block : TouchableOpacity;

  return (
    <WrapperComponent
      onPress={onPress}
      className={clsx('flex-row items-center px-4', isTitle ? 'py-3' : 'py-2.5')}>
      <Block className={clsx('mr-3 w-6 items-center justify-center', !isTitle && 'ml-[15px]')}>
        {icon}
      </Block>
      <Text
        type={isTitle ? 'semiBold14' : 'regular14'}
        className={clsx('ml-3 flex-1', isTitle ? 'text-gray-800' : 'text-gray-700')}>
        {title}
      </Text>
    </WrapperComponent>
  );
};

const Separator = () => <Block className="mx-4 my-2 h-px bg-gray-200" />;

const LeftDrawerContent = (props: DrawerContentComponentProps) => {
  const navigateTo = (route?: keyof DrawerParamList) => {
    if (route) {
      requestCloseDrawer();
      requestNavigate(route);
    } else {
      console.log('Item without route clicked or section header');
    }
  };

  const menuSections = [
    {
      title: {
        key: 'section-tongquan',
        icon: <EyeIconSolid width={spacing.xxiv} height={spacing.xxiv} color={colors.black} />,
        title: 'Tổng quan',
        onPress: () => navigateTo(routes.DASHBOARD),
      },
    },
    {
      title: {
        key: 'section-hanghoa',
        icon: (
          <MaterialCommunityIcons
            name="package-variant-closed"
            size={spacing.xxiv}
            color={colors.black}
          />
        ),
        title: 'Hàng hóa',
        onPress: () => {},
      },
      items: [
        {
          key: 'item-hanghoa-danhmuc',
          icon: (
            <MaterialCommunityIcons
              name="format-list-bulleted"
              size={spacing.xvi}
              color={colors.black}
            />
          ),
          title: 'Danh mục',
          onPress: () => navigateTo(routes.LIST_OF_GOODS),
        },
        {
          key: 'item-hanghoa-thietlapgia',
          icon: (
            <MaterialCommunityIcons
              name="credit-card-settings-outline"
              size={spacing.xvi}
              color={colors.black}
            />
          ),
          title: 'Thiết lập giá',
          onPress: () => navigateTo(routes.PRICE_SETTINGS_SCREEN),
        },
        {
          key: 'item-hanghoa-kiemkho',
          icon: (
            <MaterialCommunityIcons
              name="clipboard-check-outline"
              size={spacing.xvi}
              color={colors.black}
            />
          ),
          title: 'Kiểm kho',
          onPress: () => navigateTo(routes.CHECK_INVENTORY),
        },
      ],
    },
    {
      //  3: Giao dịch
      title: {
        key: 'section-giaodich',
        icon: (
          <MaterialCommunityIcons name="swap-horizontal" size={spacing.xxiv} color={colors.black} />
        ),
        title: 'Giao dịch',
        onPress: () => {},
      },
      items: [
        {
          key: 'item-giaodich-hoadon',
          icon: <MaterialCommunityIcons name="receipt" size={spacing.xvi} color={colors.black} />,
          title: 'Hóa đơn',
          onPress: () => navigateTo(routes.ORDER),
        },
        {
          key: 'item-giaodich-trahang',
          icon: (
            <MaterialCommunityIcons
              name="keyboard-return"
              size={spacing.xvi}
              color={colors.black}
            />
          ),
          title: 'Trả hàng',
          onPress: () => navigateTo(routes.RETURNGOODS),
        },
        {
          key: 'item-giaodich-nhaphang',
          icon: (
            <MaterialCommunityIcons
              name="truck-plus-outline"
              size={spacing.xvi}
              color={colors.black}
            />
          ),
          title: 'Nhập hàng',
          onPress: () => navigateTo(routes.IMPORTGOODS),
        },
        {
          key: 'item-giaodich-trahangnhap',
          icon: (
            <MaterialCommunityIcons name="backup-restore" size={spacing.xvi} color={colors.black} />
          ),
          title: 'Trả hàng nhập',
          onPress: () => navigateTo(routes.RETURN_IMPORTED_GOODS),
        },
        {
          key: 'item-giaodich-chuyenhang',
          icon: (
            <MaterialCommunityIcons
              name="truck-fast-outline"
              size={spacing.xvi}
              color={colors.black}
            />
          ),
          title: 'Chuyển hàng',
          onPress: () => console.log('Chuyển hàng'),
        },
        {
          key: 'item-giaodich-xuathuy',
          icon: (
            <MaterialCommunityIcons
              name="file-cancel-outline"
              size={spacing.xvi}
              color={colors.black}
            />
          ),
          title: 'Xuất hủy',
          onPress: () => navigateTo(routes.EXPORT_CANCEL),
        },
      ],
    },
    {
      //  4: Đối tác
      title: {
        key: 'section-doitac',
        icon: (
          <MaterialCommunityIcons
            name="account-group-outline"
            size={spacing.xxiv}
            color={colors.black}
          />
        ),
        title: 'Đối tác',
        onPress: () => {
          // Không điều hướng ở tiêu đề
          console.log('Mục Đối tác được chọn');
        },
      },
      items: [
        {
          key: 'item-user',
          icon: (
            <MaterialCommunityIcons
              name="account-outline"
              size={spacing.xvi}
              color={colors.black}
            />
          ),
          title: 'Khách hàng',
          onPress: () => navigateTo(routes.USER_SCREEN),
        },
        {
          key: 'item-doitac-nhacungcap',
          icon: <MaterialCommunityIcons name="domain" size={spacing.xvi} color={colors.black} />,
          title: 'Nhà cung cấp',
          onPress: () => console.log(' Nhà cung cấp'),
        },
      ],
    },
    {
      //  5: Nhân viên
      title: {
        key: 'section-nhanvien',
        icon: (
          <MaterialCommunityIcons
            name="account-tie-outline"
            size={spacing.xxiv}
            color={colors.black}
          />
        ),
        title: 'Nhân viên',
        onPress: () => {},
      },
      items: [
        {
          key: 'item-nhanvien-nhanvien',
          icon: (
            <MaterialCommunityIcons
              name="account-multiple-outline"
              size={spacing.xvi}
              color={colors.black}
            />
          ),
          title: 'Nhân viên',
          onPress: () => navigateTo(routes.EMPLOYEE_MANAGEMENT),
        },
        {
          key: 'item-nhanvien-lichlamviec',
          icon: (
            <MaterialCommunityIcons
              name="calendar-clock-outline"
              size={spacing.xvi}
              color={colors.black}
            />
          ),
          title: 'Lịch làm việc',
          onPress: () => console.log('Lịch làm việc'),
        },
        {
          key: 'item-nhanvien-chamcong',
          icon: (
            <MaterialCommunityIcons
              name="calendar-check-outline"
              size={spacing.xvi}
              color={colors.black}
            />
          ),
          title: 'Chấm công',
          onPress: () => console.log('Chấm công'),
        },
        {
          key: 'item-nhanvien-bangluong',
          icon: (
            <MaterialCommunityIcons
              name="calculator-variant-outline"
              size={spacing.xvi}
              color={colors.black}
            />
          ),
          title: 'Bảng tính lương',
          onPress: () => console.log('Bảng lương'),
        },
        {
          key: 'item-nhanvien-hoahong',
          icon: (
            <MaterialCommunityIcons
              name="percent-outline"
              size={spacing.xvi}
              color={colors.black}
            />
          ),
          title: 'Thiết lập hoa hồng',
          onPress: () => console.log('Hoa hồng'),
        },
        {
          key: 'item-nhanvien-thietlapnv',
          icon: (
            <MaterialCommunityIcons
              name="account-cog-outline"
              size={spacing.xvi}
              color={colors.black}
            />
          ),
          title: 'Thiết lập nhân viên',
          onPress: () => console.log('Thiết lập NV'),
        },
      ],
    },
    {
      title: {
        key: 'section-soquy',
        icon: (
          <MaterialCommunityIcons
            name="book-open-outline"
            size={spacing.xxiv}
            color={colors.black}
          />
        ),
        title: 'Sổ quỹ',
        //onPress: () => navigateTo(routes.CASH_BOOK),
      },
      items: [
        {
          key: 'item-soquy',
          icon: (
            <MaterialCommunityIcons
              name="notebook-outline"
              size={spacing.xvi}
              color={colors.black}
            />
          ),
          title: 'Quản lý sổ quỹ',
          onPress: () => navigateTo(routes.CASH_BOOK),
        },
      ],
    },
    {
      //  7: Báo cáo
      title: {
        key: 'section-baocao',
        icon: <MaterialCommunityIcons name="chart-bar" size={spacing.xxiv} color={colors.black} />,
        title: 'Báo cáo',
        onPress: () => {},
      },
      items: [
        {
          key: 'item-baocao-cuoingay',
          icon: (
            <MaterialCommunityIcons name="calendar-end" size={spacing.xvi} color={colors.black} />
          ),
          title: 'Cuối ngày',
          onPress: () => navigateTo(routes.END_OF_DAY_REPORT),
        },
        {
          key: 'item-baocao-banhang',
          icon: (
            <MaterialCommunityIcons name="point-of-sale" size={spacing.xvi} color={colors.black} />
          ),
          title: 'Bán hàng',
          onPress: () => navigateTo(routes.SALES_ANALYTICS),
        },
        {
          key: 'item-baocao-dathang',
          icon: (
            <MaterialCommunityIcons
              name="cart-arrow-down"
              size={spacing.xvi}
              color={colors.black}
            />
          ),
          title: 'Đặt hàng',
          onPress: () => navigateTo(routes.ORDER_ANALYSIS),
        },
        {
          key: 'item-baocao-hanghoa',
          icon: (
            <MaterialCommunityIcons
              name="package-variant"
              size={spacing.xvi}
              color={colors.black}
            />
          ),
          title: 'Hàng hóa',
          onPress: () => navigateTo(routes.COMMODITY_ANALYSIS),
        },
        {
          key: 'item-baocao-khachhang',
          icon: (
            <MaterialCommunityIcons name="account-group" size={spacing.xvi} color={colors.black} />
          ),
          title: 'Khách hàng',
          onPress: () => navigateTo(routes.CUSTOMER_ANALYSIS),
        },
        {
          key: 'item-baocao-nhacungcap',
          icon: <MaterialCommunityIcons name="domain" size={spacing.xvi} color={colors.black} />,
          title: 'Nhà cung cấp',
          onPress: () => console.log('BC NCC'),
        },
        {
          key: 'item-baocao-nhanvien',
          icon: (
            <MaterialCommunityIcons
              name="account-multiple"
              size={spacing.xvi}
              color={colors.black}
            />
          ),
          title: 'Nhân viên',
          onPress: () => console.log('BC Nhân viên'),
        },
        {
          key: 'item-baocao-kenhban',
          icon: (
            <MaterialCommunityIcons
              name="storefront-outline"
              size={spacing.xvi}
              color={colors.black}
            />
          ),
          title: 'Kênh bán hàng',
          onPress: () => console.log('BC Kênh bán'),
        },
        {
          key: 'item-baocao-taichinh',
          icon: <MaterialCommunityIcons name="finance" size={spacing.xvi} color={colors.black} />,
          title: 'Tài chính',
          onPress: () =>navigateTo(routes.FINANCIAL_ANALYSIS),
        },
      ],
    },
    {
      //  8: Bán Online
      title: {
        key: 'section-banonline',
        icon: (
          <MaterialCommunityIcons name="store-outline" size={spacing.xxiv} color={colors.black} />
        ),
        title: 'Bán Online',
        onPress: () => {},
      },
      items: [
        {
          key: 'item-banonline-banonline',
          icon: (
            <MaterialCommunityIcons name="cart-outline" size={spacing.xvi} color={colors.black} />
          ),
          title: 'Bán Online',
          onPress: () => console.log('Bán Online con'),
        },
        {
          key: 'item-banonline-website',
          icon: <MaterialCommunityIcons name="laptop" size={spacing.xvi} color={colors.black} />,
          title: 'Website bán hàng',
          onPress: () => console.log('Website bán hàng'),
        },
      ],
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left']}>
      <DrawerContentScrollView
        {...props}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}>
        {menuSections.map((section, index) => (
          <Block key={section.title?.key || `section-${index}`}>
            {section.title && (
              <DrawerItem
                key={section.title.key}
                icon={section.title.icon}
                title={section.title.title}
                onPress={section.title.onPress}
                isTitle={true}
              />
            )}
            {section.items?.map((item, itemIndex) => (
              <DrawerItem
                key={item.key || `item-${index}-${itemIndex}`}
                icon={item.icon}
                title={item.title}
                onPress={item.onPress}
              />
            ))}
            {index < menuSections.length - 1 && <Separator />}
          </Block>
        ))}
      </DrawerContentScrollView>
    </SafeAreaView>
  );
};

type DrawerParamList = {
  [routes.DASHBOARD]: undefined;
  [routes.LIST_OF_GOODS]: undefined;
  [routes.PRICE_SETTINGS_SCREEN]: undefined;
  [routes.CHECK_INVENTORY]: undefined;
  [routes.IMPORTGOODS]: undefined;
  [routes.RETURN_IMPORTED_GOODS]: undefined;
  [routes.EXPORT_CANCEL]: undefined;
  [routes.ACCOUNT]: undefined;
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 0,
    paddingBottom: 10,
  },
});

export default LeftDrawerContent;
