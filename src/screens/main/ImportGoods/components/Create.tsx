import React, { useState, useEffect } from 'react';
import { Text, TouchableOpacity, Modal, TextInput, ScrollView } from 'react-native';
import { Timestamp } from '@react-native-firebase/firestore';
import productService from '../../../../firebase/service/productService';
import SupplierService from '../../../../firebase/service/supplyService';
import { useAppSelector } from '@hooks';
import { HeaderSearch } from './componentsPayment/HeaderSearch';
import { ProductListModal } from './componentsPayment/ProductListModal';
import { SelectedProductList } from './componentsPayment/SelectedProductList';
import { FooterSummary } from './componentsPayment/FooterSummary';
import { Block } from '@components';
import { Supplier } from '../../../../firebase/types/supplier';
import {
  ImportOrderItem,
  ImportOrderStatus,
  ImportOrder,
} from '../../../../firebase/types/import-order';
import { Discount, DiscountType } from 'firebase/types/receipt';

interface Product {
  id: string;
  name: string;
  price: number; // Giá nhập
  image: string;
  quantity?: number;
  total?: number;
  notes?: string;
  discount?: Discount;
}

export const CreateImportOrder = () => {
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [supplierSearchQuery, setSupplierSearchQuery] = useState('');
  const [productsModalVisible, setProductsModalVisible] = useState(false);
  const [suppliersModalVisible, setSuppliersModalVisible] = useState(false);
  const [createSupplierModalVisible, setCreateSupplierModalVisible] = useState(false);
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [newSupplier, setNewSupplier] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    note: '',
  });
  const [discount, setDiscount] = useState(0);
  const [noted, setNoted] = useState('');
  const [paidByCash, setPaidByCash] = useState(0);
  const [paidByBank, setPaidByBank] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch;

  const fetchProducts = async () => {
    if (!branchId) {
      setError('Không tìm thấy chi nhánh. Vui lòng đăng nhập lại.');
      setLoading(false);
      return;
    }
    try {
      const productsData = await productService.getAllProducts(branchId);
      const mappedProducts: Product[] = productsData.map((item: any) => ({
        id: item.id,
        name: item.name,
        price: item.importPrice || item.sellingPrice || 0,
        image: item.imgs && item.imgs.length > 0 ? item.imgs[0] : '',
      }));
      setProducts(mappedProducts);
      setLoading(false);
      if (mappedProducts.length === 0) {
        setError('Không tìm thấy sản phẩm nào cho chi nhánh này.');
      }
    } catch (err) {
      setError('Không thể tải danh sách sản phẩm: ' + (err as Error).message);
      setLoading(false);
    }
  };

  const fetchSuppliers = async () => {
    if (!branchId) {
      setError('Không tìm thấy chi nhánh. Vui lòng đăng nhập lại.');
      return;
    }
    try {
      const supplierData = await SupplierService.getAllSuppliers(branchId);
      setSuppliers(supplierData || []);
      if (supplierData.length === 0) {
        setError('Không tìm thấy nhà cung cấp nào cho chi nhánh này.');
      }
    } catch (err) {
      setError('Không thể tải danh sách nhà cung cấp: ' + (err as Error).message);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchSuppliers();
  }, [branchId]);

  const totalQuantity = selectedProducts.reduce((sum, product) => sum + (product.quantity || 1), 0);
  const totalAmount = selectedProducts.reduce((sum, product) => {
    const productTotal = (product.quantity || 1) * (product.price || 0);
    const discountValue =
      product.discount?.type === DiscountType.PERCENTAGE
        ? (product.discount.value / 100) * productTotal
        : product.discount?.value || 0;
    return sum + (productTotal - discountValue);
  }, 0);
  const amountDue = totalAmount - discount;
  const debt = amountDue - (paidByCash + paidByBank);

  const addProduct = (product: Product) => {
    const existingProduct = selectedProducts.find((item) => item.id === product.id);
    if (existingProduct) {
      setSelectedProducts((prevProducts) =>
        prevProducts.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: (item.quantity || 1) + 1,
                total:
                  ((item.quantity || 1) + 1) * item.price -
                  (item.discount?.type === DiscountType.PERCENTAGE
                    ? ((item.discount.value || 0) / 100) * ((item.quantity || 1) + 1) * item.price
                    : item.discount?.value || 0),
              }
            : item
        )
      );
    } else {
      setSelectedProducts((prevProducts) => [
        ...prevProducts,
        {
          ...product,
          quantity: 1,
          total: product.price,
          notes: '',
          discount: { type: DiscountType.VND, value: 0 },
        },
      ]);
    }
  };

  const selectSupplier = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setSuppliersModalVisible(false);
  };

  const createNewSupplier = async () => {
    if (!newSupplier.name) {
      setError('Tên nhà cung cấp không được để trống.');
      return;
    }
    try {
      const supplier: Supplier = {
        branch: branchId!,
        name: newSupplier.name,
        phone: newSupplier.phone,
        email: newSupplier.email,
        address: { street: newSupplier.address },
        note: newSupplier.note,
        createdBy: user?.fullName || 'Unknown',
        createdAt: new Date(),
        updatedAt: new Date(),
        updatedBy: user?.fullName || 'Unknown',
      };
      const supplierId = await SupplierService.createSupplier(supplier);
      setSuppliers((prev) => [...prev, { ...supplier, id: supplierId }]);
      setSelectedSupplier({ ...supplier, id: supplierId });
      setCreateSupplierModalVisible(false);
      setNewSupplier({ name: '', phone: '', email: '', address: '', note: '' });
      setError(null);
    } catch (err) {
      setError('Không thể tạo nhà cung cấp: ' + (err as Error).message);
    }
  };

  const increaseQuantity = (id: string) => {
    setSelectedProducts((prevProducts) =>
      prevProducts.map((product) =>
        product.id === id
          ? {
              ...product,
              quantity: (product.quantity || 1) + 1,
              total:
                ((product.quantity || 1) + 1) * product.price -
                (product.discount?.type === DiscountType.PERCENTAGE
                  ? ((product.discount.value || 0) / 100) *
                    ((product.quantity || 1) + 1) *
                    product.price
                  : product.discount?.value || 0),
            }
          : product
      )
    );
  };

  const decreaseQuantity = (id: string) => {
    setSelectedProducts((prevProducts) =>
      prevProducts.map((product) =>
        product.id === id && (product.quantity || 1) > 1
          ? {
              ...product,
              quantity: (product.quantity || 1) - 1,
              total:
                ((product.quantity || 1) - 1) * product.price -
                (product.discount?.type === DiscountType.PERCENTAGE
                  ? ((product.discount.value || 0) / 100) *
                    ((product.quantity || 1) - 1) *
                    product.price
                  : product.discount?.value || 0),
            }
          : product
      )
    );
  };

  const removeProduct = (id: string) => {
    setSelectedProducts((prevProducts) => prevProducts.filter((product) => product.id !== id));
  };

  const updateNotes = (id: string, notes: string) => {
    setSelectedProducts((prevProducts) =>
      prevProducts.map((product) => (product.id === id ? { ...product, notes } : product))
    );
  };

  const updateDiscount = (id: string, discount: Discount) => {
    setSelectedProducts((prevProducts) =>
      prevProducts.map((product) =>
        product.id === id
          ? {
              ...product,
              discount: {
                ...discount,
                value: Math.max(
                  0,
                  discount.type === DiscountType.PERCENTAGE
                    ? Math.min(discount.value, 100)
                    : discount.value
                ),
              },
              total:
                (product.quantity || 1) * product.price -
                (discount.type === DiscountType.PERCENTAGE
                  ? (Math.min(discount.value, 100) / 100) * (product.quantity || 1) * product.price
                  : discount.value),
            }
          : product
      )
    );
  };

  const handleConfirm = () => {
    if (!branchId) {
      setError('Không tìm thấy chi nhánh. Vui lòng đăng nhập lại.');
      return;
    }
    if (!user?.id || !user?.fullName) {
      setError('Thông tin người dùng không hợp lệ. Vui lòng đăng nhập lại.');
      return;
    }
    if (selectedProducts.length === 0) {
      setError('Vui lòng chọn ít nhất một sản phẩm.');
      return;
    }
    if (!selectedSupplier) {
      setError('Vui lòng chọn một nhà cung cấp.');
      return;
    }
    if (amountDue < 0) {
      setError('Tổng tiền nhập hàng không hợp lệ.');
      return;
    }
    setConfirmModalVisible(true);
  };

  const confirmImportOrder = async () => {
    try {
      const items: ImportOrderItem[] = selectedProducts.map((product) => {
        const productTotal = (product.quantity || 1) * (product.price || 0);
        return {
          productId: product.id,
          productName: product.name,
          quantity: product.quantity || 1,
          unitPrice: product.price,
          totalPrice: productTotal,
        };
      });

      const importOrder: ImportOrder = {
        branchId: branchId!,
        items,
        supplierId: selectedSupplier!.id,
        supplierName: selectedSupplier!.name,
        totalQuantity,
        totalAmount,
        amountToPay: amountDue,
        paidByCash,
        paidByBank,
        debt: debt > 0 ? debt : 0, // Thêm trường debt
        discount: 0, // Thêm trường discount, mặc định là 0
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: user!.fullName,
        updatedBy: user!.fullName,
        status: ImportOrderStatus.IMPORTED,
      };

      const orderId = await SupplierService.importOrder(importOrder);
      alert('Tạo phiếu nhập hàng thành công! Mã phiếu: ' + orderId);
      setSelectedProducts([]);
      setSelectedSupplier(null);
      setPaidByCash(0);
      setPaidByBank(0);
      setSupplierSearchQuery('');
      setConfirmModalVisible(false);
    } catch (err) {
      setError('Lỗi khi tạo phiếu nhập hàng: ' + (err as Error).message);
      setConfirmModalVisible(false);
    }
  };

  const openProductsModal = () => {
    setProductsModalVisible(true);
  };

  const openSuppliersModal = () => {
    setSuppliersModalVisible(true);
  };

  const filteredSuppliers = suppliers.filter((supplier) =>
    supplier.name.toLowerCase().includes(supplierSearchQuery.toLowerCase())
  );

  useEffect(() => {
    if (supplierSearchQuery && filteredSuppliers.length > 0) {
      setSuppliersModalVisible(true);
    }
  }, [supplierSearchQuery, filteredSuppliers]);

  if (loading) {
    return (
      <Block className="flex-1 items-center justify-center bg-gray-50 p-6">
        <Text type="bold16" className="text-gray-700">
          Đang tải...
        </Text>
      </Block>
    );
  }

  if (error) {
    return (
      <Block className="flex-1 items-center justify-center bg-gray-50 p-6">
        <Text type="bold16" className="text-red-500">
          {error}
        </Text>
        <TouchableOpacity
          onPress={() => {
            setLoading(true);
            setError(null);
            fetchProducts();
            fetchSuppliers();
          }}
          className="mt-4 rounded-lg bg-blue-600 px-6 py-3 shadow-md">
          <Text type="bold14" className="text-white">
            Thử lại
          </Text>
        </TouchableOpacity>
      </Block>
    );
  }

  return (
    <Block className="flex-1 bg-gray-50 p-4">
      <HeaderSearch
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenProductsModal={openProductsModal}
        customerSearchQuery={supplierSearchQuery}
        setCustomerSearchQuery={setSupplierSearchQuery}
        onOpenCustomersModal={openSuppliersModal}
      />
      <ProductListModal
        visible={productsModalVisible}
        onClose={() => setProductsModalVisible(false)}
        onSelectProduct={addProduct}
        products={products}
      />
      <Modal visible={suppliersModalVisible} animationType="slide">
        <Block className="flex-1 bg-gray-50 p-4">
          <Text type="bold18" className="mb-4 text-gray-800">
            Chọn nhà cung cấp
          </Text>
          <TextInput
            placeholder="Tìm nhà cung cấp theo tên..."
            value={supplierSearchQuery}
            onChangeText={setSupplierSearchQuery}
            className="mb-4 rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-800 shadow-sm"
            placeholderTextColor="#9CA3AF"
          />
          <ScrollView>
            {filteredSuppliers.map((supplier) => (
              <TouchableOpacity
                key={supplier.id}
                onPress={() => selectSupplier(supplier)}
                className="mx-2 my-1 rounded-lg border-b border-gray-200 bg-white p-4 shadow-sm">
                <Text type="bold16" className="text-gray-800">
                  {supplier.name}
                </Text>
                <Text type="regular14" className="text-gray-600">
                  Số điện thoại: {supplier.phone || 'Không có'}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity
            onPress={() => setCreateSupplierModalVisible(true)}
            className="mt-4 rounded-lg bg-green-600 px-6 py-3 shadow-md">
            <Text type="bold16" className="text-center text-white">
              Tạo nhà cung cấp mới
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSuppliersModalVisible(false)}
            className="mt-2 rounded-lg bg-red-600 px-6 py-3 shadow-md">
            <Text type="bold16" className="text-center text-white">
              Đóng
            </Text>
          </TouchableOpacity>
        </Block>
      </Modal>
      <Modal visible={createSupplierModalVisible} animationType="slide">
        <Block className="flex-1 bg-gray-50 p-4">
          <Text type="bold18" className="mb-4 text-gray-800">
            Tạo nhà cung cấp mới
          </Text>
          <TextInput
            placeholder="Tên nhà cung cấp"
            value={newSupplier.name}
            onChangeText={(text) => setNewSupplier({ ...newSupplier, name: text })}
            className="mb-4 rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm"
            placeholderTextColor="#9CA3AF"
          />
          <TextInput
            placeholder="Số điện thoại"
            value={newSupplier.phone}
            onChangeText={(text) => setNewSupplier({ ...newSupplier, phone: text })}
            className="mb-4 rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm"
            placeholderTextColor="#9CA3AF"
          />
          <TextInput
            placeholder="Email"
            value={newSupplier.email}
            onChangeText={(text) => setNewSupplier({ ...newSupplier, email: text })}
            className="mb-4 rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm"
            placeholderTextColor="#9CA3AF"
          />
          <TextInput
            placeholder="Địa chỉ"
            value={newSupplier.address}
            onChangeText={(text) => setNewSupplier({ ...newSupplier, address: text })}
            className="mb-4 rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm"
            placeholderTextColor="#9CA3AF"
          />
          <TextInput
            placeholder="Ghi chú"
            value={newSupplier.note}
            onChangeText={(text) => setNewSupplier({ ...newSupplier, note: text })}
            className="mb-4 rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm"
            placeholderTextColor="#9CA3AF"
          />
          <TouchableOpacity
            onPress={createNewSupplier}
            className="rounded-lg bg-blue-600 px-6 py-3 shadow-md">
            <Text type="bold16" className="text-center text-white">
              Tạo
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setCreateSupplierModalVisible(false)}
            className="mt-2 rounded-lg bg-red-600 px-6 py-3 shadow-md">
            <Text type="bold16" className="text-center text-white">
              Hủy
            </Text>
          </TouchableOpacity>
        </Block>
      </Modal>
      <Modal visible={confirmModalVisible} animationType="slide">
        <Block className="flex-1 bg-gray-50 p-4">
          <Text type="bold20" className="mb-4 text-gray-800">
            Xác nhận phiếu nhập hàng
          </Text>

          {/* Khối thanh toán ở đầu */}
          <Block className="mb-4 rounded-lg bg-white p-4 shadow-sm">
            <Text type="bold16" className="mb-2 text-gray-700">
              Thanh toán tiền mặt - chuyển khoản
            </Text>
            <TextInput
              placeholder="Tiền mặt đã trả"
              value={paidByCash.toString()}
              onChangeText={(text) => setPaidByCash(parseFloat(text) || 0)}
              keyboardType="numeric"
              autoFocus={true}
              selectTextOnFocus={true}
              className="mb-2 rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-800 shadow-sm"
              placeholderTextColor="#9CA3AF"
            />
            <TextInput
              placeholder="Tiền trả qua ngân hàng"
              value={paidByBank.toString()}
              onChangeText={(text) => setPaidByBank(parseFloat(text) || 0)}
              keyboardType="numeric"
              selectTextOnFocus={true}
              className="mb-2 rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-800 shadow-sm"
              placeholderTextColor="#9CA3AF"
            />
            <Text type="bold16" className="text-red-600">
              Còn nợ: {debt > 0 ? debt.toLocaleString() : 0} VND
            </Text>
          </Block>

          {/* Thông tin nhà cung cấp */}
          <Block className="mb-4 rounded-lg bg-white p-4 shadow-sm">
            <Text type="bold16" className="text-gray-700">
              Nhà cung cấp: {selectedSupplier?.name || 'Chưa chọn'}
            </Text>
            <Text type="regular14" className="text-gray-600">
              Số điện thoại: {selectedSupplier?.phone || 'Không có'}
            </Text>
          </Block>

          {/* Danh sách sản phẩm */}
          <Block className="mb-4 rounded-lg bg-white p-4 shadow-sm">
            <Text type="bold16" className="mb-2 text-gray-700">
              Danh sách sản phẩm:
            </Text>
            <ScrollView style={{ maxHeight: 200 }}>
              {selectedProducts.map((product, index) => (
                <Block key={product.id} className="border-b border-gray-200 p-3">
                  <Text type="regular14" className="text-gray-800">
                    {index + 1}. {product.name} - Số lượng: {product.quantity || 1} - Giá:{' '}
                    {(product.price || 0).toLocaleString()} VND
                  </Text>
                </Block>
              ))}
            </ScrollView>
          </Block>

          {/* Tổng tiền */}
          <Block className="mb-4 rounded-lg bg-white p-4 shadow-sm">
            <Text type="bold16" className="text-gray-700">
              Tổng số lượng: {totalQuantity}
            </Text>
            <Text type="bold16" className="text-gray-700">
              Tổng tiền hàng: {totalAmount.toLocaleString()} VND
            </Text>
            <Text type="bold16" className="text-green-600">
              Phải trả: {amountDue.toLocaleString()} VND
            </Text>
          </Block>

          {/* Nút điều khiển */}
          <Block className="flex-row justify-between">
            <TouchableOpacity
              onPress={() => setConfirmModalVisible(false)}
              className="mr-2 flex-1 rounded-lg bg-red-600 px-6 py-3 shadow-md">
              <Text type="bold16" className="text-center text-white">
                Hủy
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={confirmImportOrder}
              className="ml-2 flex-1 rounded-lg bg-green-600 px-6 py-3 shadow-md">
              <Text type="bold16" className="text-center text-white">
                Xác nhận
              </Text>
            </TouchableOpacity>
          </Block>
        </Block>
      </Modal>
      <SelectedProductList
        products={selectedProducts}
        onIncrease={increaseQuantity}
        onDecrease={decreaseQuantity}
        onRemove={removeProduct}
        onUpdateNotes={updateNotes}
        onUpdateDiscount={updateDiscount}
      />
      {selectedProducts.length > 0 && (
        <FooterSummary totalAmount={totalAmount} onCheckout={handleConfirm} />
      )}
    </Block>
  );
};

export default CreateImportOrder;
