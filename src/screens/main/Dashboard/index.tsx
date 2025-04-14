import { setLoginStatus } from '@reduxs';
import { requestOpenDrawer } from '@services/NavigationService';
import { Button, View } from 'react-native';
import Layout from '@components/common/Layout';
import { useAppDispatch } from '@hooks';

export const Dashboard = () => {
  const dispatch = useAppDispatch();

  return (
    <Layout title="Dashboard">
      <View>
        <Button
          onPress={() => {
            dispatch(setLoginStatus(false));
          }}
          title="Logout"
        />

        <Button onPress={requestOpenDrawer} title="Open drawer" />
      </View>
    </Layout>
  );
};