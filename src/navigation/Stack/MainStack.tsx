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
  Order,
  ReturnGoods,
  EmployeeManagementScreen,
  Payment,
  CashBookScreen
} from '@screens/main';
import { PricebookScreen } from '@screens/main/PriceSettingsScreen';
import { RightDrawerModal } from '../../components/common/RightDrawerModal';
import LeftDrawerContent from '../../components/common/LeftDrawerContent';
import Header from '../../components/common/Header';
import ImportGoodsScreen from '@screens/main/ImportGoods';
import { NavigatorScreenParams } from '@react-navigation/native';
import HomeContainer, { BottomTabParamList } from '@navigation/HomeContainer';
import ImportGoodsStack from '@navigation/Stack/ImportGoodsStack';
import type { ImportGoodsStackParamList } from '@navigation/Stack/ImportGoodsStack';
import UserScreen from '@screens/main/User';
import EndOfDayReportScreen from '@screens/main/EndOfDayReportScreen';
import SalesAnalyticsScreen from '@screens/main/SalesAnalytics';
import OrderAnalysis from '@screens/main/OrderAnalysis';
import CommodityAnalysis from '@screens/main/CommodityAnalysis';
import CustomerAnalysis from '@screens/main/CustomerAnalysis';
import FinancialAnalysis from '@screens/main/FinancialAnalysis';
import { BranchManagementScreen } from '@screens/main/BranchManagement';







