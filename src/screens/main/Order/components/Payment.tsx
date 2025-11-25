import React, { useState, useEffect } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { Timestamp } from '@react-native-firebase/firestore';
import productService from '../../../../firebase/service/productService';
import customerService from '../../../../firebase/service/customerService';
import { useAppSelector, useRealTimeProducts } from '@hooks';
import { HeaderSearch } from '../componentsPayment/HeaderSearch';
import { ProductListModal } from '../componentsPayment/ProductListModal';
import { SelectedProductList } from '../componentsPayment/SelectedProductList';
import { CheckoutModal } from '../componentsPayment/CheckoutModal';
import { FooterSummary } from '../componentsPayment/FooterSummary';
import { Block } from '@components';
import { Customer } from '../../../../firebase/types/customer/index';
import { CustomerListModal } from '../componentsPayment/CustomerListModal';
import {
  ReceiptItem,
  PaymentMethod,
  Discount,
  DiscountType,
  ReceiptStatus,
} from 'firebase/types/receipt';
import receiptService from '../../../../firebase/service/receiptService';

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity?: number;
  total?: number;
  notes?: string;
  discount?: Discount;
}

export const Payment = () => {
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [customerSearchQuery, setCustomerSearchQuery] = useState('');
  const [productsModalVisible, setProductsModalVisible] = useState(false);
  const [customersModalVisible, setCustomersModalVisible] = useState(false);
  const [checkoutModalVisible, setCheckoutModalVisible] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [discount, setDiscount] = useState(0);
  const [noted, setNoted] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<(Customer & { currentDebt: number })[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<{
    id?: string;
    fullName: string;
    currentDebt: number;
  } | null>({ fullName: 'Khách lẻ', currentDebt: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch;

  // Sử dụng hook real-time products
  const { products: realTimeProducts, loading: productsLoading, error: productsError } = useRealTimeProducts(branchId);

  const fetchCustomers = async () => {
    if (!branchId) {
      setError('Không tìm thấy chi nhánh. Vui lòng đăng nhập lại.');
      return;
    }
    try {
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 12);
      const endDate = new Date();
      const { data } = await customerService.getCustomers(branchId, startDate, endDate, 1, 50);
      const mappedCustomers = data.map((customer) => ({
        ...customer,
        customerSegment: {
          type: customer.customerType ? String(customer.customerType) : 'Personal',
          companyName: customer.company ? String(customer.company) : '',
        },
      }));
      setCustomers(mappedCustomers);
      if (mappedCustomers.length === 0) {
        setError('Không tìm thấy khách hàng nào cho chi nhánh này.');
      }
    } catch (err) {
      setError('Không thể tải danh sách khách hàng. Vui lòng thử lại.');
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [branchId]);

  // Cập nhật products từ real-time hook
  useEffect(() => {
    setProducts(realTimeProducts);
    setLoading(productsLoading);
    if (productsError) {
      setError(productsError);
    }
  }, [realTimeProducts, productsLoading, productsError]);

  const calculateTotalAmount = () => {
    return selectedProducts.reduce((sum, product) => {
      const productTotal = (product.quantity || 1) * product.price;
      const discountValue =
        product.discount?.type === DiscountType.PERCENTANCE
          ? (product.discount.value / 100) * productTotal
          : product.discount?.value || 0;

      return sum + (productTotal - discountValue);
    }, 0);
  };

  const [totalAmount, setTotalAmount] = useState(calculateTotalAmount());
  const [invoiceDiscountType, setInvoiceDiscountType] = useState<DiscountType>(DiscountType.VND);
  
  // Tính toán số tiền cần trả dựa trên loại giảm giá
  const amountDue = invoiceDiscountType === DiscountType.PERCENTANCE
    ? totalAmount - totalAmount * (discount / 100)
    : totalAmount - discount;

  useEffect(() => {
    setTotalAmount(calculateTotalAmount());
  }, [selectedProducts]);

  const addProduct = (product: Product) => {
    const existingProduct = selectedProducts.find((item) => item.id === product.id);
    if (existingProduct) {
      setSelectedProducts((prevProducts) =>
        prevProducts.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: item.quantity! + 1,
                total:
                  (item.quantity! + 1) * item.price -
                  (item.discount?.type === DiscountType.PERCENTANCE
                    ? ((item.discount.value || 0) / 100) * (item.quantity! + 1) * item.price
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

  const addSelectedProducts = (selectedProductsList: Product[]) => {
    selectedProductsList.forEach((product) => {
      const existingProduct = selectedProducts.find((item) => item.id === product.id);
      if (existingProduct) {
        setSelectedProducts((prevProducts) =>
          prevProducts.map((item) =>
            item.id === product.id
              ? {
                  ...item,
                  quantity: item.quantity! + 1,
                  total:
                    (item.quantity! + 1) * item.price -
                    (item.discount?.type === DiscountType.PERCENTANCE
                      ? ((item.discount.value || 0) / 100) * (item.quantity! + 1) * item.price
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
    });
  };

  const selectCustomer = (customer: Customer & { currentDebt: number }) => {
    setSelectedCustomer({
      id: customer.id,
      fullName: customer.fullName,
      currentDebt: customer.currentDebt,
    });
    setCustomersModalVisible(false);
  };

  const increaseQuantity = (id: string) => {
    setSelectedProducts((prevProducts) =>
      prevProducts.map((product) =>
        product.id === id
          ? {
              ...product,
              quantity: product.quantity! + 1,
              total:
                (product.quantity! + 1) * product.price -
                (product.discount?.type === DiscountType.PERCENTANCE
                  ? ((product.discount.value || 0) / 100) * (product.quantity! + 1) * product.price
                  : product.discount?.value || 0),
            }
          : product
      )
    );
  };

  const decreaseQuantity = (id: string) => {
    setSelectedProducts((prevProducts) =>
      prevProducts.map((product) =>
        product.id === id && product.quantity! > 1
          ? {
              ...product,
              quantity: product.quantity! - 1,
              total:
                (product.quantity! - 1) * product.price -
                (product.discount?.type === DiscountType.PERCENTANCE
                  ? ((product.discount.value || 0) / 100) * (product.quantity! - 1) * product.price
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
                  discount.type === DiscountType.PERCENTANCE
                    ? Math.min(discount.value, 100)
                    : discount.value
                ),
              },
              total:
                (product.quantity || 1) * product.price -
                (discount.type === DiscountType.PERCENTANCE
                  ? (Math.min(discount.value, 100) / 100) * (product.quantity || 1) * product.price
                  : discount.value),
            }
          : product
      )
    );
  };

  const onUpdatePrice = (id: string, newPrice: number) => {
    setSelectedProducts((prevProducts) =>
      prevProducts.map((product) =>
        product.id === id
          ? {
              ...product,
              price: newPrice,
              total: (() => {
                const productTotal = (product.quantity || 1) * newPrice;
                const discountValue =
                  product.discount?.type === DiscountType.PERCENTANCE
                    ? Math.min((product.discount.value / 100) * productTotal, productTotal)
                    : Math.min(product.discount?.value || 0, productTotal);
                return Math.max(0, productTotal - discountValue);
              })(),
            }
          : product
      )
    );
  };

  const handleCheckout = () => {
    if (selectedProducts.length === 0) {
      setError('Vui lòng chọn ít nhất một sản phẩm.');
      return;
    }
    setCheckoutModalVisible(true);
  };

  const confirmCheckout = async () => {
    try {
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
      if (amountDue < 0) {
        setError('Số tiền phải trả không hợp lệ.');
        return;
      }

      const items: ReceiptItem[] = selectedProducts.map((product) => {
        const productTotal = (product.quantity || 1) * product.price;
        const discountValue =
          product.discount?.type === DiscountType.PERCENTANCE
            ? (product.discount.value / 100) * productTotal
            : product.discount?.value || 0;
        return {
          productId: product.id,
          productName: product.name,
          quantity: product.quantity || 1,
          totalPrice: productTotal - discountValue,
          ...(product.notes ? { notes: product.notes } : {}),
          ...(product.discount?.value ? { discount: product.discount } : {}),
        };
      });

      const paymentInfo: {
        method: PaymentMethod;
        total: number;
        amountDue: number;
        discount?: Discount;
      } = {
        method: paymentMethod,
        total: totalAmount, // Lưu tổng tiền trước khi trừ giảm giá hóa đơn
        amountDue: amountDue, // Lưu số tiền khách phải trả
      };
      if (discount > 0) {
        paymentInfo.discount = { type: invoiceDiscountType, value: discount };
      }

      const now = Timestamp.now();
      const receipt = {
        branchId,
        items,
        customerId: selectedCustomer?.id || null,
        paymentInfo,
        ...(noted ? { noted } : {}),
        createdAt: now,
        updatedAt: now,
        createdBy: user.fullName,
        updatedBy: user.fullName,
        staffId: user.id,
        chanelId: 'store',
        chanelSaleName: 'Cửa hàng',
        status: ReceiptStatus.PAID,
      };

      const receiptId = await receiptService.createReceipt(receipt);
      alert('Thanh toán thành công! Mã hóa đơn: ' + receiptId);
      setSelectedProducts([]);
      setCheckoutModalVisible(false);
      setDiscount(0);
      setInvoiceDiscountType(DiscountType.VND);
      setNoted('');
      setPaymentMethod(PaymentMethod.CASH);
      setSelectedCustomer({ fullName: 'Khách lẻ', currentDebt: 0 });
    } catch (err) {
      setError('Lỗi khi tạo hóa đơn: ' + (err as Error).message);
    }
  };

  const openProductsModal = () => {
    setProductsModalVisible(true);
  };

  const openCustomersModal = () => {
    setCustomersModalVisible(true);
  };

  const filteredCustomers = customers.filter((customer) => {
    const fullName = customer.fullName || '';
    return fullName.toLowerCase().includes(customerSearchQuery.toLowerCase());
  });

  useEffect(() => {
    if (customerSearchQuery && filteredCustomers.length > 0) {
      setCustomersModalVisible(true);
    }
  }, [customerSearchQuery, filteredCustomers]);

  if (loading) {
    return (
      <Block className="flex-1 items-center justify-center bg-gray-100 p-4">
        <Text type="bold16" className="text-gray-800">
          Đang tải...
        </Text>
      </Block>
    );
  }

  if (error) {
    return (
      <Block className="flex-1 items-center justify-center bg-gray-100 p-4">
        <Text type="bold16" className="text-red-500">
          {error}
        </Text>
        <TouchableOpacity
          onPress={() => {
            setLoading(true);
            setError(null);
            fetchCustomers();
          }}
          className="mt-4 rounded-lg bg-blue-500 px-4 py-2">
          <Text type="bold14" className="text-white">
            Thử lại
          </Text>
        </TouchableOpacity>
      </Block>
    );
  }

  return (
    <Block className="flex-1 bg-gray-100 p-4">
      <HeaderSearch
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenProductsModal={openProductsModal}
        customerSearchQuery={customerSearchQuery}
        setCustomerSearchQuery={setCustomerSearchQuery}
        onOpenCustomersModal={openCustomersModal}
      />
      <ProductListModal
        visible={productsModalVisible}
        onClose={() => setProductsModalVisible(false)}
        onSelectProducts={addSelectedProducts}
        products={products}
      />
      <CustomerListModal
        visible={customersModalVisible}
        onClose={() => setCustomersModalVisible(false)}
        onSelectCustomer={selectCustomer}
        customers={filteredCustomers}
      />
      <SelectedProductList
        products={selectedProducts}
        onIncrease={increaseQuantity}
        onDecrease={decreaseQuantity}
        onRemove={removeProduct}
        onUpdateNotes={updateNotes}
        onUpdateDiscount={updateDiscount}
        onUpdatePrice={onUpdatePrice}
      />
      <CheckoutModal
        visible={checkoutModalVisible}
        onClose={() => setCheckoutModalVisible(false)}
        customerName={selectedCustomer?.fullName || 'Khách lẻ'}
        customerDebt={selectedCustomer?.currentDebt || 0}
        totalAmount={totalAmount}
        discount={discount}
        setDiscount={setDiscount}
        noted={noted}
        setNoted={setNoted}
        amountDue={amountDue}
        selectedProducts={selectedProducts}
        paymentMethod={paymentMethod}
        setPaymentMethod={setPaymentMethod}
        onConfirm={confirmCheckout}
        invoiceDiscountType={invoiceDiscountType}
        setInvoiceDiscountType={setInvoiceDiscountType}
      />
      {selectedProducts.length > 0 && (
        <FooterSummary 
          totalAmount={totalAmount} 
          amountDue={amountDue}
          discount={discount}
          invoiceDiscountType={invoiceDiscountType}
          onCheckout={handleCheckout} 
        />
      )}
    </Block>
  );
};

export default Payment;
