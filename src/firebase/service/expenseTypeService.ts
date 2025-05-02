import { collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, query, where } from '@react-native-firebase/firestore';
import { db } from 'firebase/config/firebase';
import { ExpenseType, ExpenseTypeFilter } from 'firebase/types/transaction';

class ExpenseTypeService {
  private readonly collectionPath = 'expenseTypes';

  // Tạo mới một loại thu/chi
  async createExpenseType(expenseType: Omit<ExpenseType, 'id'>): Promise<ExpenseType> {
    try {
      const newDocRef = doc(collection(db, this.collectionPath));
      const newExpenseType: ExpenseType = {
        ...expenseType,
        id: newDocRef.id,
      };

      await setDoc(newDocRef, newExpenseType);
      return newExpenseType;
    } catch (error) {
      console.error('Error creating expense type:', error);
      throw new Error(`Failed to create expense type: ${error}`);
    }
  }

  // Lấy một loại thu/chi theo ID
  async getExpenseTypeById(id: string): Promise<ExpenseType | null> {
    try {
      const docRef = doc(db, this.collectionPath, id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists) {
        return docSnap.data() as ExpenseType;
      }
      return null;
    } catch (error) {
      console.error('Error fetching expense type:', error);
      throw new Error(`Failed to fetch expense type: ${error}`);
    }
  }

  // Lấy danh sách loại thu/chi (có hỗ trợ bộ lọc)
  async getExpenseTypes(filter?: ExpenseTypeFilter): Promise<ExpenseType[]> {
    try {
      const queryParams: any[] = [];

      if (filter?.type) {
        queryParams.push(where('type', '==', filter.type));
      }
      if (filter?.name) {
        queryParams.push(where('name', '>=', filter.name));
        queryParams.push(where('name', '<=', filter.name + '\uf8ff')); // Tìm kiếm gần đúng
      }

      const q = query(collection(db, this.collectionPath), ...queryParams);
      const querySnapshot = await getDocs(q);

      const expenseTypes: ExpenseType[] = [];
      querySnapshot.forEach(doc => {
        expenseTypes.push(doc.data() as ExpenseType);
      });

      return expenseTypes;
    } catch (error) {
      console.error('Error fetching expense types:', error);
      throw new Error(`Failed to fetch expense types: ${error}`);
    }
  }

  // Cập nhật một loại thu/chi
  async updateExpenseType(id: string, updates: Partial<ExpenseType>): Promise<void> {
    try {
      const docRef = doc(db, this.collectionPath, id);
      await updateDoc(docRef, updates);
    } catch (error) {
      console.error('Error updating expense type:', error);
      throw new Error(`Failed to update expense type: ${error}`);
    }
  }

  // Xóa một loại thu/chi
  async deleteExpenseType(id: string): Promise<void> {
    try {
      const docRef = doc(db, this.collectionPath, id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error('Error deleting expense type:', error);
      throw new Error(`Failed to delete expense type: ${error}`);
    }
  }
}

export default new ExpenseTypeService();