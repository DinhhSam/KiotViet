// firestoreService.ts
import { getApp } from '@react-native-firebase/app';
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
  query,
  where,
  orderBy,
  limit,
  startAfter,
  onSnapshot,
  writeBatch,
} from '@react-native-firebase/firestore';
import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import { CollectionName } from '../collectionNames';

type DocumentData = FirebaseFirestoreTypes.DocumentData;
type QueryDocumentSnapshot<T extends DocumentData = DocumentData> = FirebaseFirestoreTypes.QueryDocumentSnapshot<T>;


// Khởi tạo Firestore
const app = getApp();
const db = getFirestore(app);

// Tạo reference đến collection
const getCollectionRef = (collectionName: CollectionName) => collection(db, collectionName);

// Lấy toàn bộ document
export const getCollection = async <T = DocumentData>(
  collectionName: CollectionName
): Promise<(T & { id: string })[]> => {
  const snapshot = await getDocs(getCollectionRef(collectionName));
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
  const docSnap = await getDoc(doc(db, collectionName, docId));
  return docSnap.exists ? ({ id: docSnap.id, ...docSnap.data() } as T & { id: string }) : null;
};

// Thêm document mới
export const addDocument = async (
  collectionName: CollectionName,
  data: DocumentData
): Promise<string> => {
  const docRef = await addDoc(getCollectionRef(collectionName), data);
  return docRef.id;
};

// Tạo hoặc cập nhật document theo ID
export const setDocument = async (
  collectionName: CollectionName,
  docId: string,
  data: DocumentData,
  merge = true
): Promise<void> => {
  await setDoc(doc(db, collectionName, docId), data, { merge });
};

// Cập nhật document
export const updateDocument = async (
  collectionName: CollectionName,
  docId: string,
  data: Partial<DocumentData>
): Promise<void> => {
  await updateDoc(doc(db, collectionName, docId), data);
};

// Xoá document
export const deleteDocument = async (
  collectionName: CollectionName,
  docId: string
): Promise<void> => {
  await deleteDoc(doc(db, collectionName, docId));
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
      : doc(getCollectionRef(collectionName));
    batch.set(docRef, docItem.data, { merge: true });
  });
  await batch.commit();
};

// Truy vấn collection
export const queryCollection = async <T extends DocumentData = DocumentData>(
  collectionName: CollectionName,
  queryParams: { field: string; operator: any; value: any }[]
): Promise<(T & { id: string })[]> => {
  let q = getCollectionRef(collectionName) as any;

  queryParams.forEach(({ field, operator, value }) => {
    q = query(q, where(field, operator, value));
  });

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as T),
  }));
};


// Truy vấn collection có phân trang
export const queryCollectionWithPagination = async <T = DocumentData>(
  collectionName: CollectionName,
  queryParams: { field: string; operator: any; value: any }[],
  page: number,
  limitPerPage: number,
  lastDoc?: QueryDocumentSnapshot
): Promise<{ data: (T & { id: string })[]; lastDoc: QueryDocumentSnapshot | null }> => {
  let colRef = getCollectionRef(collectionName);
  let q: FirebaseFirestoreTypes.Query = query(colRef);

  queryParams.forEach(({ field, operator, value }) => {
    q = query(q, where(field, operator, value));
  });

  q = query(q, orderBy('createdAt', 'desc'), limit(limitPerPage));

  if (lastDoc) {
    q = query(q, startAfter(lastDoc));
  }

  const snapshot = await getDocs(q);

  const data = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as (T & { id: string })[];

  const newLastDoc = snapshot.docs.length > 0 ? snapshot.docs[snapshot.docs.length - 1] : null;

  return { data, lastDoc: newLastDoc };
};



// Lắng nghe thay đổi collection
export const subscribeCollection = <T = any>(
  collectionName: CollectionName,
  callback: (data: (T & { id: string })[]) => void
) => {
  return onSnapshot(getCollectionRef(collectionName), (snapshot) => {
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
  return onSnapshot(doc(db, collectionName, docId), (docSnap) => {
    if (docSnap.exists) { 
      callback({ id: docSnap.id, ...docSnap.data() } as T & { id: string });
    } else {
      callback(null); 
    }
  });
};
