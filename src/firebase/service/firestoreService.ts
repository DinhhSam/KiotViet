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

// Tạo reference đến collection (hỗ trợ cả subcollections)
const getCollectionRef = (path: string) => collection(db, path);

// Lấy toàn bộ document
export const getCollection = async <T = DocumentData>(
  path: string // Thay đổi từ collectionName thành path
): Promise<(T & { id: string })[]> => {
  const snapshot = await getDocs(getCollectionRef(path));
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as (T & { id: string })[];
};

// Lấy document theo ID
export const getDocumentById = async <T = DocumentData>(
  path: string, // Thay đổi từ collectionName thành path
  docId: string
): Promise<(T & { id: string }) | null> => {
  const docSnap = await getDoc(doc(db, path, docId));
  return docSnap.exists ? ({ id: docSnap.id, ...docSnap.data() } as T & { id: string }) : null;
};

// Thêm document mới
export const addDocument = async (
  path: string, // Thay đổi từ collectionName thành path
  data: DocumentData
): Promise<string> => {
  const docRef = await addDoc(getCollectionRef(path), data);
  return docRef.id;
};

// Tạo hoặc cập nhật document theo ID
export const setDocument = async (
  path: string, // Thay đổi từ collectionName thành path
  docId: string,
  data: DocumentData,
  merge = true
): Promise<void> => {
  await setDoc(doc(db, path, docId), data, { merge });
};

// Cập nhật document
export const updateDocument = async (
  path: string, // Thay đổi từ collectionName thành path
  docId: string,
  data: Partial<DocumentData>
): Promise<void> => {
  await updateDoc(doc(db, path, docId), data);
};

// Xóa document
export const deleteDocument = async (
  path: string, // Thay đổi từ collectionName thành path
  docId: string
): Promise<void> => {
  await deleteDoc(doc(db, path, docId));
};

// Ghi nhiều document (batch write)
export const addOrUpdateDocuments = async (
  path: string, // Thay đổi từ collectionName thành path
  docs: { id?: string; data: DocumentData }[]
): Promise<void> => {
  const batch = writeBatch(db);
  docs.forEach((docItem) => {
    const docRef = docItem.id
      ? doc(db, path, docItem.id)
      : doc(getCollectionRef(path));
    batch.set(docRef, docItem.data, { merge: true });
  });
  await batch.commit();
};

// Truy vấn collection
export const queryCollection = async <T extends DocumentData = DocumentData>(
  path: string, // Thay đổi từ collectionName thành path
  queryParams: { field: string; operator: any; value: any }[]
): Promise<(T & { id: string })[]> => {
  let q = getCollectionRef(path) as any;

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
  path: string, // Thay đổi từ collectionName thành path
  queryParams: { field: string; operator: any; value: any }[],
  page: number,
  limitPerPage: number,
  lastDoc?: QueryDocumentSnapshot,
  orderByField?: string
): Promise<{ data: (T & { id: string })[]; lastDoc: QueryDocumentSnapshot | null }> => {
  let colRef = getCollectionRef(path);
  let q: FirebaseFirestoreTypes.Query = query(colRef);

  queryParams.forEach(({ field, operator, value }) => {
    q = query(q, where(field, operator, value));
  });
  if (orderByField) {
    q = query(q, orderBy(orderByField, 'desc'), limit(limitPerPage));
  }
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
  path: string, // Thay đổi từ collectionName thành path
  callback: (data: (T & { id: string })[]) => void
) => {
  return onSnapshot(getCollectionRef(path), (snapshot) => {
    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as (T & { id: string })[];
    callback(data);
  });
};

// Lắng nghe thay đổi document
export const subscribeDocument = <T = any>(
  path: string, // Thay đổi từ collectionName thành path
  docId: string,
  callback: (data: (T & { id: string }) | null) => void
) => {
  return onSnapshot(doc(db, path, docId), (docSnap) => {
    if (docSnap.exists) {
      callback({ id: docSnap.id, ...docSnap.data() } as T & { id: string });
    } else {
      callback(null);
    }
  });
};