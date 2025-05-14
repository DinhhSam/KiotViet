import React, { useState, useMemo, useEffect } from 'react';
import { TouchableOpacity, ScrollView, StyleSheet, View, Alert, ActivityIndicator } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import {
  Block,
  Text,
  Table,
  Button,
  CheckBox,
  Modal,
  Container,
} from '@components';
import {
  ALL_EMPLOYEE_COLUMNS_DEFINITION,
  EmployeeColumnKeys
} from './components/EmployeeTableColumns';
import EmployeeDetailView from './components/EmployeeDetailView';
import SearchBarActions from './components/SearchBarActions';
import { AddEmployeeModal } from './components/AddEmployeeModal';
import EmployeeService from 'firebase/service/employeeService';
import { Employee, EmployeeFilter } from 'firebase/types/employee';
import { useAppSelector } from '@hooks';
import { ErrorCode } from 'firebase/exceptions/errorCode';

export const EmployeeManagementScreen = () => {
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [employeeData, setEmployeeData] = useState<(Employee & { id: string })[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [lastDoc, setLastDoc] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [hasMore, setHasMore] = useState(true); // Thêm trạng thái để kiểm tra có trang tiếp theo không

  const [visibleColumnsMap, setVisibleColumnsMap] = useState<Record<string, boolean>>(() => {
    const initialMap: Record<string, boolean> = {};
    ALL_EMPLOYEE_COLUMNS_DEFINITION.forEach(col => {
      initialMap[col.key] = col.isDefaultVisible;
    });
    return initialMap;
  });
  const [isColumnSelectorVisible, setIsColumnSelectorVisible] = useState(false);

  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch || 'branch10'; 
  const itemsPerPage = 15; // Số nhân viên trên mỗi trang

  // Hàm lấy danh sách nhân viên với filterEmployees
  const fetchEmployees = async (pageNum: number, reset: boolean = false, lastDocParam?: any) => {
    if (isLoading && !reset) return;

    setIsLoading(true);
    try {
      const filters: EmployeeFilter = {
        status: true, 
      };

      const result = await EmployeeService.filterEmployees(branchId, filters, pageNum, itemsPerPage, lastDocParam);
      const newData = result.data || [];
      setEmployeeData(prev => reset ? newData : [...prev, ...newData]);
      setLastDoc(result.lastDoc);
      setHasMore(newData.length === itemsPerPage); // Nếu số lượng bằng itemsPerPage, có trang tiếp theo
    } catch (error: any) {
      console.error('Error fetching employees:', error);
      Alert.alert(
        'Lỗi tải dữ liệu',
        error?.code === 'BRANCH_NOT_EXIST'
          ? 'Chi nhánh không tồn tại. Vui lòng kiểm tra branchId trong Firestore (bộ sưu tập branches).'
          : 'Không thể tải danh sách nhân viên. Vui lòng thử lại.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Tải dữ liệu ban đầu
  useEffect(() => {
    if (branchId) {
      fetchEmployees(1, true); // Tải lại từ trang 1 khi branchId thay đổi
    } else {
      Alert.alert('Lỗi', 'Không tìm thấy branchId. Vui lòng kiểm tra thông tin đăng nhập.');
    }
  }, [branchId]);

  // Tìm kiếm nhân viên
  const handleSearch = async () => {
    if (!searchTerm) {
      fetchEmployees(1, true);
      return;
    }
    setIsLoading(true);
    try {
      const result = await EmployeeService.searchEmployeesByNameOrId(searchTerm, branchId, 1, itemsPerPage);
      setEmployeeData(result.data || []);
      setLastDoc(result.lastDoc);
      setPage(1);
      setHasMore((result.data || []).length === itemsPerPage);
    } catch (error) {
      console.error('Failed to search employees:', error);
      Alert.alert('Lỗi', 'Không thể tìm kiếm nhân viên. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  // Xử lý khi searchTerm thay đổi
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      handleSearch();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  // Xử lý cập nhật nhân viên
  const handleEmployeeUpdate = (updatedEmployee: Employee) => {
    setEmployeeData(prev =>
      prev.map(emp => (emp.id === updatedEmployee.id ? { ...emp, ...updatedEmployee } : emp))
    );
  };

  // Logic ánh xạ dữ liệu
  const filteredData = useMemo(() => {
    return employeeData.map(emp => ({
      ...emp,
      fullName: emp.name || '',
      employeeCode: emp.id || '',
      phone: emp.phone || '',
      idCard: emp.idCard || '',
      debt: emp.debt || 0,
      note: emp.note || '',
      mobileDevice: emp.mobileDevice || '',
      birthday: emp.birthday || '',
      gender: emp.gender || '',
      email: emp.email || '',
      facebook: emp.facebook || '',
      address: emp.address || '',
      payBranch: emp.salaryBranch || '',
      workBranch: emp.workingBranches?.[0] || '',
      department: emp.department || '',
      position: emp.position || '',
      startDate: emp.startDate || '',
      loginAccount: emp.loginAccount || '',
      avatarUrl: emp.avatarUrl || '',
      isDefaultVisible: false,
    }));
  }, [employeeData]);

  // Hàm xử lý Checkbox
  const toggleRowSelection = (id: string) => {
    setSelectedRows(prev =>
      prev.includes(id) ? prev.filter(rowId => rowId !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    const allVisibleIds = filteredData.map(d => d.id);
    const allCurrentlyVisibleSelected = allVisibleIds.length > 0 && allVisibleIds.every(id => selectedRows.includes(id));

    if (allCurrentlyVisibleSelected) {
      setSelectedRows(prev => prev.filter(id => !allVisibleIds.includes(id)));
    } else {
      const idsToAdd = allVisibleIds.filter(id => !selectedRows.includes(id));
      setSelectedRows(prev => [...new Set([...prev, ...idsToAdd])]);
    }
  };

  // Lấy ra các cột cần hiển thị
  const visibleColumns = useMemo(() => {
    let cols = ALL_EMPLOYEE_COLUMNS_DEFINITION.filter(col => visibleColumnsMap[col.key]);
    if (cols.length > 0 && cols[0].key === EmployeeColumnKeys.CHECKBOX) {
      const visibleDataIds = filteredData.map(d => d.id);
      const allVisibleSelected = visibleDataIds.length > 0 && visibleDataIds.every(id => selectedRows.includes(id));
      cols[0] = {
        ...cols[0],
        title: (<CheckBox value={allVisibleSelected} onValueChange={handleSelectAll} />),
        render: (val, row) => (<CheckBox value={selectedRows.includes(row.id)} onValueChange={() => toggleRowSelection(row.id)} />),
      };
    }
    return cols;
  }, [visibleColumnsMap, filteredData, selectedRows]);

  // Hàm xử lý chọn cột
  const toggleColumnVisibility = (key: string) => {
    setVisibleColumnsMap(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Hàm Render Chi Tiết Dòng
  const renderEmployeeDetail = (employee: any) => (
    <EmployeeDetailView employee={employee} onUpdate={handleEmployeeUpdate} />
  );

  // Thêm nhân viên mới
  const handleAddEmployee = () => {
    console.log('Opening AddEmployeeModal for new employee');
    setIsAddModalVisible(true);
  };

  const handleColumnSelectorPress = () => {
    setIsColumnSelectorVisible(true);
  };

  // Xử lý lưu nhân viên
  const handleSaveEmployee = async (employee: Employee & { id: string }) => {
    setIsUploading(true);
    try {
      console.log('Saved employee:', employee);
      setEmployeeData(prev => [employee, ...prev]); 
      await fetchEmployees(1, true); // Tải lại từ trang 1 sau khi thêm
      Alert.alert('Thành công', `Đã thêm nhân viên ${employee.name}`);
    } catch (error: any) {
      console.error('Error saving employee:', error);
      let errorMessage = 'Không thể thêm nhân viên. Vui lòng thử lại.';
      if (error?.code) {
        switch (error.code) {
          case ErrorCode.MISSING_REQUIRED_FIELD:
            errorMessage = 'Thiếu các trường bắt buộc (tên, chi nhánh trả lương, chi nhánh làm việc).';
            break;
          case ErrorCode.BRANCH_NOT_EXIST:
            errorMessage = 'Chi nhánh không tồn tại.';
            break;
          case ErrorCode.ID_EXISTED:
            errorMessage = 'Mã nhân viên đã tồn tại.';
            break;
          case ErrorCode.UNKNOWN_ERROR:
            errorMessage = 'Lỗi không xác định. Vui lòng thử lại.';
            break;
        }
      }
      Alert.alert('Lỗi', errorMessage);
    } finally {
      setIsUploading(false);
      setIsAddModalVisible(false);
    }
  };

  // Xử lý xóa nhân viên
  const handleDeleteSelected = async () => {
    try {
      for (const id of selectedRows) {
        await EmployeeService.deleteEmployee(id, branchId);
      }
      setSelectedRows([]);
      fetchEmployees(1, true); // Tải lại từ trang 1 sau khi xóa
      Alert.alert('Thành công', 'Đã xóa nhân viên được chọn.');
    } catch (error) {
      console.error('Failed to delete employees:', error);
      Alert.alert('Lỗi', 'Không thể xóa nhân viên. Vui lòng thử lại.');
    }
  };

  const tableContentWidth = useMemo(() => {
    const defaultWidth = 120;
    return visibleColumns.reduce((sum, col) => sum + (col.width || defaultWidth), 0);
  }, [visibleColumns]);

  // Hàm tải thêm khi cuộn
  const handleLoadMore = () => {
    if (!isLoading && hasMore && lastDoc) {
      fetchEmployees(page + 1, false, lastDoc);
      setPage(prev => prev + 1);
    }
  };

  // JSX chính
  return (
    <Container className="flex-1 bg-gray-100">
      <SearchBarActions
        searchTerm={searchTerm}
        onSearchTermChange={setSearchTerm}
        onAddEmployee={handleAddEmployee}
        onColumnSelectorPress={handleColumnSelectorPress}
      />
      <AddEmployeeModal
        isVisible={isAddModalVisible}
        onClose={() => {
          console.log('Closing AddEmployeeModal');
          setIsAddModalVisible(false);
        }}
        onSuccess={handleSaveEmployee}
        isUploading={isUploading}
      />
      <Block className="flex-1 px-1 pt-1">
        {isLoading && (
          <Block className="py-4">
            <ActivityIndicator size="large" color="#0000ff" />
          </Block>
        )}
        {selectedRows.length > 0 && (
          <Block className="px-3 py-2 bg-blue-100 border-b border-blue-200 flex-row justify-between items-center">
            <Text type="medium14" className="text-blue-700">
              Đã chọn: {selectedRows.length}
            </Text>
            <TouchableOpacity onPress={handleDeleteSelected}>
              <AntDesign name="delete" size={20} color="red" />
            </TouchableOpacity>
          </Block>
        )}
        <ScrollView
          horizontal={true}
          showsHorizontalScrollIndicator={true}
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <View style={{ width: tableContentWidth, flex: 1 }}>
            <Table
              columns={visibleColumns}
              data={filteredData}
              renderRowDetail={renderEmployeeDetail}
              itemsPerPage={itemsPerPage}
              containerClassName="flex-1 bg-white rounded-t-lg overflow-hidden"
              headerRowClassName="bg-gray-50 h-12 border-b border-gray-200 flex flex-row items-center"
              headerCellClassName="text-gray-600 font-semibold px-3 text-xs uppercase"
              rowClassName="border-b border-gray-100 py-3"
              cellClassName="text-gray-700 text-sm px-3 py-3"
              onEndReached={handleLoadMore}
              onEndReachedThreshold={0.5}
              ListFooterComponent={isLoading && hasMore ? <ActivityIndicator size="small" color="#0000ff" /> : null}
            />
          </View>
        </ScrollView>
      </Block>
      {isUploading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      )}
      <Modal
        isVisible={isColumnSelectorVisible}
        onBackdropPress={() => setIsColumnSelectorVisible(false)}
        position='right'
        containerStyle={styles.modalContainerStyle}
      >
        <Block className="bg-white rounded-lg shadow-lg w-full overflow-hidden">
          <Block className="p-4 border-b border-gray-200">
            <Text type="semiBold16" className="text-gray-800">Tùy chọn hiển thị</Text>
          </Block>
          <ScrollView style={styles.modalScrollView}>
            <Block className="flex-row flex-wrap p-2">
              {ALL_EMPLOYEE_COLUMNS_DEFINITION
                .filter(col => col.key !== EmployeeColumnKeys.CHECKBOX)
                .map((col) => (
                  <Block key={col.key} className="w-1/2 p-2">
                    <TouchableOpacity
                      onPress={() => toggleColumnVisibility(col.key)}
                      className="flex-row items-center"
                      activeOpacity={0.7}
                    >
                      <CheckBox
                        value={!!visibleColumnsMap[col.key]}
                        onValueChange={() => toggleColumnVisibility(col.key)}
                        labelClassName="ml-2"
                      />
                      <Text type="regular14" className="text-gray-700 flex-shrink ml-2">
                        {typeof col.title === 'string' ? col.title : col.key}
                      </Text>
                    </TouchableOpacity>
                  </Block>
                ))}
            </Block>
          </ScrollView>
        </Block>
      </Modal>
    </Container>
  );
};

const styles = StyleSheet.create({
  modalContainerStyle: {
    maxHeight: '85%',
    width: '90%',
    alignSelf: 'center',
    marginTop: 90
  },
  modalScrollView: {
    maxHeight: 450,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default EmployeeManagementScreen;