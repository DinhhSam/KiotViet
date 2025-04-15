import firestore, { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import { CollectionName } from '../collectionNames';

//Lấy toàn bộ document trong một collection
export const getCollection = async <T = FirebaseFirestoreTypes.DocumentData>(
  collectionName: CollectionName
): Promise<(T & { id: string })[]> => {
  const snapshot = await firestore().collection(collectionName).get();
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as (T & { id: string })[];
};

//Lấy một document theo ID
export const getDocumentById = async <T = FirebaseFirestoreTypes.DocumentData>(
  collectionName: CollectionName,
  docId: string
): Promise<(T & { id: string }) | null> => {
  const doc = await firestore().collection(collectionName).doc(docId).get();
  return doc.exists ? ({ id: doc.id, ...doc.data() } as T & { id: string }) : null;
};

//Thêm document mới vào collection
export const addDocument = async (
  collectionName: CollectionName,
  data: FirebaseFirestoreTypes.DocumentData
): Promise<string> => {
  const docRef = await firestore().collection(collectionName).add(data);
  return docRef.id;
};

//Cập nhật document theo ID
export const updateDocument = async (
  collectionName: CollectionName,
  docId: string,
  data: Partial<FirebaseFirestoreTypes.DocumentData>
): Promise<void> => {
  await firestore().collection(collectionName).doc(docId).update(data);
};

//Xoá document theo ID
export const deleteDocument = async (
  collectionName: CollectionName,
  docId: string
): Promise<void> => {
  await firestore().collection(collectionName).doc(docId).delete();
};

//Ghi nhiều document vào collection
export const batchWrite = async (operations: FirebaseFirestoreTypes.WriteBatch) => {
  await operations.commit();
};

//Tạo một batch write cho việc thêm, sửa nhiều document
export const addOrUpdateDocuments = async (
  collectionName: CollectionName,
  docs: { id?: string; data: FirebaseFirestoreTypes.DocumentData }[]
) => {
  const batch = firestore().batch();
  docs.forEach((doc) => {
    const docRef = doc.id
      ? firestore().collection(collectionName).doc(doc.id)
      : firestore().collection(collectionName).doc();
    batch.set(docRef, doc.data);
  });
  await batchWrite(batch);
};
//truy vấn dữ liệu trong một collection
export const queryCollection = async <T = FirebaseFirestoreTypes.DocumentData>(
  collectionName: CollectionName,
  queryParams: { field: string; operator: FirebaseFirestoreTypes.WhereFilterOp; value: any }[]
): Promise<(T & { id: string })[]> => {
  let query: FirebaseFirestoreTypes.Query<FirebaseFirestoreTypes.DocumentData> =
    firestore().collection(collectionName); 
  queryParams.forEach(({ field, operator, value }) => {
    query = query.where(field, operator, value); 
  });
  const snapshot = await query.get();
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as (T & { id: string })[];
};

//Lắng nghe thay đổi của collection
export const subscribeCollection = <T = any>(
  collectionName: CollectionName,
  callback: (data: (T & { id: string })[]) => void
) => {
  return firestore()
    .collection(collectionName)
    .onSnapshot((snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as (T & { id: string })[];
      callback(data);
    });
};

//Lắng nghe thay đổi của document theo ID
export const subscribeDocument = <T = any>(
  collectionName: CollectionName,
  docId: string,
  callback: (data: (T & { id: string }) | null) => void
) => {
  return firestore()
    .collection(collectionName)
    .doc(docId)
    .onSnapshot((doc) => {
      callback(doc.exists ? ({ id: doc.id, ...doc.data() } as T & { id: string }) : null);
    });
};
