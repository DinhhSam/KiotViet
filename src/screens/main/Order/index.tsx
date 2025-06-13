import React, { useState, useEffect, useMemo } from 'react';
import { Alert } from 'react-native';
import { Block, Text } from '@components';
import { Table } from '@components';
import { TableColumns } from './components/colums';
import ProductHeader from './components/ProductHeader';
import ProductDetail from './components/renderRowDetail';
import ReceiptService from 'firebase/service/receiptService';
import { useAppSelector } from '@hooks';
import firestore from '@react-native-firebase/firestore';
import COLLECTIONS from 'firebase/collectionNames';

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
    branchId: 'none',
    staffId: 'none',
    chanelId: 'none',
    chanelName: 'none',
    noted: 'none',
    updatedAt: 'none',
    returnedAt: 'none',
    total: 'none',
    paymentMethod: 'none',
    discount: 'none',
    createdBy: 'none',
    updatedBy: 'none',
    favorites: 'none',
  });
  const [orders, setOrders] = useState<any[]>([]);
  const [originalOrders, setOriginalOrders] = useState<any[]>([]);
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

  const fetchOrders = () => {
    if (!branchId) {
      setError('Không tìm thấy branchId trong thông tin người dùng');
      setLoading(false);
      return;
    }

    setLoading(true);
    const receiptRef = firestore()
      .collection(COLLECTIONS.RECEIPTS)
      .doc(branchId)
      .collection(COLLECTIONS.RECEIPTS);

    const unsubscribe = receiptRef.onSnapshot(
      (snapshot) => {
        const products: any[] = [];
        snapshot.forEach((doc) => {
          if (doc.exists) {
            const receipt = doc.data();
            // Không lọc bỏ CANCELLED, chỉ lọc RETURNED nếu không cần hiển thị
            if (receipt.status !== 'RETURNED') {
              products.push({
                ...receipt,
                createdBy: receipt.createdBy || 'Không xác định',
                staffId: receipt.staffId || 'Không xác định',
              });
            }
          }
        });

        const mappedOrders = products.map((receipt) => {
          const createdAt = receipt.createdAt;

          const formattedTime =
            createdAt && createdAt.toDate
              ? createdAt.toDate().toLocaleString('vi-VN', {
                  dateStyle: 'short',
                  timeStyle: 'short',
                })
              : createdAt instanceof Date
                ? createdAt.toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })
                : new Date(createdAt).toLocaleString('vi-VN', {
                    dateStyle: 'short',
                    timeStyle: 'short',
                  });

          return {
            id: receipt.id || 'N/A',
            time: formattedTime,
            customer: receipt.customerId || 'Khách hàng không xác định',
            status: receipt.status || 'Không xác định',
            branchId: receipt.branchId || 'Không xác định',
            staffId: receipt.staffId || 'Không xác định',
            chanelId: receipt.chanelId || 'Không xác định',
            chanelName: receipt.chanelName || 'Không xác định',
            paymentInfo: receipt.paymentInfo || {},
            noted: receipt.noted || '',
            createdAt: formattedTime,
            updatedAt: receipt.updatedAt,
            returnedAt: receipt.returnedAt,
            items: receipt.items || [],
            createdBy: receipt.createdBy || 'Không xác định',
            updatedBy: receipt.updatedBy || 'Không xác định',
          };
        });

        setOrders(mappedOrders);
        setOriginalOrders(mappedOrders);
        setLoading(false);
      },
      (err) => {
        setError('Lỗi khi lấy dữ liệu hóa đơn: ' + err.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  };

  useEffect(() => {
    const unsubscribe = fetchOrders();
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [branchId]);

  useEffect(() => {
    const applyServerFilters = async () => {
      if (!branchId) return;

      setLoading(true);
      try {
        const serverFilters: {
          timeRange?: { from: Date; to: Date };
          status?: string[];
          paymentMethod?: string[];
          creator?: string[];
          seller?: string[];
          salesChannel?: string[];
        } = {};

        if (filters.createdFromDate || filters.createdToDate) {
          serverFilters.timeRange = {
            from: filters.createdFromDate || new Date(0),
            to: filters.createdToDate || new Date(),
          };
        }

        if (filters.status) {
          // Bao gồm CANCELLED trong danh sách trạng thái
          serverFilters.status = [filters.status];
        }

        if (filters.paymentMethod) {
          serverFilters.paymentMethod = [filters.paymentMethod];
        }

        if (filters.createdBy) {
          serverFilters.creator = [filters.createdBy];
        }

        if (filters.staffId) {
          serverFilters.seller = [filters.staffId];
        }

        if (filters.chanelId) {
          serverFilters.salesChannel = [filters.chanelId];
        }

        if (
          !serverFilters.timeRange &&
          !serverFilters.status &&
          !serverFilters.paymentMethod &&
          !serverFilters.creator &&
          !serverFilters.seller &&
          !serverFilters.salesChannel
        ) {
          setOrders(originalOrders);
          setLoading(false);
          return;
        }

        const data = await ReceiptService.filterByUI(branchId, serverFilters);
        const mappedOrders = data.map((receipt) => {
          const createdAt = receipt.createdAt;

          const formattedTime =
            createdAt && createdAt.toDate
              ? createdAt.toDate().toLocaleString('vi-VN', {
                  dateStyle: 'short',
                  timeStyle: 'short',
                })
              : createdAt instanceof Date
                ? createdAt.toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })
                : new Date(createdAt).toLocaleString('vi-VN', {
                    dateStyle: 'short',
                    timeStyle: 'short',
                  });

          return {
            id: receipt.id || 'N/A',
            time: formattedTime,
            customer: receipt.customerId || 'Khách hàng không xác định',
            status: receipt.status || 'Không xác định',
            branchId: receipt.branchId || 'Không xác định',
            staffId: receipt.staffId || 'Không xác định',
            chanelId: receipt.chanelId || 'Không xác định',
            chanelName: receipt.chanelName || 'Không xác định',
            paymentInfo: receipt.paymentInfo || {},
            noted: receipt.noted || '',
            createdAt: formattedTime,
            updatedAt: receipt.updatedAt,
            returnedAt: receipt.returnedAt,
            items: receipt.items || [],
            createdBy: receipt.createdBy || 'Không xác định',
            updatedBy: receipt.updatedBy || 'Không xác định',
          };
        });

        setOrders(mappedOrders);
        setLoading(false);
      } catch (err) {
        setError('Lỗi khi lọc hóa đơn: ' + (err as Error).message);
        setLoading(false);
      }
    };

    applyServerFilters();
  }, [
    branchId,
    filters.createdFromDate,
    filters.createdToDate,
    filters.status,
    filters.createdBy,
    filters.staffId,
    filters.chanelId,
    filters.paymentMethod,
  ]);

  const toggleSelect = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleSort = (
    column:
      | 'id'
      | 'time'
      | 'customer'
      | 'status'
      | 'branchId'
      | 'staffId'
      | 'chanelId'
      | 'chanelName'
      | 'noted'
      | 'updatedAt'
      | 'returnedAt'
      | 'total'
      | 'paymentMethod'
      | 'discount'
      | 'createdBy'
      | 'updatedBy'
      | 'favorites',
    mode: 'asc' | 'desc' | 'favoritesFirst' | 'none'
  ) => {
    setSortState((prev) => ({
      id: column === 'id' ? mode : 'none',
      time: column === 'time' ? mode : 'none',
      customer: column === 'customer' ? mode : 'none',
      status: column === 'status' ? mode : 'none',
      branchId: column === 'branchId' ? mode : 'none',
      staffId: column === 'staffId' ? mode : 'none',
      chanelId: column === 'chanelId' ? mode : 'none',
      chanelName: column === 'chanelName' ? mode : 'none',
      noted: column === 'noted' ? mode : 'none',
      updatedAt: column === 'updatedAt' ? mode : 'none',
      returnedAt: column === 'returnedAt' ? mode : 'none',
      total: column === 'total' ? mode : 'none',
      paymentMethod: column === 'paymentMethod' ? mode : 'none',
      discount: column === 'discount' ? mode : 'none',
      createdBy: column === 'createdBy' ? mode : 'none',
      updatedBy: column === 'updatedBy' ? mode : 'none',
      favorites: column === 'favorites' ? mode : 'none',
    }));
  };

  const applyFilters = (newFilters: Partial<typeof filters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const filteredOrders = useMemo(() => {
    let updatedOrders = [...orders];

    if (filters.searchQuery) {
      updatedOrders = updatedOrders.filter((order) => {
        const matchesId = order.id.includes(filters.searchQuery!);
        const matchesProductName = order.items.some((item: any) =>
          (item.productName || '').includes(filters.searchQuery!)
        );
        return matchesId || matchesProductName;
      });
    }

    if (filters.status) {
      updatedOrders = updatedOrders.filter((order) => order.status === filters.status);
    }

    return updatedOrders;
  }, [orders, filters.searchQuery, filters.status]);

  const sortedOrders = useMemo(() => {
    let updatedOrders = [...filteredOrders].filter(
      (item) => item !== undefined && item.id !== undefined
    );

    if (sortState.favorites === 'favoritesFirst') {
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

    if (sortState.status === 'asc') {
      updatedOrders.sort((a, b) => a.status.localeCompare(b.status));
    } else if (sortState.status === 'desc') {
      updatedOrders.sort((a, b) => b.status.localeCompare(a.status));
    }

    if (sortState.branchId === 'asc') {
      updatedOrders.sort((a, b) => a.branchId.localeCompare(b.branchId));
    } else if (sortState.branchId === 'desc') {
      updatedOrders.sort((a, b) => b.branchId.localeCompare(a.branchId));
    }

    if (sortState.staffId === 'asc') {
      updatedOrders.sort((a, b) => a.staffId.localeCompare(b.staffId));
    } else if (sortState.staffId === 'desc') {
      updatedOrders.sort((a, b) => b.staffId.localeCompare(a.staffId));
    }

    if (sortState.chanelId === 'asc') {
      updatedOrders.sort((a, b) => a.chanelId?.localeCompare(b.chanelId || '') || 0);
    } else if (sortState.chanelId === 'desc') {
      updatedOrders.sort((a, b) => b.chanelId?.localeCompare(a.chanelId || '') || 0);
    }

    if (sortState.chanelName === 'asc') {
      updatedOrders.sort((a, b) => a.chanelName?.localeCompare(b.chanelName || '') || 0);
    } else if (sortState.chanelName === 'desc') {
      updatedOrders.sort((a, b) => b.chanelName?.localeCompare(a.chanelName || '') || 0);
    }

    if (sortState.noted === 'asc') {
      updatedOrders.sort((a, b) => (a.noted || '').localeCompare(b.noted || ''));
    } else if (sortState.noted === 'desc') {
      updatedOrders.sort((a, b) => (b.noted || '').localeCompare(a.noted || ''));
    }

    if (sortState.createdBy === 'asc') {
      updatedOrders.sort((a, b) => a.createdBy?.localeCompare(b.createdBy || '') || 0);
    } else if (sortState.createdBy === 'desc') {
      updatedOrders.sort((a, b) => b.createdBy?.localeCompare(a.createdBy || '') || 0);
    }

    if (sortState.updatedBy === 'asc') {
      updatedOrders.sort((a, b) => a.updatedBy?.localeCompare(b.updatedBy || '') || 0);
    } else if (sortState.updatedBy === 'desc') {
      updatedOrders.sort((a, b) => b.updatedBy?.localeCompare(a.createdBy || '') || 0);
    }

    if (sortState.updatedAt === 'asc') {
      updatedOrders.sort(
        (a, b) => new Date(a.updatedAt || 0).getTime() - new Date(b.updatedAt || 0).getTime()
      );
    } else if (sortState.updatedAt === 'desc') {
      updatedOrders.sort(
        (a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime()
      );
    }

    if (sortState.returnedAt === 'asc') {
      updatedOrders.sort(
        (a, b) => new Date(a.returnedAt || 0).getTime() - new Date(b.returnedAt || 0).getTime()
      );
    } else if (sortState.returnedAt === 'desc') {
      updatedOrders.sort(
        (a, b) => new Date(b.returnedAt || 0).getTime() - new Date(a.returnedAt || 0).getTime()
      );
    }

    if (sortState.total === 'asc') {
      updatedOrders.sort((a, b) => (a.paymentInfo?.total || 0) - (b.paymentInfo?.total || 0));
    } else if (sortState.total === 'desc') {
      updatedOrders.sort((a, b) => (b.paymentInfo?.total || 0) - (a.paymentInfo?.total || 0));
    }

    if (sortState.paymentMethod === 'asc') {
      updatedOrders.sort((a, b) =>
        (a.paymentInfo?.paymentMethod || '').localeCompare(b.paymentInfo?.paymentMethod || '')
      );
    } else if (sortState.paymentMethod === 'desc') {
      updatedOrders.sort((a, b) =>
        (b.paymentInfo?.paymentMethod || '').localeCompare(a.paymentInfo?.paymentMethod || '')
      );
    }

    if (sortState.discount === 'asc') {
      updatedOrders.sort(
        (a, b) => (a.paymentInfo?.discount?.value || 0) - (b.paymentInfo?.discount?.value || 0)
      );
    } else if (sortState.discount === 'desc') {
      updatedOrders.sort(
        (a, b) => (b.paymentInfo?.discount?.value || 0) - (a.paymentInfo?.discount?.value || 0)
      );
    }

    return updatedOrders;
  }, [sortState, favorites, filteredOrders]);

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
    return <ProductDetail row={row} fetchOrders={fetchOrders} />;
  };

  if (loading) {
    return (
      <Block className="flex-1 items-center justify-center">
        <Text type="medium14" className="text-2xl text-gray-700">
          Đang tải dữ liệu...
        </Text>
      </Block>
    );
  }

  if (error) {
    return (
      <Block className="flex-1 items-center justify-center">
        <Text type="medium14" className="text-2xl text-red-500">
          {error}
        </Text>
      </Block>
    );
  }

  return (
    <Block className="flex-1 bg-white px-6 py-4">
      <Block className="mt-4 flex-1">
        <ProductHeader
          branchId={branchId}
          products={sortedOrders}
          setProducts={setOrders}
          applyFilters={applyFilters}
          currentFilters={filters}
          fetchOrders={fetchOrders}
        />
        <Table
          columns={columns}
          data={sortedOrders}
          containerClassName="px-4"
          headerRowClassName="bg-blue-100 border-b border-gray-300 py-4"
          headerCellClassName="text-lg font-bold text-gray-800 px-6"
          rowClassName="border-b border-gray-200 py-4"
          cellClassName="text-lg text-gray-800 px-6"
          itemsPerPage={15}
          renderRowDetail={renderRowDetail}
        />
      </Block>
    </Block>
  );
};
