import React, { useState, useCallback, useEffect } from 'react';
import { TextInput, TouchableOpacity, Alert } from 'react-native';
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
import CustomerService from '../../../../firebase/service/customerService';
import { Customer } from '../../../../firebase/types/customer';  // Import Customer từ module
import { useAppSelector } from '@hooks';

interface UserHeaderProps {
  products: Customer[]; // Sử dụng kiểu Customer đã import từ module
  setProducts: React.Dispatch<React.SetStateAction<Customer[]>>;
}

const UserHeader: React.FC<UserHeaderProps> = ({ products, setProducts }) => {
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
      setProducts(originalProducts);
    } else {
      const keyword = searchKeyword.toLowerCase();
      const filtered = originalProducts.filter(item =>
        (item.fullName.toLowerCase().includes(keyword)) || // Lọc theo tên khách hàng
        (Array.isArray(item.phone) && item.phone.some((phone) => phone.includes(keyword))) || // Kiểm tra item.phone là mảng
        (item.id && item.id.toLowerCase().includes(keyword)) // Kiểm tra item.id có giá trị trước khi gọi toLowerCase()
      );

      if (filtered.length === 0) {
        Alert.alert('Thông báo', 'Không có khách hàng nào để hiển thị.', [
          { text: 'OK', onPress: () => setProducts(originalProducts) }
        ]);
      } else {
        setProducts(filtered);
      }
    }
  }, [searchKeyword, originalProducts]);

  const handleApplyFilter = async (filters: any) => {
    if (!branchId || !userId) {
      console.warn('❗ Thiếu thông tin branchId hoặc userId');
      return;
    }

    const fullFilters = {
      ...filters,
      createdBy: userId,
    };

    try {
      console.log('📤 Filters gửi đi:', fullFilters);
      const result = await CustomerService.filterCustomers(branchId, fullFilters, 1, 100);
      console.log('✅ Kết quả trả về từ filterCustomers:', result.data);

      setProducts(result.data);
      setOriginalProducts(result.data);
    } catch (error) {
      console.error('❌ Lỗi khi lọc dữ liệu:', error);
    }
  };

  const onButtonLayout = useCallback((key: string) => (event: any) => {
    const { x, y, width, height } = event.nativeEvent.layout;
    setButtonLayouts(prev => ({ ...prev, [key]: { x, y, width, height } }));
  }, []);

  return (
    <Block className="relative z-50 flex-row items-center bg-gray-100 px-4 py-3 shadow-md rounded-lg">
      <TouchableOpacity
        className="mr-3"
        onPress={() => {
          if (!user || !user.branch) {
            console.warn('⛔ Không thể mở FilterModal vì thiếu user hoặc branch');
            return;
          }
          setShowFilterModal(true);
        }}
      >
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
        onLayout={onButtonLayout('add')}
      >
        <AntDesign name="plus" size={20} color="#fff" />
      </TouchableOpacity>

      <TouchableOpacity
        className="rounded bg-green-500 px-3 py-2 mr-2"
        onPress={() => {
          setShowFile(!showFile);
          setShowMenu(false);
        }}
        onLayout={onButtonLayout('file')}
      >
        <FontAwesome name="file" size={20} color="#fff" />
      </TouchableOpacity>

      {showFile && (
        <Block
          className="absolute top-12 w-[150px] rounded-lg bg-white shadow-lg"
          style={{
            left: buttonLayouts.file?.x ?? 0,
            top: (buttonLayouts.file?.y ?? 0) + (buttonLayouts.file?.height ?? 0) + 4,
          }}
        >
          <ImportExcel
            onImport={() => console.log('📥 Đã import thành công')}
            setCustomers={(data: Customer[]) => {
              console.log('📋 Dữ liệu sau khi import:', data);
              setProducts(data);
              setOriginalProducts(data);
            }}
          />
          <ExportExcel
            products={products}
            onExport={() => console.log('📤 Đã export thành công')}
          />
        </Block>
      )}

      <FilterModal
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        onApply={handleApplyFilter}
      />

      <TouchableOpacity className="rounded bg-green-500 px-3 py-2">
        <Image source={list} className="h-5 w-5" />
      </TouchableOpacity>

      <AddUserModal
        visible={showAddUserModal}
        onClose={() => setShowAddUserModal(false)}
        onAddUser={(newUser) => {
          console.log('👤 Người dùng mới được thêm:', newUser);
          setProducts(prev => [...prev, newUser]);
          setOriginalProducts(prev => [...prev, newUser]);
        }}
      />
    </Block>
  );
};

export default UserHeader;
