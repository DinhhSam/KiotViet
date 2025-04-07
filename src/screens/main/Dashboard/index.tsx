import { useAppDispatch } from '@hooks';
import { setLoginStatus } from '@reduxs';
import { requestOpenDrawer } from '@services/NavigationService';
import { Button, View } from 'react-native';

export const Dashboard = () => {
  const dispatch = useAppDispatch();

  return (
    <View className="p-safe">
      <Button
        onPress={() => {
          dispatch(setLoginStatus(false));
        }}
        title="Logout"
      />

      <Button onPress={requestOpenDrawer} title="Open drawer" />
    </View>
  );
};
