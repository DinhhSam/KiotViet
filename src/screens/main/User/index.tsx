import React, { useState, useMemo, useEffect } from 'react';
import { Block, Table, Text } from '@components';
import { Container } from '@components/base/Container';
import ProductHeader from './component/UserHeader';
import { UserTableColumns } from './component/colums';
import { CustomerDetail } from './component/renderRowDetail';
import CustomerService from 'firebase/service/customerService';
import { Customer } from 'firebase/types/customer';
import { useAppSelector } from '@hooks';
import { ScrollView, RefreshControl } from 'react-native';


const UserScreen = () => {
  const [selected, setSelected] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [sortState, setSortState] = useState({
    id: 'none',
    name: 'none',
    star: 'none',
  });

  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch;

  const reloadCustomers = async () => {
    if (!branchId) return;
    setLoading(true);
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setFullYear(endDate.getFullYear() - 1);

      const res = await CustomerService.getCustomers(branchId, startDate, endDate, 1, 100);
      setCustomers(res.data || []);
    } catch (err) {
      console.error('❌ Lỗi khi reload customers:', err);
      setError('Lỗi khi reload danh sách khách hàng');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
  setRefreshing(true);
  await reloadCustomers(); // Gọi lại API
  setRefreshing(false);
  };  
  useEffect(() => {
    if (!user) {
      console.log('⏳ Chờ user được load...');
      return;
    }

    if (!branchId) {
      console.log('❌ Không tìm thấy branchId trong user:', user);
      setError('Không tìm thấy branchId trong thông tin người dùng');
      setLoading(false);
      return;
    }

    const fetchCustomers = async () => {
      console.log('✅ Bắt đầu fetch khách hàng với branchId:', branchId);
      setLoading(true);
      try {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setFullYear(endDate.getFullYear() - 1);

        const res = await CustomerService.getCustomers(branchId, startDate, endDate, 1, 100);
        setCustomers(res.data || []);
        setError(null);
      } catch (err) {
        console.error('❌ Lỗi khi fetch customers:', err?.message || err);
        setError('Lỗi khi lấy dữ liệu khách hàng');
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, [user, branchId]);

  const toggleSelect = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleSort = (
    column: 'id' | 'name' | 'star',
    mode: 'none' | 'asc' | 'desc' | 'favoritesFirst'
  ) => {
    setSortState((prev) => ({
      id: column === 'id' ? mode : 'none',
      name: column === 'name' ? mode : 'none',
      star: column === 'star' ? mode : 'none',
    }));
  };

  const sortedCustomers = useMemo(() => {
    let updated = [...customers];

    if (sortState.star === 'favoritesFirst') {
      updated.sort((a, b) => {
        const aFav = favorites.includes(a.id) ? -1 : 1;
        const bFav = favorites.includes(b.id) ? -1 : 1;
        return aFav - bFav;
      });
    }

    if (sortState.id === 'asc') {
      updated.sort((a, b) => (a.id || '').localeCompare(b.id || ''));
    } else if (sortState.id === 'desc') {
      updated.sort((a, b) => (b.id || '').localeCompare(a.id || ''));
    }

    if (sortState.name === 'asc')
      updated.sort((a, b) => a.fullName?.localeCompare(b.fullName || '') || 0);
    else if (sortState.name === 'desc')
      updated.sort((a, b) => b.fullName?.localeCompare(a.fullName || '') || 0);

    return updated;
  }, [customers, sortState, favorites]);

  const columns = UserTableColumns({
    customers: sortedCustomers,
    selected,
    favorites,
    toggleSelect,
    toggleFavorite,
    handleSort,
    sortState,
  });
  if (!user) {
    return (
      <Block className="flex-1 items-center justify-center">
        <Text type="medium14">Đang tải thông tin người dùng...</Text>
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

  if (loading) {
    return (
      <Block className="flex-1 items-center justify-center">
        <Text type="medium14">Đang tải dữ liệu khách hàng...</Text>
      </Block>
    );
  }

  if (!loading && !error && sortedCustomers.length === 0) {
    return (
      <Block className="flex-1 items-center justify-center">
        <Text type="medium14" className="text-gray-600">
          Không có khách hàng nào để hiển thị.
        </Text>
      </Block>
    );
  }

  return (
    <Container>
     <ScrollView
      className="flex-1 bg-white"
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <Block className="flex-1 bg-white">
        <ProductHeader
          products={sortedCustomers}
          setProducts={setCustomers}
          loading={loading}
          reloadCustomers={reloadCustomers}
        />
        <Block className="mt-2 flex-1">
          <Table
            columns={columns}
            data={sortedCustomers}
            containerClassName="px-2"
            headerRowClassName="bg-blue-50 border-b border-gray-300 py-2"
            headerCellClassName="text-[12px] font-semibold text-gray-700 px-2"
            rowClassName="border-b border-gray-200 py-2"
            cellClassName="text-[12px] text-gray-800 px-2"
            itemsPerPage={15}
            renderRowDetail={(row) => (
              <CustomerDetail row={row} onCustomerUpdated={reloadCustomers} />
            )}
            isLoading={loading}
          />
        </Block>
      </Block>
      </ScrollView>
    </Container>
  );
};

export default UserScreen;
