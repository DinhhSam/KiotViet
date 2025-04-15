import routes from '@navigation/routes';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Account, Dashboard, Notification, Setting } from '@screens/main';
import { Suspense } from 'react';
import { Text, View } from 'react-native';

export type BottomTabParamList = {
  [routes.DASHBOARD]: undefined;
  [routes.SETTINGS]: undefined;
  [routes.NOTIFICATIONS]: undefined;
  [routes.ACCOUNT]: undefined;
};

const Loading = () => {
  return (
    <View className="flex-1 items-center justify-center">
      <Text>Loading...</Text>
    </View>
  );
};

const Tab = createBottomTabNavigator<BottomTabParamList>();

const HomeContainer = () => {
  return (
    <Suspense fallback={<Loading />}>
      <Tab.Navigator screenOptions={{ headerShown: false }}>
        <Tab.Screen name={routes.DASHBOARD} component={Dashboard} />
        <Tab.Screen name={routes.SETTINGS} component={Setting} />
        <Tab.Screen name={routes.NOTIFICATIONS} component={Notification} />
        <Tab.Screen name={routes.ACCOUNT} component={Account} />
      </Tab.Navigator>
    </Suspense>
  );
};

export default HomeContainer;