export type DrawerParamList = {
  [routes.DASHBOARD]: undefined;
  [routes.LIST_OF_GOODS]: undefined;
  [routes.ACCOUNT]: undefined;
  [routes.IMPORTGOODS]: NavigatorScreenParams<ImportGoodsStackParamList>;
  [routes.CHECK_INVENTORY]: undefined;
  [routes.CREATE_PRODUCT_INVENTORY]: undefined;
  [routes.EXPORT_CANCEL]: undefined;
  [routes.IMPORT_FILE_SCREEN_EXPORT_CANCEL]: undefined;
  [routes.PRICE_SETTINGS_SCREEN]: undefined;
  [routes.RETURN_IMPORTED_GOODS]: undefined;
  [routes.IMPORT_FILE_RETURN_IMPORTED_GOODS]: undefined;
  [routes.ORDER]: undefined;
  [routes.RETURNGOODS]: undefined;
  [routes.EMPLOYEE_MANAGEMENT]: undefined;
  [routes.USER_SCREEN]: undefined;
  [routes.END_OF_DAY_REPORT]: undefined;
  [routes.SALES_ANALYTICS]: undefined;
  [routes.ORDER_ANALYSIS]: undefined;
  [routes.COMMODITY_ANALYSIS]: undefined;
  [routes.CUSTOMER_ANALYSIS]: undefined;
  [routes.FINANCIAL_ANALYSIS]: undefined;
  [routes.PAYMENT]: undefined;
  [routes.CASH_BOOK]: undefined
  [routes.BRANCH_MANAGEMENT]: undefined;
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
          name={routes.LIST_OF_GOODS}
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
          name={routes.CHECK_INVENTORY}
          component={CheckInventory}
          options={({ navigation }) => ({
            header: () => (
              <Header onMenuPress={() => navigation.openDrawer()} onUserPress={toggleRightDrawer} />
            ),
            headerTitle: '',
          })}
        />

        <Drawer.Screen
          name={routes.CREATE_PRODUCT_INVENTORY}
          component={CreatePRScreen}
          options={({ navigation }) => ({
            header: () => (
              <Header onMenuPress={() => navigation.openDrawer()} onUserPress={toggleRightDrawer} />
            ),
            headerTitle: '',
          })}
        />

        <Drawer.Screen
          name={routes.EXPORT_CANCEL}
          component={ExportCancel}
          options={({ navigation }) => ({
            header: () => (
              <Header onMenuPress={() => navigation.openDrawer()} onUserPress={toggleRightDrawer} />
            ),
            headerTitle: '',
          })}
        />

        <Drawer.Screen
          name={routes.IMPORT_FILE_SCREEN_EXPORT_CANCEL}
          component={ImportFileScreenExpoertCancel}
          options={({ navigation }) => ({
            header: () => (
              <Header onMenuPress={() => navigation.openDrawer()} onUserPress={toggleRightDrawer} />
            ),
            headerTitle: '',
          })}
        />

        <Drawer.Screen
          name={routes.RETURN_IMPORTED_GOODS}
          component={ReturnImportedGoods}
          options={({ navigation }) => ({
            header: () => (
              <Header onMenuPress={() => navigation.openDrawer()} onUserPress={toggleRightDrawer} />
            ),
            headerTitle: '',
          })}
        />

        <Drawer.Screen
          name={routes.IMPORT_FILE_RETURN_IMPORTED_GOODS}
          component={ImpFileReturnImportedGoods}
          listeners={({ navigation }) => ({
            focus: () => {
              navigation.navigate(routes.IMPORTGOODS, {
                screen: 'ImportGoodsIndex',
              });
            },
          })}
          options={({ navigation }) => ({
            header: () => (
              <Header onMenuPress={() => navigation.openDrawer()} onUserPress={toggleRightDrawer} />
            ),
            headerTitle: '',
          })}
        />

        <Drawer.Screen
          name={routes.IMPORTGOODS}
          component={ImportGoodsScreen}
          listeners={({ navigation }) => ({
            focus: () => {
              navigation.navigate(routes.IMPORTGOODS, {
                screen: 'ImportGoodsIndex',
              });
            },
          })}
          options={({ navigation }) => ({
            header: () => (
              <Header onMenuPress={() => navigation.openDrawer()} onUserPress={toggleRightDrawer} />
            ),
            headerTitle: '',
          })}
        />
        <Drawer.Screen name={routes.PRICE_SETTINGS_SCREEN} component={PricebookScreen} />

        <Drawer.Screen
          name={routes.ORDER}
          component={Order}
          options={({ navigation }) => ({
            header: () => (
              <Header onMenuPress={() => navigation.openDrawer()} onUserPress={toggleRightDrawer} />
            ),
            headerTitle: '',
          })}
        />

        <Drawer.Screen
          name={routes.RETURNGOODS}
          component={ReturnGoods}
          options={({ navigation }) => ({
            header: () => (
              <Header onMenuPress={() => navigation.openDrawer()} onUserPress={toggleRightDrawer} />
            ),
            headerTitle: '',
          })}
        />

        <Drawer.Screen
          name={routes.EMPLOYEE_MANAGEMENT}
          component={EmployeeManagementScreen}
        />

        <Drawer.Screen
            name={routes.USER_SCREEN}
            component={UserScreen}
        />
        <Drawer.Screen
          name={routes.END_OF_DAY_REPORT}
          component={EndOfDayReportScreen}
        />
         <Drawer.Screen
          name={routes.SALES_ANALYTICS}
          component={SalesAnalyticsScreen}
        />
         <Drawer.Screen
          name={routes.ORDER_ANALYSIS}
          component={OrderAnalysis}
        />
         <Drawer.Screen
          name={routes.COMMODITY_ANALYSIS}
          component={CommodityAnalysis}
        />
        <Drawer.Screen
          name={routes.CUSTOMER_ANALYSIS}
          component={CustomerAnalysis}
        />
        <Drawer.Screen
          name={routes.FINANCIAL_ANALYSIS}
          component={FinancialAnalysis}
        />
        <Drawer.Screen name={routes.PAYMENT} component={Payment} />
        {/* <Drawer.Screen name={routes.USER_SCREEN} component={UserScreen} /> */}

        <Drawer.Screen name={routes.CASH_BOOK} component={CashBookScreen} />
        <Drawer.Screen
           name={routes.BRANCH_MANAGEMENT}
           component={BranchManagementScreen}
        />
      </Drawer.Navigator>

      <RightDrawerModal isVisible={isRightDrawerVisible} onClose={toggleRightDrawer} />
    </>
  );
};