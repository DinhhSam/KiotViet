import React from 'react';
import { TouchableOpacity } from 'react-native';
import { Ionicons, MaterialCommunityIcons, AntDesign } from '@expo/vector-icons';
import { Block, TextField } from '@components';

interface CashLedgerHeaderProps {
  searchTerm: string;
  filterType: string;
  handleFilterPress: () => void;
  handleSearch: (text: string) => void;
  handleSearchTypePress: () => void;
  handleAddReceipt: () => void;
  handleAddPayment: () => void;
  handleMoreActions: () => void;
  handleExportPress: () => void; 
}

export const CashLedgerHeader: React.FC<CashLedgerHeaderProps> = ({
  searchTerm,
  filterType,
  handleFilterPress,
  handleSearch,
  handleSearchTypePress,
  handleAddReceipt,
  handleAddPayment,
  handleMoreActions,
  handleExportPress, 
}) => {
  return (
    <Block className="bg-white p-3 flex-row items-center gap-2 shadow-sm border-b border-gray-200">
      {/* Biểu tượng Lọc */}
      <TouchableOpacity onPress={handleFilterPress} className="p-2">
        <Ionicons name="filter" size={24} color="#6B7280" />
      </TouchableOpacity>

      {/* Dùng TextField */}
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
          containerClassName="border border-gray-300 rounded-md bg-white h-10 px-0"
          className="text-sm text-black font-inter_regular h-full py-0"
          inputAlignItems='center'
        />
      </Block>

      {/* Các nút hành động chỉ có icon */}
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
  );
};