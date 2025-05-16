import React, { useState, useMemo, useEffect } from 'react';
import {
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  View,
  FlatList,
  Alert,
  Keyboard,
  ActivityIndicator,
} from 'react-native';
import { AntDesign, MaterialCommunityIcons } from '@expo/vector-icons';
import {
  Block,
  Container,
  Text,
  TextField,
  Modal,
  CheckBox,
} from '@components';
import { colors, spacing, metrics } from '@themes';
import {
  allBranchColumns,
  defaultVisibleColumns,
  ColumnDefinition,
} from './components/branchManagementColumns';
import {
  AddEditBranchModal,
  BranchData,
} from './components/AddEditBranchModal';
import BranchDetailView from './components/BranchDetailView';
import { BranchFilterModal, BranchStatusFilter } from './components/BranchFilterModal';
import BranchService from '../../../firebase/service/branchService';
import { Branch } from 'firebase/types/branch';

// Component chính
export const BranchManagementScreen = () => {
  // --- States ---
  const [searchText, setSearchText] = useState('');
  const [isColumnMenuVisible, setIsColumnMenuVisible] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState<string[]>(defaultVisibleColumns);
  const [isAddEditModalVisible, setIsAddEditModalVisible] = useState(false);
  const [editingBranch, setEditingBranch] = useState<BranchData | null>(null);
  const [expandedRowIndex, setExpandedRowIndex] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [branches, setBranches] = useState<BranchData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [currentFilterStatus, setCurrentFilterStatus] = useState<BranchStatusFilter>('active');
  const [currentPageSizeSetting, setCurrentPageSizeSetting] = useState<number>(15);
  const [isDeleting, setIsDeleting] = useState(false);

  const itemsPerPage = currentPageSizeSetting;

  // Ánh xạ Branch sang BranchData
  const mapBranchToBranchData = (branch: Branch): BranchData => ({
    id: branch.id,
    branchName: branch.name || '',
    address: branch.address || '',
    phone1: branch.phone1 || '',
    email: branch.email || '',
    area: branch.area || '',
    ward: branch.ward || '',
    users: branch.users || [],
    status: branch.status || 'ACTIVE',
  });

  // Ánh xạ BranchData sang Branch, lọc undefined
  const mapBranchDataToBranch = (data: BranchData): Branch => {
    const branch: Branch = {
      id: data.id || Date.now().toString(),
      name: data.branchName.trim(),
      address: data.address.trim(),
      phone1: data.phone1.trim(),
      status: data.status || 'ACTIVE',
    };
    if (data.email) branch.email = data.email.trim();
    if (data.area) branch.area = data.area.trim();
    if (data.ward) branch.ward = data.ward.trim();
    if (data.users) branch.users = data.users;
    return branch;
  };

  // Lấy dữ liệu từ Firebase
  useEffect(() => {
    const fetchBranches = async () => {
      try {
        setLoading(true);
        let branchList: Branch[] = [];
        switch (currentFilterStatus) {
          case 'active':
            branchList = await BranchService.getActiveBranches();
            break;
          case 'inactive':
            branchList = await BranchService.getInactiveBranches();
            break;
          case 'all':
            branchList = await BranchService.getAllBranches();
            break;
        }
        console.log('Fetched branches:', branchList.length);
        const branchDataList = branchList.map(mapBranchToBranchData);
        setBranches(branchDataList);
        setError(null);
      } catch (err) {
        setError('Không thể tải danh sách chi nhánh');
        console.error('Error fetching branches:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBranches();
  }, [currentFilterStatus]);

  // --- Memo ---
  const filteredData = useMemo(() => {
    if (!searchText) return branches;
    const lower = searchText.toLowerCase();
    return branches.filter((b) =>
      (b.branchName?.toLowerCase()?.includes(lower) ||
      b.address?.toLowerCase()?.includes(lower) ||
      b.phone1?.includes(lower) ||
      false)
    );
  }, [searchText, branches]);

  // Tính toán phân trang
  const totalItems = filteredData.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;

  const currentData = useMemo(
    () => filteredData.slice(startIndex, endIndex),
    [filteredData, currentPage, itemsPerPage]
  );

  const columnsToRender = useMemo(() => {
    return allBranchColumns.filter((col) => visibleColumns.includes(col.key));
  }, [visibleColumns]);

  const columnWidths = useMemo(() => {
    const total = columnsToRender.length;
    if (total === 0) return [];
    const paddingX = spacing.xvi * 2;
    const availableWidth = metrics.WIDTH - paddingX;
    const widthPerColumn = availableWidth / total;
    return columnsToRender.map(() => widthPerColumn);
  }, [columnsToRender]);

  // --- Handlers ---
  const handleFilterPress = () => {
    Keyboard.dismiss();
    console.log('Filter button pressed - Opening filter modal');
    setIsFilterModalVisible(true);
  };

  const handleApplyFilter = (status: BranchStatusFilter, pageSize: number) => {
    console.log('Filter Applied - Status:', status, 'Page Size Setting:', pageSize);
    setCurrentFilterStatus(status);
    setCurrentPageSizeSetting(pageSize);
    setCurrentPage(1);
    setIsFilterModalVisible(false);
  };

  const handleAddPress = () => {
    setEditingBranch(null);
    setIsAddEditModalVisible(true);
  };

  const handleEditPress = (branch: BranchData) => {
    setEditingBranch(branch);
    setIsAddEditModalVisible(true);
  };

  const handleSaveBranch = async (data: BranchData) => {
    try {
      const branchToSave = mapBranchDataToBranch(data);
      console.log('Branch to save:', JSON.stringify(branchToSave, null, 2));
      if (data.id) {
        await BranchService.updateBranch(data.id, branchToSave);
        console.log('Updated branch:', data.id);
      } else {
        await BranchService.createBranch(branchToSave);
        console.log('Created branch:', branchToSave.id);
      }
      let branchList: Branch[] = [];
      switch (currentFilterStatus) {
        case 'active':
          branchList = await BranchService.getActiveBranches();
          break;
        case 'inactive':
          branchList = await BranchService.getInactiveBranches();
          break;
        case 'all':
          branchList = await BranchService.getAllBranches();
          break;
      }
      console.log('Refreshed branches after save:', branchList.length);
      setBranches(branchList.map(mapBranchToBranchData));
      setIsAddEditModalVisible(false);
      Alert.alert('Thành công', `Chi nhánh "${data.branchName}" đã được ${data.id ? 'cập nhật' : 'thêm mới'}`);
    } catch (err) {
      console.error('Error saving branch:', err);
      Alert.alert('Lỗi', 'Không thể lưu chi nhánh: ' + err.message);
    }
  };

  const handleDeletePress = async (branchId: string, branchName: string) => {
    if (isDeleting) {
      console.log('Delete operation already in progress for branch:', branchId);
      return;
    }

    Alert.alert(
      'Xác nhận xóa',
      `Xóa chi nhánh "${branchName}"?`,
      [
        { text: 'Hủy' },
        {
          text: 'Xóa',
          onPress: async () => {
            setIsDeleting(true);
            try {
              console.log('Attempting to delete branch:', branchId);
              await BranchService.deleteBranch(branchId);
              console.log('Marked branch as INACTIVE:', branchId);
              let branchList: Branch[] = [];
              switch (currentFilterStatus) {
                case 'active':
                  branchList = await BranchService.getActiveBranches();
                  break;
                case 'inactive':
                  branchList = await BranchService.getInactiveBranches();
                  break;
                case 'all':
                  branchList = await BranchService.getAllBranches();
                  break;
              }
              console.log('Refreshed branches:', branchList.length);
              setBranches(branchList.map(mapBranchToBranchData));
              setExpandedRowIndex(null);
              Alert.alert('Thành công', `Chi nhánh "${branchName}" đã được xóa`);
            } catch (err) {
              console.error('Error deleting branch:', err);
              Alert.alert('Lỗi', 'Không thể xóa chi nhánh: ' + err.message);
            } finally {
              setIsDeleting(false);
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const handleTableOptionsPress = () => {
    setIsColumnMenuVisible(true);
  };

  const handleRowPress = (indexInPage: number) => {
    const actualIndex = startIndex + indexInPage;
    setExpandedRowIndex((prev) => (prev === actualIndex ? null : actualIndex));
  };

  const toggleColumnVisibility = (columnKey: string) => {
    setVisibleColumns((prev) => {
      const isVisible = prev.includes(columnKey);
      if (isVisible && prev.length === 1) {
        Alert.alert('Thông báo', 'Cần hiển thị ít nhất một cột.');
        return prev;
      }
      return isVisible
        ? prev.filter((key) => key !== columnKey)
        : [...prev, columnKey];
    });
  };

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      setExpandedRowIndex(null);
    }
  };

  // --- Render ---
  const renderHeader = () => (
    <Block className="flex-row bg-blue-50 border-b border-gray-200 h-12 px-2">
      {columnsToRender.map((col, index) => (
        <Block
          key={col.key}
          style={{ width: columnWidths[index] }}
          className="justify-center items-start"
        >
          {typeof col.title === 'string' ? (
            <Text type="medium14" className="text-gray-600 font-inter_semibold" numberOfLines={1}>
              {col.title}
            </Text>
          ) : (
            col.title
          )}
        </Block>
      ))}
    </Block>
  );

  const renderItem = ({ item, index }: { item: BranchData; index: number }) => {
    const actualIndex = startIndex + index;
    const isExpanded = expandedRowIndex === actualIndex;

    return (
      <Block>
        <TouchableOpacity
          onPress={() => handleRowPress(index)}
          activeOpacity={0.7}
          className={`border-b border-gray-100 ${isExpanded ? 'bg-green-50' : 'bg-white'}`}
        >
          <Block className="flex-row px-2 py-3">
            {columnsToRender.map((col, colIndex) => (
              <Block
                key={col.key}
                style={{ width: columnWidths[colIndex] }}
                className="justify-center items-start"
              >
                {col.render ? (
                  col.render(item[col.key as keyof BranchData], item, actualIndex)
                ) : (
                  <Text type="regular14" className="text-gray-800" numberOfLines={2}>
                    {(item as any)[col.key] || '---'}
                  </Text>
                )}
              </Block>
            ))}
          </Block>
        </TouchableOpacity>
        {isExpanded && (
          <BranchDetailView
            branch={item}
            onEdit={handleEditPress}
            onDelete={handleDeletePress}
          />
        )}
      </Block>
    );
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const getPageNumbers = () => {
      const pageNumbers = [];
      const maxPagesToShow = 5;
      let startPage = Math.max(1, currentPage - 2);
      let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

      if (endPage - startPage + 1 < maxPagesToShow) {
        startPage = Math.max(1, endPage - maxPagesToShow + 1);
      }

      for (let i = startPage; i <= endPage; i++) {
        pageNumbers.push(i);
      }

      return pageNumbers;
    };

    return (
      <Block className="h-24 items-center justify-center rounded-b-lg bg-gray-100 px-4 py-2 border-t border-gray-200">
        <Block className="flex-row items-center mb-1">
          <TouchableOpacity onPress={() => goToPage(1)} disabled={currentPage === 1} className="p-2">
            <AntDesign name="stepbackward" size={16} color={currentPage === 1 ? '#9CA3AF' : '#3B82F6'} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => goToPage(currentPage - 1)} disabled={currentPage === 1} className="p-2">
            <AntDesign name="caretleft" size={16} color={currentPage === 1 ? '#9CA3AF' : '#3B82F6'} />
          </TouchableOpacity>

          {getPageNumbers().map((page) => (
            <TouchableOpacity
              key={page}
              onPress={() => goToPage(page)}
              className={`mx-1 rounded px-3 py-1 ${currentPage === page ? 'bg-green-500' : 'bg-gray-200'}`}
            >
              <Text type="medium14" className={`text-base ${currentPage === page ? 'text-white' : 'text-gray-800'}`}>
                {page}
              </Text>
            </TouchableOpacity>
          ))}

          {totalPages > 5 && currentPage < totalPages - 2 && (
            <Text type="medium14" className="mx-1 text-base">...</Text>
          )}

          <TouchableOpacity onPress={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages} className="p-2">
            <AntDesign name="caretright" size={16} color={currentPage === totalPages ? '#9CA3AF' : '#3B82F6'} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => goToPage(totalPages)} disabled={currentPage === totalPages} className="p-2">
            <AntDesign name="stepforward" size={16} color={currentPage === totalPages ? '#9CA3AF' : '#3B82F6'} />
          </TouchableOpacity>
        </Block>
        <Text type="medium14" className="text-xs text-gray-600">
          Hiển thị {totalItems > 0 ? startIndex + 1 : 0} - {Math.min(endIndex, totalItems)} / Tổng số {totalItems} chi nhánh
        </Text>
      </Block>
    );
  };

  // --- JSX ---
  return (
    <Container className="bg-gray-100">
      {/* Toolbar */}
      <Block className="flex-row items-center bg-white p-2 shadow-sm relative z-10">
        <TouchableOpacity onPress={handleFilterPress} className="mr-2 rounded-md border border-gray-300 p-2">
          <AntDesign name="filter" size={spacing.xx} color={colors.black} />
        </TouchableOpacity>

        <Block className="flex-1">
          <TextField
            placeholder="Tên chi nhánh, địa chỉ, SĐT"
            value={searchText}
            onChangeText={setSearchText}
            containerClassName="border border-gray-300 rounded-md bg-white h-10"
            inputAlignItems="center"
            className="text-sm"
            leftIcon={<AntDesign name="search1" size={spacing.xvi} color={colors.black} />}
          />
        </Block>

        <TouchableOpacity onPress={handleAddPress} className="ml-2 rounded-md bg-green-500 p-[9px]">
          <AntDesign name="plus" size={spacing.xx} color={colors.white} />
        </TouchableOpacity>

        <TouchableOpacity onPress={handleTableOptionsPress} className="ml-2 flex-row items-center rounded-md bg-green-500 p-[9px]">
          <MaterialCommunityIcons name="view-column-outline" size={spacing.xx} color={colors.white} />
        </TouchableOpacity>
      </Block>

      {/* Modal chọn cột */}
      <Modal
        isVisible={isColumnMenuVisible}
        onBackdropPress={() => setIsColumnMenuVisible(false)}
        containerStyle={styles.columnMenuModalContainer}
        backdropStyle={{ backgroundColor: 'rgba(0,0,0,0.1)' }}
        position="right"
      >
        <Block className="bg-white rounded-md shadow-lg p-3 w-60">
          <Text type="semiBold16" className="mb-2 pb-2 border-b border-gray-200">Hiển thị cột</Text>
          <ScrollView>
            {allBranchColumns.map((col) => (
              <TouchableOpacity key={col.key} onPress={() => toggleColumnVisibility(col.key)} className="flex-row items-center py-2">
                <CheckBox
                  value={visibleColumns.includes(col.key)}
                  onValueChange={() => toggleColumnVisibility(col.key)}
                  disabled={visibleColumns.includes(col.key) && visibleColumns.length === 1}
                />
                <Text type="regular14" className="ml-3 text-gray-800">
                  {typeof col.title === 'string' ? col.title : `Cột ${col.key}`}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Block>
      </Modal>

      {/* Danh sách + phân trang */}
      <Block className="flex-1 px-2 pt-2">
        <Block className="flex-1 bg-white rounded-t-lg shadow-sm overflow-hidden border border-gray-200">
          {loading ? (
            <Block className="flex-1 items-center justify-center p-10">
              <ActivityIndicator size="large" color={colors.blue[500]} />
              <Text type="medium16" className="mt-2 text-gray-500">Đang tải dữ liệu...</Text>
            </Block>
          ) : error ? (
            <Block className="flex-1 items-center justify-center p-10">
              <Text type="medium16" className="text-red-500">{error}</Text>
            </Block>
          ) : (
            <FlatList
              data={currentData}
              renderItem={renderItem}
              keyExtractor={(item) => item.id!}
              ListHeaderComponent={renderHeader}
              stickyHeaderIndices={[0]}
              ListEmptyComponent={() => (
                <Block className="flex-1 items-center justify-center p-10">
                  <Text type="medium16" className="text-gray-500">Không có dữ liệu</Text>
                </Block>
              )}
            />
          )}
          {renderPagination()}
        </Block>
      </Block>

      {/* Modal Lọc */}
      <BranchFilterModal
        isVisible={isFilterModalVisible}
        onClose={() => setIsFilterModalVisible(false)}
        onApply={handleApplyFilter}
        initialStatus={currentFilterStatus}
        initialPageSize={currentPageSizeSetting}
      />

      {/* Modal thêm/sửa */}
      <AddEditBranchModal
        isVisible={isAddEditModalVisible}
        onClose={() => setIsAddEditModalVisible(false)}
        onSave={handleSaveBranch}
        initialData={editingBranch}
      />
    </Container>
  );
};

const styles = StyleSheet.create({
  columnMenuModalContainer: {
    position: 'absolute',
    top: 140,
    right: 10,
    zIndex: 20,
    alignItems: 'flex-end',
    margin: 0,
  },
});

export default BranchManagementScreen;