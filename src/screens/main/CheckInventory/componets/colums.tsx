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
  favorites: string[]; // Thêm favorites
  toggleSelect: (id: string) => void;
  toggleFavorite: (id: string) => void; // Thêm toggleFavorite
  handleSort: (
    column:
      | 'inventoryCode'
      | 'time'
      | 'balanceDate'
      | 'actualQuantity'
      | 'totalDifference'
      | 'increaseDifference'
      | 'decreaseDifference'
      | 'star',
    mode: 'asc' | 'desc' | 'favoritesFirst' | 'none'
  ) => void;
  sortState: {
    inventoryCode: 'asc' | 'desc' | 'none';
    time: 'asc' | 'desc' | 'none';
    balanceDate: 'asc' | 'desc' | 'none';
    actualQuantity: 'desc' | 'asc' | 'none';
    totalDifference: 'desc' | 'asc' | 'none';
    increaseDifference: 'desc' | 'asc' | 'none';
    decreaseDifference: 'desc' | 'asc' | 'none';
    star: 'asc' | 'desc' | 'favoritesFirst' | 'none'; // Thêm star vào sortState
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
  // Logic cho cột Star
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

  // Logic cho cột inventoryCode
  const handleInventoryCodeSort = () => {
    if (sortState.inventoryCode === 'none') {
      handleSort('inventoryCode', 'asc');
    } else if (sortState.inventoryCode === 'asc') {
      handleSort('inventoryCode', 'desc');
    } else if (sortState.inventoryCode === 'desc') {
      handleSort('inventoryCode', 'none');
    }
  };

  // Logic cho cột time
  const handleTimeSort = () => {
    if (sortState.time === 'none') {
      handleSort('time', 'asc');
    } else if (sortState.time === 'asc') {
      handleSort('time', 'desc');
    } else if (sortState.time === 'desc') {
      handleSort('time', 'none');
    }
  };

  // Logic cho cột balanceDate
  const handleBalanceDateSort = () => {
    if (sortState.balanceDate === 'none') {
      handleSort('balanceDate', 'asc');
    } else if (sortState.balanceDate === 'asc') {
      handleSort('balanceDate', 'desc');
    } else if (sortState.balanceDate === 'desc') {
      handleSort('balanceDate', 'none');
    }
  };

  // Logic cho cột actualQuantity
  const handleActualQuantitySort = () => {
    if (sortState.actualQuantity === 'none') {
      handleSort('actualQuantity', 'desc');
    } else if (sortState.actualQuantity === 'desc') {
      handleSort('actualQuantity', 'asc');
    } else if (sortState.actualQuantity === 'asc') {
      handleSort('actualQuantity', 'none');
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
                if (!selected.includes(inv.id)) {
                  toggleSelect(inv.id);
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
      key: 'inventoryCode',
      title: (
        <TouchableOpacity onPress={handleInventoryCodeSort} className="flex-row items-center">
          <Text type="medium14" className="text-xs font-bold text-gray-700">
            Mã kiểm kho
          </Text>
          {sortState.inventoryCode !== 'none' && (
            <AntDesign
              name={sortState.inventoryCode === 'asc' ? 'arrowup' : 'arrowdown'}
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
    {
      key: 'balanceDate',
      title: (
        <TouchableOpacity onPress={handleBalanceDateSort} className="flex-row items-center">
          <Text type="medium14" className="text-xs font-bold text-gray-700">
            Ngày cân bằng
          </Text>
          {sortState.balanceDate !== 'none' && (
            <AntDesign
              name={sortState.balanceDate === 'asc' ? 'arrowup' : 'arrowdown'}
              size={16}
              color="#000"
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      ),
    },
    {
      key: 'actualQuantity',
      title: (
        <TouchableOpacity onPress={handleActualQuantitySort} className="flex-row items-center">
          <Text type="medium14" className="text-xs font-bold text-gray-700">
            Số lượng thực tế
          </Text>
          {sortState.actualQuantity !== 'none' && (
            <AntDesign
              name={sortState.actualQuantity === 'desc' ? 'arrowdown' : 'arrowup'}
              size={16}
              color="#000"
              style={{ marginLeft: 4 }}
            />
          )}
        </TouchableOpacity>
      ),
      render: (val: number) => val.toLocaleString(),
    },
  ];
};
