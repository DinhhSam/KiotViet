import { getMessaging } from '@react-native-firebase/messaging';
import { PermissionsAndroid, Platform } from 'react-native';

export const messaging = getMessaging();

export const requestUserPermission = async () => {
  try {
    if (Platform.OS === 'ios') {
      await messaging.requestPermission();
    } else {
      PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
    }
  } catch (error) {
    console.log('requestUserPermission', error);
  }
};

export const getDeviceToken = async () => {
  try {
    const token = await messaging.getToken();
    return token;
  } catch (error) {
    console.log('getDeviceToken', error);
  }
  return null;
};
