# 😎 Introducing The Project

This is a front-end project for the KiotViet Application. The project is built with the following technologies:

- [React Native](https://reactnative.dev/)
- [Expo](https://docs.expo.dev/)
- [Redux Toolkit](https://redux-toolkit.js.org/)
- [Firebase](https://firebase.google.com/)
- [Firebase React Native Docs](https://rnfirebase.io/)
- [TypeScript](https://www.typescriptlang.org/)
- [Nativewind](https://www.nativewind.dev/)
- [React Native Maps](https://github.com/react-native-maps/react-native-maps)
- [Formik Validation](https://formik.org/)

# ⭐ Commit Message Convention

**Why we need commit conversion?** ===> [Read here](https://www.mokkapps.de/blog/how-to-automatically-generate-a-helpful-changelog-from-your-git-commit-messages)

We follow the conventional commits specification for our commit messages:

- fix: Bug fixes, e.g. fix response off api upload.
- feat: New features, e.g. add user service.
- refactor: Code refactor, e.g. new interface for Aggregator.
- docs: Changes into documentation, e.g. add usage example for api.
- test: Adding or updating tests, e.g. unit, snapshot testing.
- chore: Tooling changes, e.g. change logging config.
- BREAKING CHANGE: For changes that break existing usage, e.g. change API of third-party module.

## Attention!!
Contact your administrator to get configs folder

## Step 1: Prebuild project

Prebuild project will link native dependencies for Android and IOS (only prebuild after clone this project in the first time).
For libraries without native depencies, you don't need to run this script.

```bash
npx expo prebuild
```

## Step 2: Start the Metro Server

First, you will need to start **Metro**, the JavaScript _bundler_ that ships _with_ React Native.

To start Metro, run the following command from the _root_ of your React Native project:

```bash
yarn start
```

## Step 3: Start your Application

Let Metro Bundler run in its _own_ terminal. Open a _new_ terminal from the _root_ of your React Native project. Run the following command to start your _Android_ or _iOS_ app:

### For Android

```bash
yarn android
```

### For iOS

```bash
yarn ios
```

If everything is set up _correctly_, you should see your new app running in your _Android Emulator_ or _iOS Simulator_ shortly provided you have set up your emulator/simulator correctly.

This is one way to run your app — you can also run it directly from within Android Studio and Xcode respectively.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.
