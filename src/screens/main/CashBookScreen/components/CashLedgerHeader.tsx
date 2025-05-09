import React, { useState } from 'react';
import { TouchableOpacity, Alert, Modal } from 'react-native';
import { Ionicons, MaterialCommunityIcons, AntDesign } from '@expo/vector-icons';
import { Block, TextField } from '@components';
import TransactionService from '../../../../firebase/service/transactionService';
import FeatureInProgress from '@components/common/FeatureInProgress';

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
}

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
}) => {
  const [isSearching, setIsSearching] = useState(false);
  const [showFeatureNotice, setShowFeatureNotice] = useState(false);

  const handleSearchById = async () => {
    if (!searchTerm.trim()) return;

    setIsSearching(true);
    try {
      const transaction = await TransactionService.searchTransactionById(searchTerm.trim(), branchId);
      if (transaction && onSearchResult) {
        onSearchResult(transaction);
      }
    } catch (error) {
      console.error('Lỗi khi tìm kiếm giao dịch:', error);
      Alert.alert('Lỗi', 'Không thể tìm kiếm giao dịch. Vui lòng thử lại.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleFilterPress = () => {
    setShowFeatureNotice(true);
  };

  const handleCloseFeatureNotice = () => {
    setShowFeatureNotice(false);
  };

  return (
    <>
      <Block className="bg-white p-3 flex-row items-center gap-2 shadow-sm border-b border-gray-200">
        <TouchableOpacity onPress={handleFilterPress} className="p-2">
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
            inputAlignItems="center"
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

      {/* Modal toàn màn hình */}
      <Modal visible={showFeatureNotice} transparent animationType="fade">
        <FeatureInProgress onClose={handleCloseFeatureNotice} />
      </Modal>
    </>
  );
};
