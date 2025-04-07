import notifee, {
  AndroidColor,
  AndroidImportance,
  AndroidVisibility,
  Event,
  EventType,
} from '@notifee/react-native';
import { FirebaseMessagingTypes } from '@react-native-firebase/messaging';
import { colors } from '@themes';
import { messaging } from '@utils';
import { useCallback, useEffect } from 'react';
import { Platform } from 'react-native';

messaging.setBackgroundMessageHandler(async (remoteMessage) => {
  // await onDisplayNotification(remoteMessage);
  console.log('setBackgroundMessageHandler', remoteMessage);
});

const onDisplayNotification = async (data: any) => {
  await notifee.requestPermission();

  // await notifee.incrementBadgeCount();

  const channelId = await notifee.createChannel({
    id: 'notification-channel-id',
    name: 'MagicHands',
    sound: 'default',
    importance: AndroidImportance.HIGH,
    visibility: AndroidVisibility.PUBLIC,
    badge: true,
    vibration: true,
    vibrationPattern: [300, 500],
    lights: true,
    lightColor: AndroidColor.RED,
  });

  // Display a notification
  await notifee.displayNotification({
    title: data?.notification?.title,
    body: data?.notification?.body,
    ios: {
      foregroundPresentationOptions: {
        badge: true,
        sound: true,
        list: true,
        banner: true,
      },
    },
    android: {
      channelId,
      importance: AndroidImportance.HIGH,
      visibility: AndroidVisibility.PUBLIC,
      vibrationPattern: [300, 500],
      smallIcon: 'ic_small_icon',
      largeIcon: require('../../assets/icon.png'),
      color: colors.primary,
      pressAction: {
        id: 'default',
      },
    },
  });
};

export const useFCM = () => {
  const handleMessagingOpenNotification = useCallback(
    (remoteMessage: FirebaseMessagingTypes.RemoteMessage) => {},
    []
  );

  const handleOpenNotification = useCallback(async ({ type }: Event) => {
    if (type === EventType.PRESS) {
    }
  }, []);

  // on message received
  useEffect(() => {
    const unsubscribe = messaging.onMessage(
      async (remoteMessage: FirebaseMessagingTypes.RemoteMessage) => {
        await onDisplayNotification(remoteMessage);
        if (Platform.OS === 'ios') {
          await notifee.cancelAllNotifications();
        }
      }
    );

    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // on notification opened & app is in the background
  useEffect(() => {
    messaging.onNotificationOpenedApp(handleMessagingOpenNotification);

    // When the application is opened from a quit state.
    messaging.getInitialNotification().then((remoteMessage) => {
      if (remoteMessage) {
      }
    });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Listen for events when the application is in the background
    notifee.onBackgroundEvent(handleOpenNotification);
  }, [handleOpenNotification]);

  // on notification opened & app is in the background
  useEffect(() => {
    const unsubscribe = notifee.onForegroundEvent(handleOpenNotification);

    return () => {
      unsubscribe();
    };
  }, [handleOpenNotification]);
};
