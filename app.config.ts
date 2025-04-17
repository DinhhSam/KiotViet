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
      UIBackgroundModes: ['remote-notification', 'fetch'],
      CADisableMinimumFrameDurationOnPhone: true,
      CFBundleDevelopmentRegion: '$(DEVELOPMENT_LANGUAGE)',
      CFBundleDisplayName: 'om-application',
      CFBundleExecutable: '$(EXECUTABLE_NAME)',
      CFBundleIdentifier: '$(PRODUCT_BUNDLE_IDENTIFIER)',
      CFBundleInfoDictionaryVersion: '6.0',
      CFBundleName: '$(PRODUCT_NAME)',
      CFBundlePackageType: '$(PRODUCT_BUNDLE_PACKAGE_TYPE)',
      CFBundleShortVersionString: '1.0.0',
      CFBundleSignature: '????',
      CFBundleURLTypes: [
        {
          CFBundleURLSchemes: ['om', 'com.fpl.omapp'],
        },
        {
          CFBundleURLSchemes: [
            'com.googleusercontent.apps.495091329743-7uv2hrh9oir1saeegc7eodti7l9f752a',
          ],
        },
      ],
      CFBundleVersion: '1',
      GMSApiKey: process.env.EXPO_PUBLIC_GGMAP_API_KEY || 'YOUR_GOOGLE_MAPS_API_KEY',
      LSMinimumSystemVersion: '14.0',
      LSRequiresIPhoneOS: true,
      LSSupportsOpeningDocumentsInPlace: true,
      NSAppTransportSecurity: {
        NSAllowsArbitraryLoads: false,
        NSAllowsLocalNetworking: true,
      },
      NSCameraUsageDescription: 'Allow $(PRODUCT_NAME) to access your camera',
      NSMicrophoneUsageDescription: 'Allow $(PRODUCT_NAME) to access your microphone',
      NSPhotoLibraryUsageDescription:
        'Allow $(PRODUCT_NAME) accesses your photos to let you share them with your friends.',
      UIAppFonts: [
        'Inter-Regular.ttf',
        'Inter-Bold.ttf',
        'Inter-SemiBold.ttf',
        'Inter-Medium.ttf',
        'Seven-Segment.ttf',
        'digital7.ttf',
      ],
      UIFileSharingEnabled: true,
      UILaunchStoryboardName: 'SplashScreen',
      UIRequiredDeviceCapabilities: ['arm64'],
      UIRequiresFullScreen: false,
      UIStatusBarStyle: 'UIStatusBarStyleDefault',
      UISupportedInterfaceOrientations: [
        'UIInterfaceOrientationPortrait',
        'UIInterfaceOrientationPortraitUpsideDown',
      ],
      'UISupportedInterfaceOrientations~ipad': [
        'UIInterfaceOrientationPortrait',
        'UIInterfaceOrientationPortraitUpsideDown',
        'UIInterfaceOrientationLandscapeLeft',
        'UIInterfaceOrientationLandscapeRight',
      ],
      UIUserInterfaceStyle: 'Light',
      UIViewControllerBasedStatusBarAppearance: false,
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
