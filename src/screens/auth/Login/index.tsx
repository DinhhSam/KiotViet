import {
  Block,
  Switch,
  Text,
  TextField,
  Button as CustomButton,
  Image,
  Skeleton,
} from '@components';
import { useAppDispatch } from '@hooks';
import { GoogleSigninButton, GoogleSignin } from '@react-native-google-signin/google-signin';
import { setLoginStatus } from '@reduxs';
import { metrics } from '@themes';
import { checkPermission, requestPermission } from '@utils';
import clsx from 'clsx';
import { useEffect, useState } from 'react';
import { Facebook } from 'react-content-loader/native';
import { Button, Platform, SafeAreaView, Image as RNImage, ScrollView } from 'react-native';
import { Permission, PERMISSIONS } from 'react-native-permissions';
const permissions: Permission[] =
  Platform.OS === 'ios'
    ? [PERMISSIONS.IOS.LOCATION_WHEN_IN_USE]
    : [PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION, PERMISSIONS.ANDROID.ACCESS_COARSE_LOCATION];

GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_WEB_CLIENT_ID,
});

export const LoginScreen = () => {
  const dispatch = useAppDispatch();

  const [value, setValue] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setTimeout(() => {
      setLoading(true);
    }, 3000);
  }, []);

  const handleRequestPermission = async () => {
    const isPermissionGranted = await checkPermission(permissions);
    if (!isPermissionGranted) {
      await requestPermission(permissions);
    }
  };

  const handleGoogleSignin = async () => {
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      console.log(userInfo);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <SafeAreaView className={clsx('flex-1 items-center', 'justify-center gap-4 bg-white')}>
      <ScrollView contentContainerClassName="items-center justify-center gap-4">
        <Text type="semiBold32">Hello World</Text>
        <Text type="semiBold24" className="bg-purple-400 p-6">
          Hello World
        </Text>

        <Button title="Signin" onPress={() => dispatch(setLoginStatus(true))} />
        <Button title="Click me" onPress={handleRequestPermission} />
        <GoogleSigninButton onPress={handleGoogleSignin} />
        <Switch textType="semiBold18" value={value} onValueChange={setValue} />
        <Block className="w-full px-4">
          <TextField
            label="Email"
            placeholder="Please enter email"
            error="Error"
            secureTextEntry
            containerClassName="bg-green-500"
          />
        </Block>

        <Block className="w-full px-4">
          <CustomButton
            onTap={() => {
              console.log('Button clicked');
            }}
            title="Click me"
            mode="outlined"
          />
        </Block>

        <Image
          className="h-44 w-14 rounded-lg"
          source={{
            uri: 'https://reactnativeev/img/tiny_logo.png',
          }}
        />

        <Skeleton
          width={metrics.WIDTH / 2}
          height={metrics.WIDTH / 2 - 40}
          contentLoaderProps={{
            speed: 2,
          }}
        />
      </ScrollView>
    </SafeAreaView>
  );
};
