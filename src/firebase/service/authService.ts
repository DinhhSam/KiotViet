import auth from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

// Đăng ký
export const signUp = async (email: string, password: string): Promise<string> => {
  const userCredential = await auth().createUserWithEmailAndPassword(email, password);
  return userCredential.user.uid;
};

// Đăng nhập
export const signIn = async (email: string, password: string): Promise<string> => {
  const userCredential = await auth().signInWithEmailAndPassword(email, password);
  return userCredential.user.uid;
};

// Đăng xuất
export const signOut = async (): Promise<void> => {
  await auth().signOut();
};

// Lấy thông tin người dùng hiện tại
export const getCurrentUser = () => {
  return auth().currentUser;
};

//Đăng nhập bằng Google
export const signInWithGoogle = async () => {
  try {
    await GoogleSignin.hasPlayServices({showPlayServicesUpdateDialog: true});
    const data: any = await GoogleSignin.signIn();

    const googleCredential = auth.GoogleAuthProvider.credential(
      data?.data.idToken,
    );

    console.log('credential: ', googleCredential);
    // login with credential
    await auth().signInWithCredential(googleCredential);

    //  Handle the linked account as needed in your app
    return;
  } catch (e) {
    console.log('Lỗi đăng nhập Google: ', e);
  }
};
