import { Block, Image, Text } from '@components';
import HomeContainer from '@navigation/HomeContainer';
import routes from '@navigation/routes';
import { createDrawerNavigator } from '@react-navigation/drawer';

type DrawerParamList = {
  [routes.MAIN]: undefined;
};

const Drawer = createDrawerNavigator<DrawerParamList>();

export const MainStack = () => {
  return (
    <Drawer.Navigator screenOptions={{ headerShown: false, header: () => <DrawerContent /> }}>
      <Drawer.Screen name={routes.MAIN} component={HomeContainer} />
    </Drawer.Navigator>
  );
};

const DrawerContent = () => {
  return (
    <Block className="p-safe items-center">
      <Image source={{ uri: '' }} className="mt-4 size-28 rounded-full" />
      <Text type="medium14" className="mt-3">
        Vinh Nguyen
      </Text>
    </Block>
  );
};
