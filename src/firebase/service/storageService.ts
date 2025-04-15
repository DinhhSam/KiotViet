import storage from '@react-native-firebase/storage';

// Upload một file lên Firebase Storage
export const uploadFile = async (path: string, file: string): Promise<string> => {
  const reference = storage().ref(path);
  await reference.putFile(file);
  return reference.getDownloadURL();
};

// Lấy URL của file đã upload
export const getFileUrl = async (path: string): Promise<string> => {
  const reference = storage().ref(path);
  return await reference.getDownloadURL();
};
