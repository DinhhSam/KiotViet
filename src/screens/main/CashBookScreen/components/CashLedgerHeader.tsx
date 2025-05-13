import React, { useState } from 'react';
import { TouchableOpacity, Alert } from 'react-native';
import { Ionicons, MaterialCommunityIcons, AntDesign } from '@expo/vector-icons';
import { Block, TextField } from '@components';
import TransactionService from '../../../../firebase/service/transactionService';
import { FilterModal, CashBookFilters } from './FilterModal';

interface CashLedgerHeaderProps {
  searchTerm: string;
  filterType: string;
  handleSearch: (text: string) => void;
  handleSearchTypePress: () => void;
  handleAddReceipt: () => void;
  handleAddPayment: () => void;
  handleMoreActions: () => void;
  handleExportPress: () => void;
  branchId: string;
  onSearchResult?: (transaction: any) => void;
  initialCashBookFilters?: CashBookFilters;
  onFiltersApplied?: (filters: CashBookFilters) => void;
}

const createInitialFilters = (): CashBookFilters => ({
  ledgerType: null,
  accountId: null,
  accountName: null,
  timeRangePreset: 'thisMonth',
  startDate: null,
  endDate: null,
  voucherTypes: [],
  categorySearchTerm: '',
  statuses: ['completed'],
  businessResultAccounting: null,
  creatorSearchTerm: '',
  employeeSearchTerm: '',
  partnerFilterMode: 'all',
  partnerSearchTerm: '',
  partnerPhone: '',
  includeInDebt: null,
  itemsPerPage: 15,
});


export const CashLedgerHeader: React.FC<CashLedgerHeaderProps> = ({
  searchTerm,
  filterType,
  handleSearch,
  handleSearchTypePress,
  handleAddReceipt,
  handleAddPayment,
  handleMoreActions,
  handleExportPress,
  branchId,
  onSearchResult,
  initialCashBookFilters, // Nhận bộ lọc khởi tạo từ props
  onFiltersApplied, // Callback khi bộ lọc được áp dụng
}) => {
  const [isSearching, setIsSearching] = useState(false);
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);

  // Sử dụng initialCashBookFilters từ props nếu có, nếu không thì dùng mặc định
  const [currentAppliedFilters, setCurrentAppliedFilters] = useState<CashBookFilters>(
    initialCashBookFilters || createInitialFilters()
  );

  const handleSearchById = async () => {
    if (!searchTerm.trim()) return;

    setIsSearching(true);
    try {
      const transaction = await TransactionService.searchTransactionById(searchTerm.trim(), branchId);
      if (transaction && onSearchResult) {
        onSearchResult(transaction);
      } else if (!transaction) {
        Alert.alert('Thông báo', 'Không tìm thấy giao dịch.');
      }
    } catch (error) {
      console.error('Lỗi khi tìm kiếm giao dịch:', error);
      Alert.alert('Lỗi', 'Không thể tìm kiếm giao dịch. Vui lòng thử lại.');
    } finally {
      setIsSearching(false);
    }
  };

  const openFilterModal = () => {
    setIsFilterModalVisible(true);
  };

  const closeFilterModal = () => {
    setIsFilterModalVisible(false);
  };

  const handleApplyFilters = (appliedFilters: CashBookFilters) => {
    console.log('Applied Filters in Header:', appliedFilters);
    setCurrentAppliedFilters(appliedFilters); // Lưu bộ lọc đã áp dụng
    if (onFiltersApplied) {
      onFiltersApplied(appliedFilters); // Gọi callback để component cha xử lý
    }
    closeFilterModal();
  };

  return (
    <>
      <Block className="bg-white p-3 flex-row items-center gap-2 shadow-sm border-b border-gray-200">
        <TouchableOpacity onPress={openFilterModal} className="p-2">
          <Ionicons name="filter" size={24} color="#6B7280" />
        </TouchableOpacity>

        <Block className="flex-1">
          <TextField
            value={searchTerm}
            onChangeText={handleSearch}
            placeholder={filterType}
            placeholderTextColor="#9CA3AF"
            leftIcon={<Ionicons name="search" size={20} color="#9CA3AF" />}
            rightIcon={
              <TouchableOpacity onPress={handleSearchTypePress} className="p-1">
                <AntDesign name="down" size={16} color="#6B7280" />
              </TouchableOpacity>
            }
            onSubmitEditing={handleSearchById}
            editable={!isSearching}
            containerClassName="border border-gray-300 rounded-md bg-white h-10 px-0"
            className="text-sm text-black font-inter_regular h-full py-0"
            inputAlignItems="center" // Prop của TextField
          />
        </Block>

        <TouchableOpacity onPress={handleAddReceipt} className="p-2 bg-green-500 rounded">
          <MaterialCommunityIcons name="file-edit-outline" size={24} color="white" />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleAddPayment} className="p-2 bg-green-500 rounded">
          <MaterialCommunityIcons name="file-edit-outline" size={24} color="white" />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleExportPress} className="p-2 bg-green-600 rounded">
          <MaterialCommunityIcons name="file-excel-outline" size={24} color="white" />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleMoreActions} className="p-2 bg-green-500 rounded relative">
          <MaterialCommunityIcons name="view-grid-outline" size={24} color="white" />
          <AntDesign name="down" size={10} color="white" style={{ position: 'absolute', bottom: 4, right: 4 }} />
        </TouchableOpacity>
      </Block>

      <FilterModal
        isVisible={isFilterModalVisible}
        onClose={closeFilterModal}
        onApply={handleApplyFilters}
        initialFilters={currentAppliedFilters} 
      />
    </>
  );
};