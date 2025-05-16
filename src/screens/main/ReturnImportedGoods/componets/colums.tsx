import React from 'react';
import { TouchableOpacity } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Text } from '@components/base/Text';
import { CheckBox } from '@components';
import { formatCurrency } from '@utils/helper';

type Column = {
  key: string;
  title: string | React.ReactNode;
  render?: (val: any, row?: any) => React.ReactNode;
};

type InventoryColumnsProps = {
  inventories: any[];
  selected: string[];
  favorites: string[];
  toggleSelect: (id: string) => void;
  toggleFavorite: (id: string) => void;
  handleSort: (
    column:
      | 'id'
      | 'orderCode'
      | 'status'
      | 'createdAt'
      | 'updatedAt'
      | 'supplierName'
      | 'total'
      | 'star',
    mode: 'asc' | 'desc' | 'favoritesFirst' | 'none'
  ) => void;
  sortState: {
    id: 'asc' | 'desc' | 'none';
    orderCode: 'asc' | 'desc' | 'none';
    status: 'asc' | 'desc' | 'none';
    createdAt: 'asc' | 'desc' | 'none';
    updatedAt: 'asc' | 'desc' | 'none';
    supplierName: 'asc' | 'desc' | 'none';
    total: 'desc' | 'asc' | 'none';
    star: 'asc' | 'desc' | 'favoritesFirst' | 'none';
  };
};

export const ColumnsReturnIMPGoods = ({
  inventories,
  selected,
  favorites,
  toggleSelect,
  toggleFavorite,
  handleSort,
  sortState,
}: InventoryColumnsProps): Column[] => {
  const getStarIcon = () => {
    if (sortState.star === 'favoritesFirst') return 'star';
    return 'staro';
  };

  const getStarColor = () => {
    return sortState.star === 'favoritesFirst' ? '#facc15' : '#9ca3af';
  };

  const handleStarPress = () => {
    if (sortState.star === 'favoritesFirst') {
      handleSort('star', 'none');
    } else {
      handleSort('star', 'favoritesFirst');
    }
  };

  const handleIdSort = () => {
    if (sortState.id === 'none') handleSort('id', 'asc');
    else if (sortState.id === 'asc') handleSort('id', 'desc');
    else handleSort('id', 'none');
  };

  const handleOrderCodeSort = () => {
    if (sortState.orderCode === 'none') handleSort('orderCode', 'asc');
    else if (sortState.orderCode === 'asc') handleSort('orderCode', 'desc');
    else handleSort('orderCode', 'none');
  };

  const handleStatusSort = () => {
    if (sortState.status === 'none') handleSort('status', 'asc');
    else if (sortState.status === 'asc') handleSort('status', 'desc');
    else handleSort('status', 'none');
  };

  const handleCreatedAtSort = () => {
    if (sortState.createdAt === 'none') handleSort('createdAt', 'asc');
    else if (sortState.createdAt === 'asc') handleSort('createdAt', 'desc');
    else handleSort('createdAt', 'none');
  };

  const handleUpdatedAtSort = () => {
    if (sortState.updatedAt === 'none') handleSort('updatedAt', 'asc');
    else if (sortState.updatedAt === 'asc') handleSort('updatedAt', 'desc');
    else handleSort('updatedAt', 'none');
  };

  const handleSupplierNameSort = () => {
    if (sortState.supplierName === 'none') handleSort('supplierName', 'asc');
    else if (sortState.supplierName === 'asc') handleSort('supplierName', 'desc');
    else handleSort('supplierName', 'none');
  };

  const handleTotalSort = () => {
    if (sortState.total === 'none') handleSort('total', 'desc');
    else if (sortState.total === 'desc') handleSort('total', 'asc');
    else handleSort('total', 'none');
  };

  return [
    {
      key: 'checkbox',
      title: (
        <CheckBox
          value={selected.length === inventories.length}
          onValueChange={() => {
            if (selected.length === inventories.length) {
              selected.forEach((id) => toggleSelect(id));
            } else {
              inventories.forEach((inv) => {
                if (!selected.includes(inv.id)) toggleSelect(inv.id);
              });
            }
          }}
        />
      ),
      render: (_: any, row: any) => (
        <CheckBox value={selected.includes(row.id)} onValueChange={() => toggleSelect(row.id)} />
      ),
    },
    {
      key: 'star',
      title: (
        <TouchableOpacity onPress={handleStarPress}>
          <AntDesign name={getStarIcon()} size={20} color={getStarColor()} />
        </TouchableOpacity>
      ),
      render: (_: any, row: any) => (
        <TouchableOpacity onPress={() => toggleFavorite(row.id)}>
          <AntDesign
            name={favorites.includes(row.id) ? 'star' : 'staro'}
            size={20}
            color={favorites.includes(row.id) ? '#facc15' : '#9ca3af'}
          />
        </TouchableOpacity>
      ),
    },
    {
      key: 'id',
      title: (
        <TouchableOpacity onPress={handleIdSort} className="flex-row items-center">
          <Text type="medium14" className="text-xs font-bold text-gray-700">
            Mã trả hàng nhập
          </Text>
          {sortState.id !== 'none' && (
            <AntDesign
              name={sortState.id === 'asc' ? 'caretup' : 'caretdown'}
              size={12}
              color="#9ca3af"
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      ),
      render: (val) => <Text type="medium14">{val || 'N/A'}</Text>,
    },

    {
      key: 'total',
      title: (
        <TouchableOpacity onPress={handleTotalSort} className="flex-row items-center">
          <Text type="medium14" className="text-xs font-bold text-gray-700">
            Tổng tiền
          </Text>
          {sortState.total !== 'none' && (
            <AntDesign
              name={sortState.total === 'asc' ? 'caretup' : 'caretdown'}
              size={12}
              color="#9ca3af"
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      ),
      render: (val) => <Text type="medium14">{formatCurrency(val || 0)}</Text>,
    },
  ];
};
