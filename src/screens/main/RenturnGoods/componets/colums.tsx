import React from 'react';
import { TouchableOpacity } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Text } from '@components/base/Text';
import { CheckBox } from '@components';
import { Receipt } from 'firebase/types/receipt';
import { Timestamp } from '@react-native-firebase/firestore';

type Column = {
  key: string;
  title: string | React.ReactNode;
  render?: (val: any, row?: Receipt) => React.ReactNode;
};

type InventoryColumnsProps = {
  inventories: Receipt[];
  selected: string[];
  favorites: string[];
  toggleSelect: (id: string) => void;
  toggleFavorite: (id: string) => void;
  handleSort: (
    column: 'id' | 'staffId' | 'createdAt' | 'total' | 'status' | 'star',
    mode: 'asc' | 'desc' | 'favoritesFirst' | 'none'
  ) => void;
  sortState: {
    id: 'asc' | 'desc' | 'none';
    staffId: 'asc' | 'desc' | 'none';
    createdAt: 'asc' | 'desc' | 'none';
    total: 'desc' | 'asc' | 'none';
    status: 'asc' | 'desc' | 'none';
    star: 'asc' | 'desc' | 'favoritesFirst' | 'none';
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
    if (sortState.star === 'asc') {
      return 'arrowup';
    } else if (sortState.star === 'desc') {
      return 'arrowdown';
    } else if (sortState.star === 'favoritesFirst') {
      return 'star';
    }
    return 'staro';
  };

  const getStarColor = () => {
    if (
      sortState.star === 'asc' ||
      sortState.star === 'desc' ||
      sortState.star === 'favoritesFirst'
    ) {
      return '#facc15';
    }
    return 'gray';
  };

  const handleStarPress = () => {
    if (sortState.star === 'none') {
      handleSort('star', 'asc');
    } else if (sortState.star === 'asc') {
      handleSort('star', 'desc');
    } else if (sortState.star === 'desc') {
      handleSort('star', 'favoritesFirst');
    } else if (sortState.star === 'favoritesFirst') {
      handleSort('star', 'none');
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

  const handleStaffIdSort = () => {
    if (sortState.staffId === 'none') {
      handleSort('staffId', 'asc');
    } else if (sortState.staffId === 'asc') {
      handleSort('staffId', 'desc');
    } else if (sortState.staffId === 'desc') {
      handleSort('staffId', 'none');
    }
  };

  const handleCreatedAtSort = () => {
    if (sortState.createdAt === 'none') {
      handleSort('createdAt', 'asc');
    } else if (sortState.createdAt === 'asc') {
      handleSort('createdAt', 'desc');
    } else if (sortState.createdAt === 'desc') {
      handleSort('createdAt', 'none');
    }
  };

  const handleTotalSort = () => {
    if (sortState.total === 'none') {
      handleSort('total', 'asc');
    } else if (sortState.total === 'asc') {
      handleSort('total', 'desc');
    } else if (sortState.total === 'desc') {
      handleSort('total', 'none');
    }
  };

  const handleStatusSort = () => {
    if (sortState.status === 'none') {
      handleSort('status', 'asc');
    } else if (sortState.status === 'asc') {
      handleSort('status', 'desc');
    } else if (sortState.status === 'desc') {
      handleSort('status', 'none');
    }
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
                if (!selected.includes(inv.id || '')) {
                  toggleSelect(inv.id || '');
                }
              });
            }
          }}
        />
      ),
      render: (_: any, row: Receipt) => (
        <CheckBox
          value={selected.includes(row.id || '')}
          onValueChange={() => toggleSelect(row.id || '')}
        />
      ),
    },
    {
      key: 'star',
      title: (
        <TouchableOpacity onPress={handleStarPress}>
          <AntDesign name={getStarIcon()} size={20} color={getStarColor()} />
        </TouchableOpacity>
      ),
      render: (_: any, row: Receipt) => (
        <TouchableOpacity onPress={() => toggleFavorite(row.id || '')}>
          <AntDesign
            name={favorites.includes(row.id || '') ? 'star' : 'staro'}
            size={20}
            color={favorites.includes(row.id || '') ? '#facc15' : 'gray'}
          />
        </TouchableOpacity>
      ),
    },
    {
      key: 'id',
      title: (
        <TouchableOpacity onPress={handleIdSort} className="flex-row items-center">
          <Text type="medium14" className="text-xs font-bold text-gray-700">
            Mã trả hàng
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
      render: (_: any, row: Receipt) => (
        <Text type="medium14" className="text-xs text-gray-800">
          {row.id || 'N/A'}
        </Text>
      ),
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
              name={sortState.total === 'asc' ? 'arrowup' : 'arrowdown'}
              size={16}
              color="#000"
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      ),
      render: (_: any, row: Receipt) => (
        <Text type="medium14" className="text-xs text-gray-800">
          {(row.paymentInfo?.total || 0).toLocaleString()} VND
        </Text>
      ),
    },
  ];
};
