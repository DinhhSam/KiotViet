import { GoogleSignin } from '@react-native-google-signin/google-signin';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  signInWithCredential,
  GoogleAuthProvider,
} from 'firebase/auth';
import { AppDispatch } from '@hooks';
import { authToken, setLoginStatus } from '@reduxs';
import { removeAuthToken, removeUser, saveAuthToken, saveUser } from 'firebase/storage/authStorage';
import { AuthToken, AuthUser } from 'firebase/types/authUser';
import { setDocument } from './firestoreService';
import { UserRole } from 'firebase/constants/roles';
import COLLECTIONS from 'firebase/collectionNames';

const auth = getAuth();
// Đăng ký
export const signUp = async (email: string, password: string): Promise<string> => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  return userCredential.user.uid;
};

// Đăng nhập
export const signIn = async (email: string, password: string): Promise<string> => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user.uid;
};

// Đăng xuất
export const signOut = async (dispatch: AppDispatch): Promise<void> => {
  await firebaseSignOut(auth);
  await GoogleSignin.signOut();

  await removeAuthToken();
  await removeUser();

  dispatch(authToken(''));
  dispatch(setLoginStatus(false));
};

// Lấy người dùng hiện tại
export const getCurrentUser = async () => {
  return auth.currentUser;
};

// Đăng nhập với Google
export const signInWithGoogle = async (dispatch: AppDispatch) => {
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const result = await GoogleSignin.signIn();

    const googleCredential = GoogleAuthProvider.credential(result?.data?.idToken);
    const firebaseUserCredential = await signInWithCredential(auth, googleCredential);
    const firebaseUser = firebaseUserCredential.user;
    const firebaseIdToken = await firebaseUser.getIdToken();

    //tạo uesr , token
    const user: AuthUser = {
      id: firebaseUser.uid,
      name: firebaseUser.displayName,
      email: firebaseUser.email,
      avatar: firebaseUser.photoURL,
      provider: firebaseUser.providerId,
    };
    const token: AuthToken = { accessToken: firebaseIdToken };

    //tạo or upate
    await setDocument(
      COLLECTIONS.USERS,
      user.id,
      {
        ...user,
        branchId: 'default_branch',
        role: UserRole.MANAGER,
        createdAt: new Date(),
      },
      true
    );

    //set local store , set state
    saveUser(user);
    saveAuthToken(token);
    dispatch(authToken(token.accessToken));
    dispatch(setLoginStatus(true));

    return { user, token };
  } catch (e) {
    console.log('Lỗi đăng nhập Google:', e);
    throw e;
  }
};
