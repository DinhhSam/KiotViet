import { initializeApp } from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: 'AIzaSyCgfdowPILLLPvicRrrH3ZpmOfPHxX6_xs',
  authDomain: 'kiot-viet-2025.firebaseapp.com',
  projectId: 'kiot-viet-2025',
  storageBucket: 'kiot-viet-2025.appspot.com',
  messagingSenderId: '57123055905',
  appId: '1:57123055905:web:5de95056a0270564e9b660',
  measurementId: 'G-4Q2K0LNMD8',
};



const app = initializeApp(firebaseConfig);
const reactNativePersistence = (firebaseAuth as any).getReactNativePersistence;

export const auth = firebaseAuth.initializeAuth(app, {
    persistence: reactNativePersistence(AsyncStorage),
  });
export default app;