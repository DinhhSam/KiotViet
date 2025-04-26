import React, { useState, useMemo } from 'react';
import { Block, Table } from '@components';
import { Container } from '@components/base/Container';
import ProductHeader from './component/UserHeader';
import { UserTableColumns } from './component/colums'; 
import { CustomerDetail } from './component/renderRowDetail';

const mockData = [
  {
    id: 'KH001',
    customerType: 'Cá nhân',
    branch: 'Chi nhánh Hà Nội',
    name: 'Nguyễn Văn A',
    phone: '0909123456',
    address: '123 Lý Thường Kiệt, Hà Nội',
    area: 'Khu vực 1',
    ward: 'Phường 1',
    company: 'Công ty TNHH ABC',
    taxCode: '123456789',
    identity: '001234567890',
    dob: '1990-01-01',
    gender: 'Nam',
    email: 'vana@example.com',
    facebook: 'fb.com/vana',
    group: 'VIP',
    note: 'Khách lâu năm',
    createdBy: 'admin',
    createdAt: '2024-01-01',
    lastTransaction: '2024-04-15',
    debt: 2000000,
    totalSales: 15000000,
    totalNet: 14000000,
    status: 'Đang hoạt động',
  },
];


const UserScreen = () => {
  const [selected, setSelected] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [customers, setCustomers] = useState(mockData);

  const [sortState, setSortState] = useState({
    id: 'none',
    name: 'none',
    star: 'none',
  });

  const toggleSelect = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSort = (column, mode) => {
    setSortState((prev) => ({
      ...prev,
      [column]: mode,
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

    if (sortState.id === 'asc') updated.sort((a, b) => a.id.localeCompare(b.id));
    else if (sortState.id === 'desc') updated.sort((a, b) => b.id.localeCompare(a.id));

    if (sortState.name === 'asc') updated.sort((a, b) => a.name.localeCompare(b.name));
    else if (sortState.name === 'desc') updated.sort((a, b) => b.name.localeCompare(a.name));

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

  return (
    <Container>
      <Block className="flex-1 bg-white">
        <ProductHeader
          products={sortedCustomers}
          setProducts={setCustomers}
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
            itemsPerPage={10}
            renderRowDetail={(row) => <CustomerDetail row={row} />}
          />
        </Block>
      </Block>
    </Container>
  );
};

export default UserScreen;
