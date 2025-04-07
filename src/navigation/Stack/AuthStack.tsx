import routes from '@navigation/routes';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoginScreen } from '@screens/auth';

type StackParamList = {
  [routes.LOGIN]: undefined;
  [routes.REGISTER]: undefined;
};

const Stack = createNativeStackNavigator<StackParamList>();

export const AuthStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name={routes.LOGIN} component={LoginScreen} />
    </Stack.Navigator>
  );
};
