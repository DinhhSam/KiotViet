import React from 'react';
import { TouchableOpacity } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Text } from '@components/base/Text';
import { CheckBox } from '@components';
import { Block } from '@components/base/Block';

type Column = {
  key: string;
  title: string | React.ReactNode;
  render?: (val: any, row?: any) => React.ReactNode;
};

type TableColumnsProps = {
  orders: any[];
  selected: string[];
  favorites: string[];
  toggleSelect: (id: string) => void;
  toggleFavorite: (id: string) => void;
  handleSort: (
    column:
      | 'id'
      | 'time'
      | 'status'
      | 'branchId'
      | 'staffId'
      | 'noted'
      | 'updatedAt'
      | 'total'
      | 'paymentMethod'
      | 'discount'
      | 'createdBy'
      | 'updatedBy'
      | 'favorites',
    mode: 'asc' | 'desc' | 'favoritesFirst' | 'none'
  ) => void;
  sortState: {
    id: 'asc' | 'desc' | 'none';
    time: 'asc' | 'desc' | 'none';
    status: 'asc' | 'desc' | 'none';
    branchId: 'asc' | 'desc' | 'none';
    staffId: 'asc' | 'desc' | 'none';
    noted: 'asc' | 'desc' | 'none';
    updatedAt: 'asc' | 'desc' | 'none';
    total: 'asc' | 'desc' | 'none';
    paymentMethod: 'asc' | 'desc' | 'none';
    discount: 'asc' | 'desc' | 'none';
    createdBy: 'asc' | 'desc' | 'none';
    updatedBy: 'asc' | 'desc' | 'none';
    favorites: 'asc' | 'desc' | 'favoritesFirst' | 'none';
  };
};

export const TableColumns = ({
  orders,
  selected,
  favorites,
  toggleSelect,
  toggleFavorite,
  handleSort,
  sortState,
}: TableColumnsProps): Column[] => {
  const formatDate = (date: any) => {
    if (!date || Object.keys(date).length === 0) return '--';
    if (date.seconds) {
      return new Date(date.seconds * 1000).toLocaleString();
    }
    return typeof date.toDate === 'function'
      ? date.toDate().toLocaleString()
      : new Date(date).toLocaleString();
  };

  const formatDiscount = (discount: { type: string; value: number } | undefined) => {
    if (!discount) return '--';
    return `${discount.value}${discount.type === 'percent' ? '%' : ' VND'}`;
  };

  const getFavoritesIcon = () => {
    if (sortState.favorites === 'asc') return 'arrowup';
    if (sortState.favorites === 'desc') return 'arrowdown';
    if (sortState.favorites === 'favoritesFirst') return 'star';
    return 'staro';
  };

  const getFavoritesColor = () => {
    if (
      sortState.favorites === 'asc' ||
      sortState.favorites === 'desc' ||
      sortState.favorites === 'favoritesFirst'
    ) {
      return '#facc15';
    }
    return 'gray';
  };

  const handleFavoritesPress = () => {
    if (sortState.favorites === 'none') {
      handleSort('favorites', 'asc');
    } else if (sortState.favorites === 'asc') {
      handleSort('favorites', 'desc');
    } else if (sortState.favorites === 'desc') {
      handleSort('favorites', 'favoritesFirst');
    } else {
      handleSort('favorites', 'none');
    }
  };

  const createSortHandler = (column: keyof typeof sortState) => () => {
    if (sortState[column] === 'none') {
      handleSort(column, 'asc');
    } else if (sortState[column] === 'asc') {
      handleSort(column, 'desc');
    } else {
      handleSort(column, 'none');
    }
  };

  return [
    {
      key: 'checkbox',
      title: (
        <Block className="flex-row items-center">
          <CheckBox
            value={selected.length === orders.length && orders.length > 0}
            onValueChange={() => {
              if (selected.length === orders.length) {
                selected.forEach((id) => toggleSelect(id));
              } else {
                orders.forEach((p) => {
                  if (!selected.includes(p.id)) {
                    toggleSelect(p.id);
                  }
                });
              }
            }}
          />
          {selected.length > 0 && (
            <Text type="regular12" className="ml-2 text-gray-600">
              {selected.length}/{orders.length}
            </Text>
          )}
        </Block>
      ),
      render: (_: any, row: any) => (
        <CheckBox value={selected.includes(row.id)} onValueChange={() => toggleSelect(row.id)} />
      ),
    },
    {
      key: 'favorites',
      title: (
        <TouchableOpacity onPress={handleFavoritesPress}>
          <AntDesign name={getFavoritesIcon()} size={20} color={getFavoritesColor()} />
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
        <TouchableOpacity onPress={createSortHandler('id')} className="flex-row items-center">
          <Text type="medium14" className="text-xs font-bold text-gray-700">
            Mã hóa đơn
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
      render: (value: string) => <Text type="regular12">{value || 'N/A'}</Text>,
    },
    {
      key: 'time',
      title: (
        <TouchableOpacity onPress={createSortHandler('time')} className="flex-row items-center">
          <Text type="medium14" className="text-xs font-bold text-gray-700">
            Thời gian
          </Text>
          {sortState.time !== 'none' && (
            <AntDesign
              name={sortState.time === 'asc' ? 'arrowup' : 'arrowdown'}
              size={16}
              color="#000"
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      ),
      render: (value: string) => <Text type="regular12">{value || '--'}</Text>,
    },
  ];
};
