// firebase.ts
import { getApp } from '@react-native-firebase/app';
import { getFirestore } from '@react-native-firebase/firestore';

const app = getApp();
export const db = getFirestore(app);
