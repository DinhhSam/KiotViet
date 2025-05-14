import React, { useState, useEffect, useMemo } from 'react';
import { Alert } from 'react-native'; // Thêm Alert từ react-native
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
  const [originalOrders, setOriginalOrders] = useState<any[]>([]); // Lưu trữ danh sách gốc
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<
    Partial<{
      createdFromDate: Date | null;
      createdToDate: Date | null;
      selectedType: string;
      selectedStock: string;
      selectedBrands: string[];
      selectedDirectSale: string;
      selectedCreatedTime: string;
      selectedPresetTime: string;
      selectedOutOfStockTimeMode: string;
      selectedPresetOutOfStockTime: string;
      outOfStockFromDate: Date | null;
      outOfStockToDate: Date | null;
      selectedSalesChannel: string;
      selectedDisplayOption: string;
      selectedSource: string;
      selectedSales: string;
      selectedBrand: string;
      selectedPaymentMethod: string;
      selectedPriceList: string;
      status: string | undefined;
      createdBy: string | undefined;
      staffId: string | undefined;
      chanelId: string | undefined;
      paymentMethod: string | undefined;
      searchQuery: string;
    }>
  >({});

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

        const mappedOrders = data.map((receipt) => {
          const createdAt = receipt.createdAt;

          // 🟢 Kiểm tra nếu là kiểu Timestamp của Firebase thì gọi toDate(), không thì chuyển đổi bình thường
          const formattedTime =
            createdAt && createdAt.toDate
              ? createdAt.toDate().toLocaleString()
              : createdAt instanceof Date
                ? createdAt.toLocaleString()
                : new Date(createdAt).toLocaleString();

          return {
            id: receipt.id || 'N/A',
            time: formattedTime,
            customer: receipt.customerId || 'Khách hàng không xác định',
            status: receipt.status || 'Không xác định',
            branchId: receipt.branchId || 'Không xác định',
            staffId: receipt.staffId || 'Không xác định',
            chanelId: receipt.chanelId || 'Không xác định',
            paymentInfo: receipt.paymentInfo || {},
            noted: receipt.noted || '',
            createdAt: formattedTime,
            updatedAt: receipt.updatedAt,
            returnedAt: receipt.returnedAt,
            items: receipt.items || [],
          };
        });

        setOrders(mappedOrders);
        setOriginalOrders(mappedOrders); // Lưu trữ danh sách gốc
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

  const applyFilters = (newFilters: Partial<typeof filters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const filteredOrders = useMemo(() => {
    let updatedOrders = [...orders];

    // Lọc theo searchQuery (từ ProductHeader)
    if (filters.searchQuery) {
      updatedOrders = updatedOrders.filter((order) =>
        order.id.toLowerCase().includes(filters.searchQuery!.toLowerCase())
      );
    }

    // Lọc theo status
    if (filters.status) {
      updatedOrders = updatedOrders.filter((order) => order.status === filters.status);
    }

    // Lọc theo createdAt
    if (filters.createdFromDate && filters.createdToDate) {
      updatedOrders = updatedOrders.filter((order) => {
        const orderDate = order.createdAt ? new Date(order.createdAt.toDate()) : null;
        return (
          orderDate && orderDate >= filters.createdFromDate! && orderDate <= filters.createdToDate!
        );
      });
    } else if (filters.createdFromDate) {
      updatedOrders = updatedOrders.filter((order) => {
        const orderDate = order.createdAt ? new Date(order.createdAt.toDate()) : null;
        return orderDate && orderDate >= filters.createdFromDate!;
      });
    } else if (filters.createdToDate) {
      updatedOrders = updatedOrders.filter((order) => {
        const orderDate = order.createdAt ? new Date(order.createdAt.toDate()) : null;
        return orderDate && orderDate <= filters.createdToDate!;
      });
    }

    // Lọc theo staffId (Người bán)
    if (filters.staffId) {
      updatedOrders = updatedOrders.filter((order) => order.staffId === filters.staffId);
    }

    // Lọc theo chanelId (Kênh bán)
    if (filters.chanelId) {
      updatedOrders = updatedOrders.filter((order) => order.chanelId === filters.chanelId);
    }

    // Lọc theo paymentMethod
    if (filters.paymentMethod) {
      updatedOrders = updatedOrders.filter(
        (order) => order.paymentInfo?.paymentMethod === filters.paymentMethod
      );
    }

    return updatedOrders;
  }, [orders, filters]);

  const sortedOrders = useMemo(() => {
    let updatedOrders = [...filteredOrders].filter(
      (item) => item !== undefined && item.id !== undefined
    );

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
  }, [sortState, favorites, filteredOrders]);

  // Dữ liệu hiển thị trên giao diện
  const displayOrders = useMemo(() => {
    if (sortedOrders.length === 0 && Object.keys(filters).length > 0) {
      // Hiển thị alert nếu không tìm thấy dữ liệu sau khi lọc
      Alert.alert(
        'Không tìm thấy dữ liệu',
        'Không có hóa đơn nào khớp với bộ lọc của bạn. Vui lòng thử lại với điều kiện khác.',
        [{ text: 'OK', onPress: () => {} }]
      );
      // Trả về danh sách gốc nếu không tìm thấy dữ liệu
      return originalOrders;
    }
    return sortedOrders;
  }, [sortedOrders, originalOrders, filters]);

  const columns = TableColumns({
    orders: displayOrders,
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

  return (
    <Block className="flex-1 bg-white">
      <Block className="mt-2 flex-1">
        <ProductHeader
          branchId={branchId}
          products={displayOrders}
          setProducts={setOrders}
          applyFilters={applyFilters}
        />
        <Table
          columns={columns}
          data={displayOrders}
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
