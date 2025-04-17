import {
  getFirestore,
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  onSnapshot,
  query,
  where,
  DocumentData,
  Firestore,
  Query
} from 'firebase/firestore';
import { CollectionName } from '../collectionNames';
import app from '../configs/firebaseConfig'; 

const db = getFirestore(app); 

// Lấy toàn bộ document
export const getCollection = async <T = DocumentData>(
  collectionName: CollectionName
): Promise<(T & { id: string })[]> => {
  const snapshot = await getDocs(collection(db, collectionName));
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as (T & { id: string })[];
};

// Lấy document theo ID
export const getDocumentById = async <T = DocumentData>(
  collectionName: CollectionName,
  docId: string
): Promise<(T & { id: string }) | null> => {
  const docRef = doc(db, collectionName, docId);
  const snap = await getDoc(docRef);
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as T & { id: string }) : null;
};

// Thêm document mới
export const addDocument = async (
  collectionName: CollectionName,
  data: DocumentData
): Promise<string> => {
  const docRef = await addDoc(collection(db, collectionName), data);
  return docRef.id;
};

// Tạo hoặc cập nhật document theo ID
export const setDocument = async (
  collectionName: CollectionName,
  docId: string,
  data: DocumentData,
  merge = true
): Promise<void> => {
  const docRef = doc(db, collectionName, docId);
  await setDoc(docRef, data, { merge });
};

// Cập nhật document
export const updateDocument = async (
  collectionName: CollectionName,
  docId: string,
  data: Partial<DocumentData>
): Promise<void> => {
  const docRef = doc(db, collectionName, docId);
  await updateDoc(docRef, data);
};

// Xoá document
export const deleteDocument = async (
  collectionName: CollectionName,
  docId: string
): Promise<void> => {
  const docRef = doc(db, collectionName, docId);
  await deleteDoc(docRef);
};

// Ghi nhiều document (batch write)
export const addOrUpdateDocuments = async (
  collectionName: CollectionName,
  docs: { id?: string; data: DocumentData }[]
): Promise<void> => {
  const batch = writeBatch(db);
  docs.forEach((docItem) => {
    const docRef = docItem.id
      ? doc(db, collectionName, docItem.id)
      : doc(collection(db, collectionName));
    batch.set(docRef, docItem.data, { merge: true });
  });
  await batch.commit();
};

// Truy vấn collection
export const queryCollection = async <T = DocumentData>(
  collectionName: CollectionName,
  queryParams: { field: string; operator: any; value: any }[]
): Promise<(T & { id: string })[]> => {
  let q: Query<DocumentData> = collection(db, collectionName);
  queryParams.forEach(({ field, operator, value }) => {
    q = query(q, where(field, operator, value));
  });
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as (T & { id: string })[];
};

// Lắng nghe thay đổi collection
export const subscribeCollection = <T = any>(
  collectionName: CollectionName,
  callback: (data: (T & { id: string })[]) => void
) => {
  const colRef = collection(db, collectionName);
  return onSnapshot(colRef, (snapshot) => {
    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as (T & { id: string })[];
    callback(data);
  });
};

// Lắng nghe thay đổi document
export const subscribeDocument = <T = any>(
  collectionName: CollectionName,
  docId: string,
  callback: (data: (T & { id: string }) | null) => void
) => {
  const docRef = doc(db, collectionName, docId);
  return onSnapshot(docRef, (docSnap) => {
    callback(docSnap.exists() ? ({ id: docSnap.id, ...docSnap.data() } as T & { id: string }) : null);
  });
};
