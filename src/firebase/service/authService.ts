import auth from '@react-native-firebase/auth';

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

