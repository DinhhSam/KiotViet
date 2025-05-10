import React from 'react';
import { TouchableOpacity } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Text } from '@components/base/Text';
import { CheckBox } from '@components';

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
      | 'stockBefore'
      | 'stockAfter'
      | 'discrepancy'
      | 'star'
      | 'createdAt'
      | 'updatedAt'
      | 'increaseDiscrepancy'
      | 'decreaseDiscrepancy'
      | 'totalActual',
    mode: 'asc' | 'desc' | 'favoritesFirst' | 'none'
  ) => void;
  sortState: {
    id: 'asc' | 'desc' | 'none';
    stockBefore: 'asc' | 'desc' | 'none';
    stockAfter: 'asc' | 'desc' | 'none';
    discrepancy: 'asc' | 'desc' | 'none';
    star: 'asc' | 'desc' | 'favoritesFirst' | 'none';
    createdAt: 'asc' | 'desc' | 'none';
    updatedAt: 'asc' | 'desc' | 'none';
    increaseDiscrepancy: 'asc' | 'desc' | 'none';
    decreaseDiscrepancy: 'asc' | 'desc' | 'none';
    totalActual: 'asc' | 'desc' | 'none';
  };
};

export const InventoryColumns = ({
  inventories,
  selected,
  favorites,
  toggleSelect,
  toggleFavorite,
  handleSort,
  sortState,
}: InventoryColumnsProps): Column[] => {
  const getStarIcon = () => {
    if (sortState.star === 'asc') return 'arrowup';
    if (sortState.star === 'desc') return 'arrowdown';
    if (sortState.star === 'favoritesFirst') return 'star';
    return 'staro';
  };

  const getStarColor = () => {
    if (
      sortState.star === 'asc' ||
      sortState.star === 'desc' ||
      sortState.star === 'favoritesFirst'
    )
      return '#facc15';
    return 'gray';
  };

  const handleStarPress = () => {
    handleSort(
      'star',
      sortState.star === 'none'
        ? 'asc'
        : sortState.star === 'asc'
          ? 'desc'
          : sortState.star === 'desc'
            ? 'favoritesFirst'
            : 'none'
    );
  };

  const handleIdSort = () => {
    handleSort('id', sortState.id === 'none' ? 'asc' : sortState.id === 'asc' ? 'desc' : 'none');
  };

  const handleStockBeforeSort = () => {
    handleSort(
      'stockBefore',
      sortState.stockBefore === 'none' ? 'asc' : sortState.stockBefore === 'asc' ? 'desc' : 'none'
    );
  };

  const handleStockAfterSort = () => {
    handleSort(
      'stockAfter',
      sortState.stockAfter === 'none' ? 'asc' : sortState.stockAfter === 'asc' ? 'desc' : 'none'
    );
  };

  const handleDiscrepancySort = () => {
    handleSort(
      'discrepancy',
      sortState.discrepancy === 'none' ? 'asc' : sortState.discrepancy === 'asc' ? 'desc' : 'none'
    );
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
              inventories.forEach((inv) => !selected.includes(inv.id) && toggleSelect(inv.id));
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
            color={favorites.includes(row.id) ? '#facc15' : 'gray'}
          />
        </TouchableOpacity>
      ),
    },
    {
      key: 'id',
      title: (
        <TouchableOpacity onPress={handleIdSort} className="flex-row items-center">
          <Text type="medium14" className="text-xs font-bold text-gray-700">
            Mã kiểm kho
          </Text>
          {sortState.id !== 'none' && (
            <AntDesign
              name={sortState.id === 'asc' ? 'arrowup' : 'arrowdown'}
              size={16}
              color="#000"
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      ),
      render: (_: any, row: any) => (
        <Text type="medium12" className="text-xs text-gray-800">
          {row.id || 'N/A'}
        </Text>
      ),
    },

    {
      key: 'stockBefore',
      title: (
        <TouchableOpacity onPress={handleStockBeforeSort} className="flex-row items-center">
          <Text type="medium14" className="text-xs font-bold text-gray-700">
            Tồn trước
          </Text>
          {sortState.stockBefore !== 'none' && (
            <AntDesign
              name={sortState.stockBefore === 'asc' ? 'arrowup' : 'arrowdown'}
              size={16}
              color="#000"
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      ),
      render: (_: any, row: any) => (
        <Text type="medium12" className="text-xs text-gray-800">
          {row.stockBefore || 'N/A'}
        </Text>
      ),
    },
    {
      key: 'stockAfter',
      title: (
        <TouchableOpacity onPress={handleStockAfterSort} className="flex-row items-center">
          <Text type="medium14" className="text-xs font-bold text-gray-700">
            Thực tế
          </Text>
          {sortState.stockAfter !== 'none' && (
            <AntDesign
              name={sortState.stockAfter === 'asc' ? 'arrowup' : 'arrowdown'}
              size={16}
              color="#000"
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      ),
      render: (_: any, row: any) => (
        <Text type="medium12" className="text-xs text-gray-800">
          {row.stockAfter || 'N/A'}
        </Text>
      ),
    },
    {
      key: 'discrepancy',
      title: (
        <TouchableOpacity onPress={handleDiscrepancySort} className="flex-row items-center">
          <Text type="medium14" className="text-xs font-bold text-gray-700">
            Chênh lệch
          </Text>
          {sortState.discrepancy !== 'none' && (
            <AntDesign
              name={sortState.discrepancy === 'asc' ? 'arrowup' : 'arrowdown'}
              size={16}
              color="#000"
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      ),
      render: (_: any, row: any) => (
        <Text type="medium12" className="text-xs text-gray-800">
          {row.discrepancy || 'N/A'}
        </Text>
      ),
    },
  ];
};
