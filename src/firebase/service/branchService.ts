import { addDocument, updateDocument, queryCollection, setDocument } from './firestoreService';
import COLLECTIONS from '../collectionNames';
import { Branch } from 'firebase/types/branch';
import { Employee } from 'firebase/types/employee';

class BranchService {
  // Tạo một chi nhánh mới, sử dụng branch.id làm document ID
  async createBranch(branch: Branch): Promise<string> {
    try {
      // Kiểm tra xem branch.id có tồn tại không
      if (!branch.id) {
        throw new Error('Branch ID is required to create a new branch');
      }

      // Sử dụng setDocument để đặt document ID bằng branch.id
      await setDocument(COLLECTIONS.BRANCHES, branch.id, branch);
      return branch.id;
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

  // xóa nè
  async deleteBranch(branchId: string): Promise<void> {
    try {
      // Cập nhật trạng thái chi nhánh thành INACTIVE
      await updateDocument(COLLECTIONS.BRANCHES, branchId, {
        status: 'INACTIVE',
        updatedAt: new Date(),
      });

      // Truy vấn sub-collection employee của chi nhánh
      const employeeCollectionPath = `${COLLECTIONS.EMPLOYEES}/${branchId}/${COLLECTIONS.EMPLOYEES}`;
      const employees = await queryCollection<Employee>(employeeCollectionPath, []);

      // Cập nhật trạng thái của tất cả nhân viên thành false
      const updatePromises = employees.map((employee) =>
        updateDocument(employeeCollectionPath, employee.id, {
          status: false,
          updatedAt: new Date(),
        })
      );

      // Chờ tất cả các cập nhật hoàn tất
      await Promise.all(updatePromises);
    } catch (error) {
      console.error('Error deleting branch: ', error);
      throw error;
    }
  }
}

export default new BranchService();