import React from 'react';
import { TouchableOpacity } from 'react-native';
import { AntDesign } from '@expo/vector-icons';
import { CheckBox, Text } from '@components';
import { colors } from '@themes';
import { Column, Transaction } from '../types'; 

interface ColumnDefinitionProps {
  selected: string[];
  favorites: string[];
  transactions: Transaction[];
  toggleSelectAll: () => void;
  toggleSelect: (id: string) => void;
  toggleFavorite: (id: string) => void;

}


export const getAllPossibleColumns = ({
  selected,
  favorites,
  transactions,
  toggleSelectAll,
  toggleSelect,
  toggleFavorite,
  // handleSort,
}: ColumnDefinitionProps): Column[] => {
  return [
    {
      key: 'checkbox',
      title: <CheckBox value={transactions.length > 0 && selected.length === transactions.length} onValueChange={toggleSelectAll} showLabel={false} />,
      render: (_, row) => {
        if (!row) return null;
        return <CheckBox value={selected.includes(row.id)} onValueChange={() => toggleSelect(row.id)} showLabel={false} />;
      },
      width: 40,
    },
    {
      key: 'star',
      title: <TouchableOpacity onPress={() => console.log('Sort fav')}><AntDesign name="staro" size={18} color={colors.black} /></TouchableOpacity>,
      render: (_, row) => {
        if (!row) return null;
        return (
          <TouchableOpacity onPress={() => toggleFavorite(row.id)}>
            <AntDesign name={favorites.includes(row.id) ? 'star' : 'staro'} size={18} color={favorites.includes(row.id) ? '#facc15' : colors.black} />
          </TouchableOpacity>
        );
      },
      width: 10,
    },

    {
      key: 'voucherCode', 
      title: 'Mã phiếu', 
      width: 120,
    },
    { key: 'time', title: 'Thời gian', width: 150 },
    { key: 'createdTime', title: 'Thời gian tạo' },
    { key: 'creator', title: 'Người tạo' },
    { key: 'employee', title: 'Nhân viên' },
    { key: 'branch', title: 'Chi nhánh' },
    { key: 'transactionType', title: 'Loại thu chi' },
    { key: 'accountName', title: 'Tên tài khoản' },
    { key: 'accountNumber', title: 'Số tài khoản' },
    { key: 'partnerCode', title: 'Mã người nộp/nhận' },
    { key: 'partner', title: 'Người nộp/nhận' },
    { key: 'phone', title: 'Số điện thoại' },
    { key: 'address', title: 'Địa chỉ' },
    { key: 'amount', title: 'Giá trị', render: (val) => val?.toLocaleString() },
    { key: 'transferContent', title: 'Nội dung chuyển khoản' },
    { key: 'notes', title: 'Ghi chú' },
    { key: 'ledgerType', title: 'Loại sổ quỹ' },
    { key: 'status', title: 'Trạng thái' },
  ];
};