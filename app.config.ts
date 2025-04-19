import { ExpoConfig, ConfigContext } from '@expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'om-application',
  slug: 'om-application',
  ios: {
    googleServicesFile: './configs/GoogleService-Info.plist',
    supportsTablet: false,
    bundleIdentifier: 'com.fpl.omapp',
    infoPlist: {
      NSLocationAlwaysAndWhenInUseUsageDescription:
        'Allow $(PRODUCT_NAME) to access your location to show you nearby places.',
      NSLocationWhenInUseUsageDescription:
        'Allow $(PRODUCT_NAME) to access your location to show you nearby places.',
      UIBackgroundModes: ['remote-notification'],
      LSMinimumSystemVersion: '14.0',
      LSSupportsOpeningDocumentsInPlace: true,
      UIFileSharingEnabled: true,
    },
    config: {
      googleMapsApiKey: process.env.EXPO_PUBLIC_GGMAP_API_KEY,
    },
    entitlements: {
      'aps-environment': 'production',
    },
  },
  android: {
    googleServicesFile: './configs/google-services.json',
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#ffffff',
    },
    permissions: [
      'android.permission.ACCESS_FINE_LOCATION',
      'android.permission.ACCESS_COARSE_LOCATION',
    ],
    package: 'com.fpl.omapp',
    config: {
      googleMaps: {
        apiKey: process.env.EXPO_PUBLIC_GGMAP_API_KEY,
      },
    },
  },
});
