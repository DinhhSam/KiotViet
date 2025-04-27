import { addDocument, updateDocument, queryCollection } from './firestoreService';
import COLLECTIONS from '../collectionNames';
import { Branch } from 'firebase/types/branch';

class BranchService {
  // Tạo một chi nhánh mới
  async createBranch(branch: Branch): Promise<string> {
    try {
      const branchId = await addDocument(COLLECTIONS.BRANCHES, branch);
      return branchId;
    } catch (error) {
      console.error('Error creating branch: ', error);
      throw error;
    }
  }

  // Cập nhật thông tin chi nhánh
  async updateBranch(branchId: string, updatedData: Partial<Branch>): Promise<void> {
    try {
      await updateDocument(COLLECTIONS.BRANCHES, branchId, updatedData);
    } catch (error) {
      console.error('Error updating branch: ', error);
      throw error;
    }
  }

  // Lấy tất cả chi nhánh
  async getAllBranches(): Promise<Branch[]> {
    try {
      const branches = await queryCollection<Branch>(COLLECTIONS.BRANCHES, []);
      return branches;
    } catch (error) {
      console.error('Error fetching all branches: ', error);
      throw error;
    }
  }

  // Lấy chi nhánh đang hoạt động
  async getActiveBranches(): Promise<Branch[]> {
    try {
      const branches = await queryCollection<Branch>(COLLECTIONS.BRANCHES, [
        { field: 'status', operator: '==', value: 'ACTIVE' }
      ]);
      return branches;
    } catch (error) {
      console.error('Error fetching active branches: ', error);
      throw error;
    }
  }

  // Lấy chi nhánh không hoạt động
  async getInactiveBranches(): Promise<Branch[]> {
    try {
      const branches = await queryCollection<Branch>(COLLECTIONS.BRANCHES, [
        { field: 'status', operator: '==', value: 'INACTIVE' }
      ]);
      return branches;
    } catch (error) {
      console.error('Error fetching inactive branches: ', error);
      throw error;
    }
  }
}

export default new BranchService;