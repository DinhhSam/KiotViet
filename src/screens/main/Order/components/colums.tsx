import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Text } from '@components/base/Text';
import { CheckBox } from '@components';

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
    column: 'id' | 'time' | 'customer' | 'status',
    mode: 'asc' | 'desc' | 'favoritesFirst' | 'none'
  ) => void;
  sortState: {
    id: 'asc' | 'desc' | 'none';
    time: 'asc' | 'desc' | 'none';
    customer: 'asc' | 'desc' | 'none';
    status: 'asc' | 'desc' | 'favoritesFirst' | 'none';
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
  const getStatusIcon = () => {
    if (sortState.status === 'asc') {
      return 'arrowup';
    } else if (sortState.status === 'desc') {
      return 'arrowdown';
    } else if (sortState.status === 'favoritesFirst') {
      return 'star';
    }
    return 'staro';
  };

  const getStatusColor = () => {
    if (
      sortState.status === 'asc' ||
      sortState.status === 'desc' ||
      sortState.status === 'favoritesFirst'
    ) {
      return '#facc15';
    }
    return 'gray';
  };

  const handleStatusPress = () => {
    if (sortState.status === 'none') {
      handleSort('status', 'asc');
    } else if (sortState.status === 'asc') {
      handleSort('status', 'desc');
    } else if (sortState.status === 'desc') {
      handleSort('status', 'favoritesFirst');
    } else if (sortState.status === 'favoritesFirst') {
      handleSort('status', 'none');
    }
  };

  const handleIdSort = () => {
    if (sortState.id === 'none') {
      handleSort('id', 'asc');
    } else if (sortState.id === 'asc') {
      handleSort('id', 'desc');
    } else if (sortState.id === 'desc') {
      handleSort('id', 'none');
    }
  };

  const handleTimeSort = () => {
    if (sortState.time === 'none') {
      handleSort('time', 'asc');
    } else if (sortState.time === 'asc') {
      handleSort('time', 'desc');
    } else if (sortState.time === 'desc') {
      handleSort('time', 'none');
    }
  };

  const handleCustomerSort = () => {
    if (sortState.customer === 'none') {
      handleSort('customer', 'asc');
    } else if (sortState.customer === 'asc') {
      handleSort('customer', 'desc');
    } else if (sortState.customer === 'desc') {
      handleSort('customer', 'none');
    }
  };

  return [
    {
      key: 'checkbox',
      title: (
        <CheckBox
          value={selected.length === orders.length}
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
      ),
      render: (_: any, row: any) => (
        <CheckBox value={selected.includes(row.id)} onValueChange={() => toggleSelect(row.id)} />
      ),
    },
    {
      key: 'status',
      title: (
        <TouchableOpacity onPress={handleStatusPress}>
          <AntDesign name={getStatusIcon()} size={20} color={getStatusColor()} />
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
    },
    {
      key: 'time',
      title: (
        <TouchableOpacity onPress={handleTimeSort} className="flex-row items-center">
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
    },
  ];
};
