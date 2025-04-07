import { LinkingOptions } from '@react-navigation/native';
import * as Linking from 'expo-linking';

export const openDeeplink = (deeplink: string) => {
  Linking.canOpenURL(deeplink)
    .then((supported) => {
      if (supported) {
        // open the deep link
        Linking.openURL(deeplink);
      } else {
        console.log('Cannot handle deep link');
      }
    })
    .catch((e) => console.log('[Error open link] ', e));
};

const prefix = Linking.createURL('/');
const linking: LinkingOptions<ReactNavigation.RootParamList> = {
  prefixes: [prefix],
  config: {
    screens: {
      // [Routes.LOGIN]: {
      //   path: 'login/:token',
      //   parse: {
      //     token: (token: string) => token,
      //   },
      // },
      // [Routes.HOME]: {
      //   screens: {
      //     [Routes.DASHBOARD]: {
      //       path: 'home/:token',
      //       parse: {
      //         token: (token: string) => token,
      //       },
      //     },
      //     [Routes.MESSAGE]: {
      //       path: 'message/:isNoti',
      //       parse: {
      //         isNoti: (isNoti: boolean) => isNoti,
      //       },
      //     },
      //   },
      // },
    },
  },
};
export default linking;

// cmd run deeplink
// npx uri-scheme open magichands://order/01JN5PE3W8PS7RJQGCK99AK375 --ios
