import React, { useState, useMemo } from 'react';
import { TouchableOpacity, ScrollView, StyleSheet, View } from 'react-native';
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
import Fea from '../../../components/common/FeatureInProgress';
// Dữ liệu giả
const generateMockEmployees = (count: number) => {
  return Array.from({ length: count }, (_, i) => ({
    id: `NV${1000 + i}`,
    employeeCode: `EMP${1000 + i}`,
    timekeepingCode: `TK${1000 + i}`,
    fullName: `Nhân Viên ${String.fromCharCode(65 + (i % 26))}${i}`,
    phone: `09${String(i).padStart(8, '0')}`,
    idCard: `1234567${String(i).padStart(2, '0')}`,
    debt: i % 5 === 0 ? i * 10000 : 0,
    note: i % 3 === 0 ? `Ghi chú NV ${i}` : '',
    mobileDevice: i % 4 === 0 ? `iPhone ${10 + (i % 5)}` : '',
    birthday: `199${i % 10}-0${(i % 9) + 1}-${String((i % 28) + 1).padStart(2, '0')}`,
    gender: i % 2 === 0 ? 'Nam' : 'Nữ',
    email: `nv${i}@example.com`,
    facebook: i % 6 === 0 ? `facebook.com/nv${i}` : '',
    address: `Số ${i + 1}, Đường ABC, Quận XYZ`,
    payBranch: 'Chi nhánh Thanh Trung',
    workBranch: 'Chi nhánh Thanh Trung',
    department: i % 2 === 0 ? 'Kinh Doanh' : 'Kỹ Thuật',
    position: i % 3 === 0 ? 'Trưởng phòng' : 'Nhân viên',
    startDate: `2023-0${(i % 9) + 1}-${String((i % 28) + 1).padStart(2, '0')}`,
    loginAccount: `user${i}`,
    avatarUrl: `https://i.pravatar.cc/150?img=${i + 1}`,
    isDefaultVisible: false,
  }));
};
const mockEmployeeData = generateMockEmployees(100);


