import routes from '@navigation/routes';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoginScreen } from '@screens/auth';
import { ListOfGoods } from '@screens/main';

type StackParamList = {
  [routes.LISTOFGOODS]: undefined;
};

const Stack = createNativeStackNavigator<StackParamList>();

export const ListOfGoodsStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name={routes.LISTOFGOODS} component={ListOfGoods} />
    </Stack.Navigator>
  );
};
