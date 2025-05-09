import React, { useState, useEffect, useMemo } from 'react';
import { Block, Text } from '@components';
import { Table } from '@components';
import { TableColumns } from './components/colums';
import ProductHeader from './components/ProductHeader';
import ProductDetail from './components/renderRowDetail';
import ReceiptService from 'firebase/service/receiptService';
import { useAppSelector } from '@hooks';

export const Order = () => {
  const authState = useAppSelector((state) => state.root?.auth);
  const branchId = authState?.user?.branch;
  const [selected, setSelected] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [sortState, setSortState] = useState({
    id: 'none',
    time: 'none',
    customer: 'none',
    status: 'none',
  });
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!branchId) {
        setError('Không tìm thấy branchId trong thông tin người dùng');
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const data = await ReceiptService.getAllReceipts(branchId);
        console.log('Dữ liệu từ getAllReceipts:', JSON.stringify(data, null, 2));

        // Ánh xạ dữ liệu từ BE, giữ nguyên cấu trúc cần thiết
        const mappedOrders = data.map((receipt) => ({
          id: receipt.id || 'N/A',
          time: receipt.createdAt ? new Date(receipt.createdAt.toDate()).toLocaleString() : 'N/A',
          customer: receipt.customerId || 'Khách hàng không xác định', // Hiển thị customerId
          status: receipt.status || 'Không xác định',
          branchId: receipt.branchId || 'Không xác định',
          staffId: receipt.staffId || 'Không xác định',
          chanelId: receipt.chanelId || 'Không xác định',
          paymentInfo: receipt.paymentInfo || {},
          noted: receipt.noted || '',
          createdAt: receipt.createdAt,
          updatedAt: receipt.updatedAt,
          returnedAt: receipt.returnedAt,
          items: receipt.items || [], // Truyền nguyên items
        }));

        setOrders(mappedOrders);
      } catch (err) {
        setError('Lỗi khi lấy dữ liệu hóa đơn: ' + (err as Error).message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [branchId]);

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
      updatedOrders.sort((a, b) => b.status.localeCompare(a.status));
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
      updatedOrders.sort((a, b) => b.id.localeCompare(a.id));
    }

    if (sortState.time === 'asc') {
      updatedOrders.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());
    } else if (sortState.time === 'desc') {
      updatedOrders.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
    }

    if (sortState.customer === 'asc') {
      updatedOrders.sort((a, b) => a.customer.localeCompare(b.customer));
    } else if (sortState.customer === 'desc') {
      updatedOrders.sort((a, b) => b.customer.localeCompare(a.customer));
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

  if (loading) {
    return (
      <Block className="flex-1 items-center justify-center">
        <Text type="medium14">Đang tải dữ liệu...</Text>
      </Block>
    );
  }

  if (error) {
    return (
      <Block className="flex-1 items-center justify-center">
        <Text type="medium14" className="text-red-500">
          {error}
        </Text>
      </Block>
    );
  }

  if (sortedOrders.length === 0) {
    return (
      <Block className="flex-1 items-center justify-center">
        <Text type="medium14" className="text-gray-600">
          Không có dữ liệu hóa đơn để hiển thị.
        </Text>
      </Block>
    );
  }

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