export const EmployeeManagementScreen = () => {
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [employeeData, setEmployeeData] = useState(mockEmployeeData);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRows, setSelectedRows] = useState<string[]>([]);

  const [visibleColumnsMap, setVisibleColumnsMap] = useState<Record<string, boolean>>(
    () => {
      const initialMap: Record<string, boolean> = {};
      ALL_EMPLOYEE_COLUMNS_DEFINITION.forEach(col => {
        initialMap[col.key] = col.isDefaultVisible;
      });
      return initialMap;
    }
  );
  const [isColumnSelectorVisible, setIsColumnSelectorVisible] = useState(false);

  
  // --- Logic Lọc ---
  const filteredData = useMemo(() => {
    if (!searchTerm) return employeeData;
    const lowerSearchTerm = searchTerm.toLowerCase();
    return employeeData.filter(emp =>
      emp.fullName.toLowerCase().includes(lowerSearchTerm) ||
      emp.employeeCode.toLowerCase().includes(lowerSearchTerm)
    );
  }, [employeeData, searchTerm]);

  // --- Hàm xử lý Checkbox ---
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

  // --- Lấy ra các cột cần hiển thị ---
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


  // --- Hàm xử lý chọn cột ---
  const toggleColumnVisibility = (key: string) => {
    setVisibleColumnsMap(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // --- Hàm Render Chi Tiết Dòng ---
  const renderEmployeeDetail = (employee: any) => (
    <EmployeeDetailView employee={employee} />
  );


  const handleAddEmployee = () => {
    setIsAddModalVisible(true); 
  };

  const handleColumnSelectorPress = () => {
    setIsColumnSelectorVisible(true); 
  };

  const handleSaveEmployee = (newEmployeeData: any) => {
    console.log("Lưu nhân viên:", newEmployeeData);
    setIsAddModalVisible(false);
  };

  const tableContentWidth = useMemo(() => {
    const defaultWidth = 120; 
    return visibleColumns.reduce((sum, col) => sum + (col.width || defaultWidth), 0);
  }, [visibleColumns]); 
  // --- JSX chính ---
  return (
    <Fea/>
    // <Container className="flex-1 bg-gray-100">
    //   <SearchBarActions
    //     searchTerm={searchTerm}
    //     onSearchTermChange={setSearchTerm}
    //     onAddEmployee={handleAddEmployee}
    //     onColumnSelectorPress={handleColumnSelectorPress}
    //   />
    //   <AddEmployeeModal
    //     isVisible={isAddModalVisible}
    //     onClose={() => setIsAddModalVisible(false)}
    //     onSave={handleSaveEmployee}
    //   />
    //   <Block className="flex-1 px-1 pt-1">
    //     {selectedRows.length > 0 && (
    //       <Block className="px-3 py-2 bg-blue-100 border-b border-blue-200 flex-row justify-between items-center">
    //         <Text type="medium14" className="text-blue-700">
    //           Đã chọn: {selectedRows.length}
    //         </Text>
    //         <TouchableOpacity onPress={() => alert('Xóa các mục đã chọn')}>
    //           <AntDesign name="delete" size={20} color="red" />
    //         </TouchableOpacity>
    //       </Block>
    //     )}
    //     <ScrollView
    //       horizontal={true}
    //       showsHorizontalScrollIndicator={true}
    //       style={{ flex: 1 }}
    //       contentContainerStyle={{ flexGrow: 1 }} 
    //     >
    //       <View style={{ width: tableContentWidth, flex: 1 }}>
    //         <Table
    //           columns={visibleColumns} 
    //           data={filteredData}
    //           renderRowDetail={renderEmployeeDetail} 
    //           itemsPerPage={15}
    //           containerClassName="flex-1 bg-white rounded-t-lg overflow-hidden"
    //           headerRowClassName="bg-gray-50 border-b border-gray-200 h-12"
    //           headerCellClassName="..."
    //           rowClassName="border-b border-gray-100 py-3"
    //           cellClassName="..."
    //         />
    //       </View>
    //     </ScrollView>
    //   </Block>
    //   <Modal
    //     isVisible={isColumnSelectorVisible}
    //     onBackdropPress={() => setIsColumnSelectorVisible(false)} 
    //     position="center"
    //     containerStyle={styles.modalContainerStyle}
    //   >
    //     <Block className="bg-white rounded-lg shadow-lg w-full overflow-hidden">
    //       <Block className="p-4 border-b border-gray-200">
    //         <Text type="semiBold16" className="text-gray-800">Tùy chọn hiển thị</Text>
    //       </Block>
    //       <ScrollView style={styles.modalScrollView}>
    //         <Block className="flex-row flex-wrap p-2">
    //           {ALL_EMPLOYEE_COLUMNS_DEFINITION
    //             .filter(col => col.key !== EmployeeColumnKeys.CHECKBOX) 
    //             .map((col) => (
    //               <Block key={col.key} className="w-1/2 p-2">
    //                 <TouchableOpacity
    //                   onPress={() => toggleColumnVisibility(col.key)}
    //                   className="flex-row items-center"
    //                   activeOpacity={0.7} 
    //                 >
    //                   <CheckBox
    //                     value={!!visibleColumnsMap[col.key]}
    //                     onValueChange={() => toggleColumnVisibility(col.key)}
    //                     labelClassName="ml-2"
    //                   />
    //                   <Text type="regular14" className="text-gray-700 flex-shrink ml-2">
    //                     {typeof col.title === 'string' ? col.title : col.key}
    //                   </Text>
    //                 </TouchableOpacity>
    //               </Block>
    //             ))}
    //         </Block>
    //       </ScrollView>
    //     </Block>
    //   </Modal>
    // </Container>
  );
};

// --- Styles --- 
// const styles = StyleSheet.create({
//   modalContainerStyle: {
//     maxHeight: '85%',
//     width: '90%',
//     alignSelf: 'center',
//   },
//   modalScrollView: {
//     maxHeight: 450,
//   },
// });


export default EmployeeManagementScreen;