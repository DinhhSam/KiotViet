import { useAppSelector } from '@hooks';
import { AuthStack, MainStack } from '@navigation/Stack';
import { NavigationContainer } from '@react-navigation/native';
import { getIsLogin } from '@reduxs';
import { navigationRef } from '@services/NavigationService';
import linking from '@utils/deeplink';

const AppStack = () => {
  const isLogin = useAppSelector(getIsLogin);
  return (
    <NavigationContainer ref={navigationRef} linking={linking}>
      {isLogin ? <MainStack /> : <AuthStack />}
    </NavigationContainer>
  );
};
export default AppStack;
