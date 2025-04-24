import React, { useState, useCallback, useEffect } from 'react';
import { TextInput, TouchableOpacity } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { Image } from '@components/base/Image';
import { filter, magnify, plus, list } from '@config/images';
import AntDesign from '@expo/vector-icons/AntDesign';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import ExportExcel from './ExportExcelButton';
import ImportExcel from './ImportExcel';
import FilterModal from './FilterModal';
import AddUserModal from './AddUserModal';

interface Customer {
  id: string;
  customerType: string;
  branch: string;
  name: string;
  phone: string;
  address: string;
  area: string;
  ward: string;
  company: string;
  taxCode: string;
  identity: string;
  dob: string;
  gender: string;
  email: string;
  facebook: string;
  group: string;
  note: string;
  createdBy: string;
  createdAt: string;
  lastTransaction: string;
  debt: number;
  totalSales: number;
  totalNet: number;
  status: string;
}

interface UserHeaderProps {
  products: Customer[];
  setProducts: React.Dispatch<React.SetStateAction<Customer[]>>;
}

const UserHeader: React.FC<UserHeaderProps> = ({ products, setProducts }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showFile, setShowFile] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [originalProducts, setOriginalProducts] = useState<Customer[]>(products);

  const [addButtonLayout, setAddButtonLayout] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const [fileButtonLayout, setFileButtonLayout] = useState({ x: 0, y: 0, width: 0, height: 0 });

  // ✅ Chỉ cập nhật originalProducts khi không đang search
  useEffect(() => {
    if (!searchKeyword.trim()) {
      setOriginalProducts(products);
    }
  }, [products, searchKeyword]);

  useEffect(() => {
    if (!searchKeyword.trim()) {
      setProducts(originalProducts);
    } else {
      const keyword = searchKeyword.toLowerCase();
      const filtered = originalProducts
        .map((item) => {
          let score = 0;
          if (item.name.toLowerCase().includes(keyword)) score += 10;
          if (item.phone.includes(keyword)) score += 8;
          if (item.id.toLowerCase().includes(keyword)) score += 6;
          return { ...item, score };
        })
        .filter(item => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .map(({ score, ...rest }) => rest);

      setProducts(filtered);
    }
  }, [searchKeyword]);

  const handleApplyFilter = (filters: any) => {
    const scoredProducts = originalProducts.map(product => {
      let score = 0;
      if (filters.name && product.name?.toLowerCase().includes(filters.name.toLowerCase())) score += 10;
      if (filters.phone && product.phone?.includes(filters.phone)) score += 8;
      if (filters.address && product.address?.toLowerCase().includes(filters.address.toLowerCase())) score += 7;
      if (filters.group && product.group === filters.group) score += 5;
      if (filters.gender && product.gender === filters.gender) score += 5;
      if (filters.area && product.area?.toLowerCase().includes(filters.area.toLowerCase())) score += 5;
      if (filters.userCreator && product.createdBy?.toLowerCase().includes(filters.userCreator.toLowerCase())) score += 4;
      if (filters.totalSales && Number(product.totalSales) >= Number(filters.totalSales)) score += 3;
      if (filters.currentDebt && Number(product.debt) >= Number(filters.currentDebt)) score += 3;

      const createdAt = new Date(product.createdAt);
      const dob = new Date(product.dob);
      const lastTrans = new Date(product.lastTransaction);

      if (filters.createdStartDate && createdAt >= new Date(filters.createdStartDate)) score += 2;
      if (filters.createdEndDate && createdAt <= new Date(filters.createdEndDate)) score += 2;

      if (filters.birthStartDate && dob >= new Date(filters.birthStartDate)) score += 2;
      if (filters.birthEndDate && dob <= new Date(filters.birthEndDate)) score += 2;

      if (filters.transStartDate && lastTrans >= new Date(filters.transStartDate)) score += 2;
      if (filters.transEndDate && lastTrans <= new Date(filters.transEndDate)) score += 2;

      return { ...product, score };
    });

    const sorted = scoredProducts
      .sort((a, b) => b.score - a.score)
      .map(({ score, ...rest }) => rest);

    setProducts(sorted);
  };

  const onAddButtonLayout = useCallback((event: any) => {
    const { x, y, width, height } = event.nativeEvent.layout;
    setAddButtonLayout({ x, y, width, height });
  }, []);

  const onFileButtonLayout = useCallback((event: any) => {
    const { x, y, width, height } = event.nativeEvent.layout;
    setFileButtonLayout({ x, y, width, height });
  }, []);

  return (
    <Block className="relative z-50 flex-row items-center bg-gray-100 px-4 py-3 shadow-md rounded-lg">
      <TouchableOpacity className="mr-3" onPress={() => setShowFilterModal(true)}>
        <Image source={filter} className="h-5 w-5" />
      </TouchableOpacity>

      <Block className="mr-3 flex-1 flex-row items-center rounded border border-gray-300 bg-white px-3 py-2">
        <Image source={magnify} className="mr-2 h-4 w-4" />
        <TextInput
          placeholder="Theo mã, tên, điện thoại"
          placeholderTextColor="#6b7280"
          className="flex-1 text-sm text-gray-800"
          value={searchKeyword}
          onChangeText={setSearchKeyword}
        />
      </Block>

      <TouchableOpacity
        className="rounded bg-green-500 px-3 py-2 mr-2"
        onPress={() => {
          setShowMenu(!showMenu);
          setShowFile(false);
          setShowAddUserModal(true);
        }}
        onLayout={onAddButtonLayout}
      >
        <AntDesign name="plus" size={20} color="#fff" />
      </TouchableOpacity>

      <TouchableOpacity
        className="rounded bg-green-500 px-3 py-2 mr-2"
        onPress={() => {
          setShowFile(!showFile);
          setShowMenu(false);
        }}
        onLayout={onFileButtonLayout}
      >
        <FontAwesome name="file" size={20} color="#fff" />
      </TouchableOpacity>

      {showFile && (
        <Block
          className="absolute top-12 w-[150px] rounded-lg bg-white shadow-lg"
          style={{
            left: addButtonLayout.x,
            top: fileButtonLayout.y + fileButtonLayout.height + 4,
          }}
        >
          <ImportExcel onImport={() => console.log('Đã import thành công')} setCustomers={(data: Customer[]) => {
                setProducts(data);
                setOriginalProducts(data);
              }} />
          <ExportExcel products={products} onExport={() => console.log('Đã export thành công')} />
        </Block>
      )}

      <FilterModal visible={showFilterModal} onClose={() => setShowFilterModal(false)} onApply={handleApplyFilter} />

      <TouchableOpacity className="rounded bg-green-500 px-3 py-2">
        <Image source={list} className="h-5 w-5" />
      </TouchableOpacity>

      <AddUserModal
        visible={showAddUserModal}
        onClose={() => setShowAddUserModal(false)}
        onAddUser={(newUser) => {
          setProducts((prev) => {
            const updated = [...prev, newUser];
            setOriginalProducts(updated); // cập nhật bản gốc luôn
            return updated;
          });
        }}
      />
    </Block>
  );
};

export default UserHeader;
