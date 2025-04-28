import React, { useState, useMemo } from 'react';
import { Block, Table } from '@components';
import { TableColumns } from './components/colums';
import ProductHeader from './components/ProductHeader';
import ProductDetail from './components/renderRowDetail';

// Hàm tạo dữ liệu đơn hàng mẫu
const generateOrders = (count: number) => {
  const orders = [];
  for (let i = 100; i <= count; i++) {
    orders.push({
      id: `HD2450${i}`,
      time: `15/03/2025 15:${i < 10 ? '0' + i : i}`,
      customer: `KH00500${i} - Hoa Long Chu The Sinh`,
      paymentMethod: 'Bằng giá chung',
      orderCode: '',
      status: 'Hoàn thành',
      branch: 'THANH TRUNG',
      seller: 'Thanh Trung',
      creator: 'Thanh Trung',
      channel: 'Bán trực tiếp',
      // Thêm các trường mới
      products: [
        { id: 'SP125115164', name: 'VUA DIET NHEN EXATIN 15SC 240ML', quantity: 2 },
        { id: 'SP003984', name: 'AKULAGOLD 260EW 450ML NAKA', quantity: 2 },
      ],
      totalQuantity: 4,
      totalAmount: 550000,
      discount: 0,
      amountDue: 550000,
      amountPaid: 550000,
    });
  }
  return orders;
};

// Tạo orders ban đầu với 881 đơn hàng (như trong hình)
let initialOrders = generateOrders(881);

export const Order = () => {
  const [selected, setSelected] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [sortState, setSortState] = useState({
    id: 'none',
    time: 'none',
    customer: 'none',
    status: 'none',
  });
  const [orders, setOrders] = useState(initialOrders);

  const toggleSelect = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleSort = (
    column: 'id' | 'time' | 'customer' | 'status',
    mode: 'asc' | 'desc' | 'favoritesFirst' | 'none'
  ) => {
    setSortState((prev) => ({
      id: column === 'id' ? mode : 'none',
      time: column === 'time' ? mode : 'none',
      customer: column === 'customer' ? mode : 'none',
      status: column === 'status' ? mode : 'none',
    }));
  };

  const sortedOrders = useMemo(() => {
    let updatedOrders = [...orders].filter((item) => item !== undefined && item.id !== undefined);

    if (sortState.status === 'asc') {
      updatedOrders.sort((a, b) => a.status.localeCompare(b.status));
    } else if (sortState.status === 'desc') {
      updatedOrders.sort((a, b) => b.status.localeCompare(b.status));
    } else if (sortState.status === 'favoritesFirst') {
      updatedOrders.sort((a, b) => {
        const aIsFavorite = favorites.includes(a.id) ? -1 : 1;
        const bIsFavorite = favorites.includes(b.id) ? -1 : 1;
        return aIsFavorite - bIsFavorite;
      });
    }

    if (sortState.id === 'asc') {
      updatedOrders.sort((a, b) => a.id.localeCompare(b.id));
    } else if (sortState.id === 'desc') {
      updatedOrders.sort((a, b) => b.id.localeCompare(b.id));
    }

    if (sortState.time === 'asc') {
      updatedOrders.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());
    } else if (sortState.time === 'desc') {
      updatedOrders.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
    }

    if (sortState.customer === 'asc') {
      updatedOrders.sort((a, b) => a.customer.localeCompare(b.customer));
    } else if (sortState.customer === 'desc') {
      updatedOrders.sort((a, b) => b.customer.localeCompare(b.customer));
    }

    return updatedOrders;
  }, [sortState, favorites, orders]);

  const columns = TableColumns({
    orders: sortedOrders,
    selected,
    favorites,
    toggleSelect,
    toggleFavorite,
    handleSort,
    sortState,
  });

  const renderRowDetail = (row: any) => {
    return <ProductDetail row={row} />;
  };

  return (
    <Block className="flex-1 bg-white">
      <Block className="mt-2 flex-1">
        <ProductHeader products={sortedOrders} setProducts={setOrders} />
        <Table
          columns={columns}
          data={sortedOrders}
          containerClassName="px-2"
          headerRowClassName="bg-blue-100 border-b border-gray-300 py-2"
          headerCellClassName="text-xs font-bold text-gray-700 px-2"
          rowClassName="border-b border-gray-200 py-2"
          cellClassName="text-xs text-gray-800 px-2"
          itemsPerPage={20}
          renderRowDetail={renderRowDetail}
        />
      </Block>
    </Block>
  );
};

export default Order;
