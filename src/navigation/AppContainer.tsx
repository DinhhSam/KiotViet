import { Loading } from '@components';
import { useFCM } from '@hooks';
import { requestUserPermission } from '@utils';
import * as Updates from 'expo-updates';
import React, { useEffect } from 'react';
import { View } from 'react-native';

import AppStack from './AppStack';

const AppContainer = () => {
  useFCM();

  useEffect(() => {
    requestUserPermission();
  }, []);

  useEffect(() => {
    if (__DEV__) {
      return;
    }

    const updateApp = async () => {
      try {
        const update = await Updates.checkForUpdateAsync();
        if (update.isAvailable) {
          await Updates.fetchUpdateAsync();
        }
      } catch (error) {
        console.log('Update App Error', error);
      }
    };

    updateApp();
  }, []);

  return (
    <View className="flex-1 bg-white">
      <AppStack />
      <Loading />
    </View>
  );
};

export default AppContainer;
