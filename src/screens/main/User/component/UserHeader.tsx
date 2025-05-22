import React, { useState, useEffect, useCallback } from 'react';
import { Alert, TextInput, TouchableOpacity } from 'react-native';
import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import { Image } from '@components/base/Image';
import { filter, magnify, list } from '@config/images';
import AntDesign from '@expo/vector-icons/AntDesign';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import ExportExcel from './ExportExcelButton';
import ImportExcel from './ImportExcel';
import FilterModal from './FilterModal';
import AddUserModal from './AddUserModal';
import CustomerService from '../../../../firebase/service/customerService';
import { Customer } from '../../../../firebase/types/customer'; // Import Customer từ module
import { useAppSelector } from '@hooks';
import ExportExcelMau from './ExportExcelMau';
interface UserHeaderProps {
  products: Customer[]; // Dữ liệu khách hàng
  setProducts: React.Dispatch<React.SetStateAction<Customer[]>>; // Hàm cập nhật danh sách khách hàng
  loading: boolean; // Trạng thái loading
  reloadCustomers: () => void; // Hàm reload lại dữ liệu khách hàng
}

const UserHeader: React.FC<UserHeaderProps> = ({
  products,
  setProducts,
  loading,
  reloadCustomers,
}) => {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [originalProducts, setOriginalProducts] = useState<Customer[]>(products);
  const [showMenu, setShowMenu] = useState(false);
  const [showFile, setShowFile] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [buttonLayouts, setButtonLayouts] = useState<{ [key: string]: any }>({});

  const user = useAppSelector((state) => state.root.auth.user);
  const branchId = user?.branch;
  const userId = user?.username;

  useEffect(() => {
    console.log('👤 User từ Redux:', user);
  }, [user]);
  useEffect(() => {
    if (!searchKeyword.trim()) {
      setProducts(originalProducts); // Nếu không có từ khóa, hiển thị lại toàn bộ danh sách
    } else {
      const keyword = searchKeyword.toLowerCase();
      const filtered = originalProducts.filter(
        (item) =>
          (item.fullName && item.fullName.toLowerCase().includes(keyword.toLowerCase())) || // Lọc theo tên khách hàng
          (Array.isArray(item.phone) && item.phone.some((phone) => phone.includes(keyword))) || // Kiểm tra phone là mảng
          (item.id && item.id.toLowerCase().includes(keyword)) // Kiểm tra item.id có giá trị trước khi gọi toLowerCase()
      );

      if (filtered.length === 0) {
        Alert.alert('Thông báo', 'Không có khách hàng nào để hiển thị.', [
          { text: 'OK', onPress: () => setProducts(originalProducts) }, // Nếu không có kết quả, hiển thị lại toàn bộ
        ]);
      } else {
        setProducts(filtered); // Cập nhật lại danh sách khách hàng với kết quả lọc
      }
    }
  }, [searchKeyword, originalProducts]);
  // Hàm để áp dụng bộ lọc và lấy khách hàng có thống kê
  const handleApplyFilter = async (filters: any) => {
    if (!branchId || !userId) {
      console.warn('❗ Thiếu thông tin branchId hoặc userId');
      return;
    }

    const fullFilters = {
      ...filters,
      createdBy: filters.createdBy ?? userId,
    };

    try {
      console.log('📤 Filters gửi đi getFilteredCustomersWithStats :', fullFilters);

      const result = await CustomerService.getFilteredCustomersWithStats(
        branchId,
        fullFilters,
        new Date('2025-01-01'),
        new Date('2025-12-31'),
        1,
        100
      );

      console.log('✅ Kết quả trả về từ getFilteredCustomersWithStats:', result.data);

      if (result.data.length === 0) {
        // fallback: load lại danh sách ban đầu
        const fallback = await CustomerService.getFilteredCustomersWithStats(
          branchId,
          {},
          new Date('2025-01-01'),
          new Date('2025-12-31'),
          1,
          100
        );
        setProducts(fallback.data);
        setOriginalProducts(fallback.data);
      } else {
        setProducts(result.data);
        setOriginalProducts(result.data);
      }
    } catch (error) {
      console.error('❌ Lỗi khi lấy dữ liệu khách hàng:', error);
    }
  };

  const onButtonLayout = useCallback(
    (key: string) => (event: any) => {
      const { x, y, width, height } = event.nativeEvent.layout;
      setButtonLayouts((prev) => ({ ...prev, [key]: { x, y, width, height } }));
    },
    []
  );

  return (
    <Block className="relative z-50 flex-row items-center rounded-lg bg-gray-100 px-4 py-3 shadow-md">
      <TouchableOpacity
        className="mr-3"
        onPress={() => {
          if (!user || !user.branch) {
            console.warn('⛔ Không thể mở FilterModal vì thiếu user hoặc branch');
            return;
          }
          setShowFilterModal(true);
        }}>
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
        className="mr-2 rounded bg-green-500 px-3 py-2"
        onPress={() => {
          setShowMenu(!showMenu);
          setShowFile(false);
          setShowAddUserModal(true);
        }}
        onLayout={onButtonLayout('add')}>
        <AntDesign name="plus" size={20} color="#fff" />
      </TouchableOpacity>

      <TouchableOpacity
        className="mr-2 rounded bg-green-500 px-3 py-2"
        onPress={() => {
          setShowFile(!showFile);
          setShowMenu(false);
        }}
        onLayout={onButtonLayout('file')}>
        <FontAwesome name="file" size={20} color="#fff" />
      </TouchableOpacity>

      {showFile && (
        <Block
          className="absolute right-12 top-12 w-[150px] rounded-lg bg-white shadow-lg"
          style={{
            left: buttonLayouts.file?.x ?? 0,
            top: (buttonLayouts.file?.y ?? 0) + (buttonLayouts.file?.height ?? 0) + 4,
          }}>
          <ImportExcel
            onImport={() => console.log('📥 Đã import thành công')}
            setCustomers={(data: Customer[]) => {
              console.log('📋 Dữ liệu sau khi import:', data);
              setProducts(data);
              setOriginalProducts(data);
            }}
          />
          <ExportExcel
            customers={products}
            onExport={() => console.log('📤 Đã export thành công')}
          />
          <ExportExcelMau />
        </Block>
      )}

      <FilterModal
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        onApply={handleApplyFilter}
        setProducts={setProducts} // Truyền setProducts
        originalProducts={originalProducts} // Truyền originalProducts
      />

      <TouchableOpacity className="rounded bg-green-500 px-3 py-2">
        <Image source={list} className="h-5 w-5" />
      </TouchableOpacity>

      <AddUserModal
        visible={showAddUserModal}
        onClose={() => setShowAddUserModal(false)}
        onAddUser={(newUser) => {
          console.log('👤 Người dùng mới được thêm:', newUser);
          setProducts((prev) => [...prev, newUser]);
          setOriginalProducts((prev) => [...prev, newUser]);
        }}
        reloadCustomers={reloadCustomers}
      />
    </Block>
  );
};

export default UserHeader;
