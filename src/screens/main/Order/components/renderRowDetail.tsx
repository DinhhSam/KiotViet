import React, { useEffect, useState } from 'react';
import { Block, Text } from '@components';
import {
  TouchableOpacity,
  Alert,
  ScrollView,
  View,
  StyleSheet,
  Modal,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import ReceiptService from 'firebase/service/receiptService';
import { DiscountType, ReceiptStatus } from 'firebase/types/receipt';
import firestore from '@react-native-firebase/firestore';
import COLLECTIONS from 'firebase/collectionNames';
import { SelectedProductList } from '../componentsPayment/SelectedProductList';
import { ProductListModal } from '../componentsPayment/ProductListModal';
import productService from 'firebase/service/productService';

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity?: number;
  total?: number;
  discount?: { type: DiscountType; value: number };
}

interface ReceiptItem {
  productId: string;
  productName: string;
  quantity: number;
  totalPrice: number;
  notes?: string;
  discount?: { type: DiscountType; value: number };
}

interface ProductDetailProps {
  row: any;
  fetchOrders?: () => void;
}

const isPercentageDiscount = (discountType: any): boolean => {
  return discountType === DiscountType.PERCENTANCE || discountType === 'percent';
};

// Tính lại đơn giá gốc từ tổng tiền sau giảm và thông tin giảm giá
const computeOriginalUnitPrice = (item: any): number => {
  const quantity = item.quantity || 1;
  const finalTotal = item.totalPrice || 0;
  if (quantity <= 0) return 0;

  const discount = item.discount;
  if (discount && typeof discount.value === 'number') {
    if (isPercentageDiscount(discount.type)) {
      const percent = Math.min(Math.max(discount.value || 0, 0), 100);
      const factor = 1 - percent / 100;
      if (factor <= 0) return 0;
      return (finalTotal / factor) / quantity;
    }
    const originalTotal = finalTotal + Math.max(0, discount.value || 0);
    return originalTotal / quantity;
  }

  // Không có giảm giá -> đơn giá gốc = tổng/SL
  return finalTotal / quantity;
};

const InfoRow = ({ label, value }: { label: string; value: any }) => {
  const formatDate = (date: any) => {
    if (!date) return '--';
    try {
      if (date.seconds) {
        return new Date(date.seconds * 1000).toLocaleString('vi-VN', {
          dateStyle: 'short',
          timeStyle: 'short',
        });
      }
      if (typeof date.toDate === 'function') {
        return date.toDate().toLocaleString('vi-VN', {
          dateStyle: 'short',
          timeStyle: 'short',
        });
      }
      return new Date(date).toLocaleString('vi-VN', {
        dateStyle: 'short',
        timeStyle: 'short',
      });
    } catch (error) {
      return '--';
    }
  };

  const formatValue = (val: any) => {
    if (val === null || val === undefined || val === '') return '--';
    if (val instanceof Date || typeof val.toDate === 'function') return formatDate(val);
    if (typeof val === 'object') {
      if ('type' in val && 'value' in val) {
        return `${val.value}${isPercentageDiscount(val.type) ? '%' : ' VND'}`;
      }
      return JSON.stringify(val);
    }
    if (typeof val === 'number') return val.toLocaleString();
    return val.toString();
  };

  const getStatusDisplay = (val: any) => {
    let displayText = '';
    let statusClass = '';

    switch (val) {
      case ReceiptStatus.PENDING:
        displayText = 'Chờ xử lý';
        statusClass = 'text-blue-500';
        break;
      case ReceiptStatus.PAID:
        displayText = 'Đã thanh toán';
        statusClass = 'text-green-800';
        break;
      case ReceiptStatus.RETURNED:
        displayText = 'Đã trả';
        statusClass = 'text-orange-500';
        break;
      case ReceiptStatus.CANCELLED:
        displayText = 'Đã hủy';
        statusClass = 'text-red-500';
        break;
      default:
        displayText = formatValue(val);
        statusClass = '';
    }

    return { displayText, statusClass };
  };

  const { displayText, statusClass } = getStatusDisplay(value);

  return (
    <Block className="mb-2 flex-row items-center">
      <Text type="bold12" className="mr-2 w-1/3 text-sm text-gray-600">
        {label}:
      </Text>
      <Text
        type="medium12"
        className={`w-2/3 flex-1 flex-wrap text-sm text-gray-800 ${statusClass}`}>
        {displayText}
      </Text>
    </Block>
  );
};

const ProductDetail = ({ row, fetchOrders }: ProductDetailProps) => {
  const [isEditModalVisible, setEditModalVisible] = useState(false);
  const [productsModalVisible, setProductsModalVisible] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | null>(null); // Theo dõi hành động: 'return', 'cancel', 'update', hoặc null
  const [selectedProducts, setSelectedProducts] = useState<Product[]>(() => {
    return row.items.map((item: any) => ({
      id: item.productId || '',
      name: item.productName || 'N/A',
      // Lấy đơn giá gốc để tránh bị giảm giá hai lần khi cập nhật lại
      price: computeOriginalUnitPrice(item) || 0,
      image: '',
      quantity: item.quantity || 1,
      total: item.totalPrice || 0,
      notes: item.notes || '',
      discount: item.discount || { type: DiscountType.VND, value: 0 },
    }));
  });
  const [tempSelectedProducts, setTempSelectedProducts] = useState<Product[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);

  const fetchProducts = async () => {
    if (!row.branchId) return;
    try {
      const productsData = await productService.getAllProducts(row.branchId);
      const mappedProducts: Product[] = productsData.map((item: any) => ({
        id: item.id || '',
        name: item.name || 'N/A',
        price: item.sellingPrice || 0,
        image: item.imgs && item.imgs.length > 0 ? item.imgs[0] : '',
      }));
      setProducts(mappedProducts);
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể tải danh sách sản phẩm.');
    }
  };

  useEffect(() => {
    if (isEditModalVisible) {
      fetchProducts();
      setTempSelectedProducts([...selectedProducts]);
    }
  }, [isEditModalVisible, selectedProducts]);

  useEffect(() => {
    const calculateTotal = () => {
      return tempSelectedProducts.reduce((sum, product) => {
        return sum + calculateProductTotal(product);
      }, 0);
    };
    setTotalAmount(calculateTotal());
  }, [tempSelectedProducts]);

  const handleUpdate = () => {
    if (row.status === ReceiptStatus.CANCELLED) {
      Alert.alert('Thông báo', 'Hóa đơn đã hủy, không thể cập nhật.');
      return;
    }
    if (row.status === ReceiptStatus.RETURNED) {
      Alert.alert('Thông báo', 'Hóa đơn đã trả, không thể cập nhật.');
      return;
    }
    if (row.status === ReceiptStatus.PAID) {
      Alert.alert('Thông báo', 'Hóa đơn đã thanh toán, không thể cập nhật sản phẩm.');
      return;
    }
    setEditModalVisible(true);
  };

  const confirmUpdate = async () => {
    if (isProcessing) return;
    setIsProcessing('update');
    try {
      const newItems = tempSelectedProducts.map((product) => {
        const item: Partial<ReceiptItem> = {
          productId: product.id,
          productName: product.name,
          quantity: product.quantity || 1,
          totalPrice: product.total || product.price * (product.quantity || 1),
        };

        if (product.discount?.value) item.discount = product.discount;
        return item as ReceiptItem;
      });

      const newTotal = tempSelectedProducts.reduce((sum, product) => {
        return sum + calculateProductTotal(product);
      }, 0);

      // Tính toán số tiền phải trả mới
      const newAmountDue = calculateAmountDue(newTotal);

      await firestore().runTransaction(async (transaction) => {
        for (const oldItem of row.items) {
          const productRef = firestore()
            .collection(COLLECTIONS.PRODUCTS)
            .doc(row.branchId)
            .collection(COLLECTIONS.PRODUCTS)
            .doc(oldItem.productId);
          transaction.update(productRef, {
            'inventory.current': firestore.FieldValue.increment(oldItem.quantity || 0),
          });
        }

        for (const item of newItems) {
          const productRef = firestore()
            .collection(COLLECTIONS.PRODUCTS)
            .doc(row.branchId)
            .collection(COLLECTIONS.PRODUCTS)
            .doc(item.productId);
          const productDoc = await transaction.get(productRef);
          if (!productDoc.exists) {
            throw new Error(`Không tìm thấy sản phẩm ${item.productId}`);
          }
          const productData = productDoc.data();
          const currentInventory = productData?.inventory?.current || 0;
          if (currentInventory < item.quantity) {
            throw new Error(`Sản phẩm ${item.productName} không đủ tồn kho: ${currentInventory}`);
          }
          transaction.update(productRef, {
            'inventory.current': firestore.FieldValue.increment(-item.quantity),
          });
        }

        const receiptRef = firestore()
          .collection(COLLECTIONS.RECEIPTS)
          .doc(row.branchId)
          .collection(COLLECTIONS.RECEIPTS)
          .doc(row.id);
        transaction.update(receiptRef, {
          items: newItems,
          'paymentInfo.total': newTotal,
          'paymentInfo.amountDue': newAmountDue,
          updatedAt: firestore.FieldValue.serverTimestamp(),
          updatedBy: row.staffId || 'unknown',
        });
      });

      setSelectedProducts([...tempSelectedProducts]);
      // Cập nhật row data để hiển thị ngay lập tức
      row.items = newItems;
      row.paymentInfo.total = newTotal;
      row.paymentInfo.amountDue = newAmountDue;
      Alert.alert('Thành công', `Cập nhật đơn hàng ${row.id} thành công`);
      setEditModalVisible(false);
      if (fetchOrders) fetchOrders();
    } catch (error) {
      Alert.alert('Lỗi', `Cập nhật đơn hàng ${row.id} thất bại: ${(error as Error).message}`);
    } finally {
      setIsProcessing(null);
    }
  };

  const handleCancelModal = () => {
    setEditModalVisible(false);
  };

  const confirmReturn = () => {
    Alert.alert(
      'Xác nhận trả hàng',
      `Bạn có chắc chắn muốn trả đơn hàng ${row.id} này không?`,
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Đồng ý', onPress: handleReturn, style: 'default' },
      ],
      { cancelable: true }
    );
  };

  const handleReturn = async () => {
    if (row.status === ReceiptStatus.RETURNED) {
      Alert.alert('Thông báo', 'Đơn hàng đã trả');
      return;
    }
    if (row.status === ReceiptStatus.CANCELLED) {
      Alert.alert('Thông báo', 'Đơn hàng đã hủy, không thể trả hàng.');
      return;
    }
    if (isProcessing) return;

    setIsProcessing('return');
    try {
      await ReceiptService.returnReceipt({
        receiptId: row.id,
        branchId: row.branchId,
        items: row.items,
        customerId: row.customer,
        paymentInfo: row.paymentInfo,
        updatedBy: row.staffId || 'unknown',
      });
      Alert.alert('Thành công', `Trả hàng cho đơn hàng ${row.id} thành công`);
      if (fetchOrders) fetchOrders();
    } catch (error) {
      Alert.alert('Lỗi', `Trả hàng cho đơn hàng ${row.id} thất bại: ${(error as Error).message}`);
    } finally {
      setIsProcessing(null);
    }
  };

  const confirmCancel = () => {
    Alert.alert(
      'Xác nhận hủy đơn hàng',
      `Bạn có chắc chắn muốn hủy đơn hàng ${row.id} này không?`,
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Đồng ý', onPress: handleCancel, style: 'destructive' },
      ],
      { cancelable: true }
    );
  };

  const handleCancel = async () => {
    if (row.status === ReceiptStatus.CANCELLED) {
      Alert.alert('Thông báo', 'Hóa đơn đã hủy.');
      return;
    }
    if (row.status === ReceiptStatus.RETURNED) {
      Alert.alert('Thông báo', 'Hóa đơn đã trả, không thể hủy.');
      return;
    }
    if (isProcessing) return;

    setIsProcessing('cancel');
    try {
      await ReceiptService.updateReceipt({
        id: row.id,
        branchId: row.branchId,
        status: ReceiptStatus.CANCELLED,
        updatedBy: row.staffId || 'unknown',
      });
      await Promise.all(
        row.items.map(async (item: any) => {
          const productRef = firestore()
            .collection(COLLECTIONS.PRODUCTS)
            .doc(row.branchId)
            .collection(COLLECTIONS.PRODUCTS)
            .doc(item.productId);
          await productRef.update({
            'inventory.current': firestore.FieldValue.increment(item.quantity),
          });
        })
      );
      Alert.alert('Thành công', `Hủy bỏ đơn hàng ${row.id} thành công`);
      if (fetchOrders) fetchOrders();
    } catch (error) {
      Alert.alert('Lỗi', `Hủy bỏ đơn hàng ${row.id} thất bại: ${(error as Error).message}`);
    } finally {
      setIsProcessing(null);
    }
  };

  const formatCurrency = (num: number) =>
    num.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });

  const formatPaymentMethod = (method: string) => {
    switch (method?.toLowerCase()) {
      case 'cash':
      case 'tiền mặt':
        return 'Tiền mặt';
      case 'card':
      case 'thẻ':
        return 'Thẻ';
      case 'transfer':
      case 'chuyển khoản':
        return 'Chuyển khoản';
      case 'e-wallet':
      case 'ví điện tử':
        return 'Ví điện tử';
      case 'points':
      case 'điểm':
        return 'Điểm';
      case 'voucher':
      case 'phiếu giảm giá':
        return 'Phiếu giảm giá';
      default:
        return method || '--';
    }
  };

  const totalQuantity =
    row?.items?.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0) || 0;

  

  // Helper function to calculate product total with discount
  const calculateProductTotal = (product: Product): number => {
    const productTotal = (product.quantity || 1) * product.price;
    const discountValue =
      product.discount && isPercentageDiscount(product.discount.type)
        ? Math.min((product.discount.value / 100) * productTotal, productTotal)
        : Math.min(product.discount?.value || 0, productTotal);
    return Math.max(0, productTotal - discountValue);
  };

  // Helper function to calculate amount due with invoice discount
  const calculateAmountDue = (total: number): number => {
    const invoiceDiscount = row?.paymentInfo?.discount;
    if (invoiceDiscount) {
      const discountValue = isPercentageDiscount(invoiceDiscount.type)
        ? Math.min((invoiceDiscount.value / 100) * total, total)
        : Math.min(invoiceDiscount.value, total);
      return Math.max(0, total - discountValue);
    }
    return total;
  };

  // Danh sách thông tin hóa đơn để render 2 cột
  const infoItems = [
    { label: 'Mã hóa đơn', value: row?.id },
    { label: 'Thời gian tạo', value: row?.createdAt },
    {
      label: 'Phương thức thanh toán',
      value: formatPaymentMethod(
        row?.paymentInfo?.paymentMethod || row?.paymentInfo?.method
      ),
    },
    { label: 'Trạng thái', value: row?.status },
    { label: 'Chi nhánh', value: row?.branchId },
    { label: 'Người tạo', value: row?.createdBy },
    { label: 'Người bán (ID)', value: row?.staffId },
    { label: 'Ghi chú', value: row?.noted },
    { label: 'Thời gian cập nhật', value: row?.updatedAt },
    { label: 'Người cập nhật', value: row?.updatedBy },
    { label: 'Tổng tiền hàng', value: row?.paymentInfo?.total },
    {
      label: 'Số tiền phải trả',
      value:
        row?.paymentInfo?.amountDue ||
        calculateAmountDue(row?.paymentInfo?.total || 0),
    },
    { label: 'Giảm giá hóa đơn', value: row?.paymentInfo?.discount },
  ];

  const addSelectedProducts = (newProducts: Product[]) => {
    newProducts.forEach((product) => {
      const existingProduct = tempSelectedProducts.find((item) => item.id === product.id);
      if (existingProduct) {
        setTempSelectedProducts((prev) =>
          prev.map((item) =>
            item.id === product.id
              ? {
                  ...item,
                  quantity: (item.quantity || 1) + 1,
                  total: calculateProductTotal({
                    ...item,
                    quantity: (item.quantity || 1) + 1,
                  }),
                }
              : item
          )
        );
      } else {
        setTempSelectedProducts((prev) => [
          ...prev,
          {
            ...product,
            quantity: 1,
            total: product.price,
            discount: { type: DiscountType.VND, value: 0 },
          },
        ]);
      }
    });
    setProductsModalVisible(false);
  };

  const increaseQuantity = (id: string) => {
    setTempSelectedProducts((prev) =>
      prev.map((product) =>
        product.id === id
          ? {
              ...product,
              quantity: (product.quantity || 1) + 1,
              total: calculateProductTotal({
                ...product,
                quantity: (product.quantity || 1) + 1,
              }),
            }
          : product
      )
    );
  };

  const decreaseQuantity = (id: string) => {
    setTempSelectedProducts((prev) =>
      prev.map((product) =>
        product.id === id && (product.quantity || 1) > 1
          ? {
              ...product,
              quantity: (product.quantity || 1) - 1,
              total: calculateProductTotal({
                ...product,
                quantity: (product.quantity || 1) - 1,
              }),
            }
          : product
      )
    );
  };

  const removeProduct = (id: string) => {
    setTempSelectedProducts((prev) => prev.filter((product) => product.id !== id));
  };



  const updateDiscount = (id: string, discount: { type: DiscountType; value: number }) => {
    setTempSelectedProducts((prev) =>
      prev.map((product) =>
        product.id === id
          ? {
              ...product,
              discount: {
                type: discount.type,
                value: Math.max(0, discount.value),
              },
              total: calculateProductTotal({
                ...product,
                discount: {
                  type: discount.type,
                  value: Math.max(0, discount.value),
                },
              }),
            }
          : product
      )
    );
  };

  const updatePrice = (id: string, newPrice: number) => {
    setTempSelectedProducts((prev) =>
      prev.map((product) =>
        product.id === id 
          ? { 
              ...product, 
              price: newPrice, 
              total: calculateProductTotal({ ...product, price: newPrice })
            } 
          : product
      )
    );
  };

  return (
    <Block className="bg-gray-50">
      <Text type="bold24" className="mb-2 text-lg font-bold text-gray-800">
        Chi tiết đơn hàng
      </Text>

      <Block className="mb-4">
        <Block className="w-full flex-row">
          {(() => {
            const mid = Math.ceil(infoItems.length / 2);
            const left = infoItems.slice(0, mid);
            const right = infoItems.slice(mid);
            return (
              <>
                <Block className="w-1/2 pr-2">
                  {left.map((item, idx) => (
                    <InfoRow key={`left-${idx}`} label={item.label} value={item.value} />
                  ))}
                </Block>
                <Block className="w-1/2 pl-2">
                  {right.map((item, idx) => (
                    <InfoRow key={`right-${idx}`} label={item.label} value={item.value} />
                  ))}
                </Block>
              </>
            );
          })()}
        </Block>
      </Block>

      <Block className="mb-4">
        <Text type="bold24" className="mb-2 text-base font-bold text-gray-700">
          Danh sách sản phẩm
        </Text>
        <ScrollView
          horizontal={false}
          showsHorizontalScrollIndicator={false}
          className="w-full"
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            alignItems: 'flex-start',
          }}>
          <Block className="min-w-full rounded-lg border border-gray-200">
            <Block className="flex-row items-center border-b border-gray-300 bg-blue-100 py-3">
              {['Mã hàng', 'Tên hàng', 'Số lượng', 'Giảm giá', 'Thành tiền'].map(
                (title, idx) => (
                  <Text
                    key={idx}
                    className="w-[200px] text-center font-bold text-gray-800"
                    type="regular12">
                    {title}
                  </Text>
                )
              )}
            </Block>
            {row?.items && row.items.length > 0 ? (
              row.items.map((item: any, index: number) => (
                <Block
                  key={index}
                  className={`flex-row items-center border-b border-gray-200 py-3 ${
                    index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                  }`}>
                  <Text className="w-[250px] text-center text-sm text-gray-700" type="regular12">
                    {item.productId || 'N/A'}
                  </Text>
                  <Text
                    className="w-[150px] text-center text-sm font-medium text-gray-800"
                    type="regular12">
                    {item.productName || 'N/A'}
                  </Text>
                  <Text className="w-[200px] text-center text-sm text-gray-600" type="regular12">
                    {item.quantity || 0}
                  </Text>
                  <Text className="w-[200px] text-center text-sm text-gray-600" type="regular12">
                    {item.discount
                      ? `${item.discount.value}${
                          isPercentageDiscount(item.discount.type) ? '%' : ' VND'
                        }`
                      : '--'}
                  </Text>
                  <Block className="w-[200px] items-center justify-center">
                    {(() => {
                      const finalTotal = item.totalPrice || 0;
                      const hasDiscount = !!(item.discount && item.discount.value);
                      let originalTotal = finalTotal;
                      if (hasDiscount) {
                        if (isPercentageDiscount(item.discount.type)) {
                          const percent = Math.min(Math.max(item.discount.value || 0, 0), 100);
                          const factor = 1 - percent / 100;
                          originalTotal = factor > 0 ? finalTotal / factor : finalTotal;
                        } else {
                          originalTotal = finalTotal + (item.discount.value || 0);
                        }
                      }
                      return hasDiscount ? (
                        <Block className="flex-row items-center justify-center">
                          <Text
                            type="regular12"
                            className="text-gray-500 mr-2"
                            style={{ textDecorationLine: 'line-through' }}>
                            {formatCurrency(originalTotal)}
                          </Text>
                          <Text type="regular12" className="mt-1 font-semibold text-green-700">
                            {formatCurrency(finalTotal)}
                          </Text>
                        </Block>
                      ) : (
                        <Text type="regular12" className="font-semibold text-gray-800">
                          {formatCurrency(finalTotal)}
                        </Text>
                      );
                    })()}
                  </Block>
                </Block>
              ))
            ) : (
              <Block className="px-4 py-2">
                <Text type="regular12" className="text-center text-sm text-gray-600">
                  Không có sản phẩm trong đơn hàng này.
                </Text>
              </Block>
            )}
          </Block>
        </ScrollView>
      </Block>

      <Block className="mb-4">
        <Text type="bold12" className="mb-2 text-base font-bold text-gray-700">
          Tổng kết
        </Text>
        <InfoRow label="Tổng số lượng" value={totalQuantity} />
        <InfoRow label="Tổng mặt hàng" value={row?.items?.length || 0} />
        <InfoRow label="Tổng tiền hàng" value={row?.paymentInfo?.total} />
        <InfoRow label="Số tiền phải trả" value={row?.paymentInfo?.amountDue || calculateAmountDue(row?.paymentInfo?.total || 0)} />
      </Block>

      <Block className="flex-row justify-around">
        <TouchableOpacity
          onPress={handleUpdate}
          disabled={isProcessing !== null}
          className={`h-12 w-1/3 flex-row items-center justify-center rounded ${
            isProcessing ? 'bg-gray-400' : 'bg-blue-500'
          }`}>
          <AntDesign name="edit" size={20} color="white" style={{ marginRight: 8 }} />
          <Text type="medium14" className="text-sm text-white">
            Cập nhật
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={confirmReturn}
          disabled={isProcessing !== null}
          className={`h-12 w-1/3 flex-row items-center justify-center rounded ${
            isProcessing ? 'bg-gray-400' : 'bg-yellow-500'
          }`}>
          <AntDesign name="retweet" size={20} color="white" style={{ marginRight: 8 }} />
          <Text type="medium14" className="text-sm text-white">
            Trả hàng
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={confirmCancel}
          disabled={isProcessing !== null}
          className={`h-12 w-1/3 flex-row items-center justify-center rounded ${
            isProcessing ? 'bg-gray-400' : 'bg-red-500'
          }`}>
          <MaterialIcons name="cancel" size={20} color="white" style={{ marginRight: 8 }} />
          <Text type="medium14" className="text-sm text-white">
            Hủy
          </Text>
        </TouchableOpacity>
      </Block>

      <Modal
        visible={isEditModalVisible}
        animationType="slide"
        transparent={true}>
        <View style={styles.modalContent}>
          <Text type="bold16" className="mb-4 text-lg text-gray-800">
            Chỉnh sửa sản phẩm
          </Text>
          <TouchableOpacity
            onPress={() => setProductsModalVisible(true)}
            disabled={isProcessing !== null}
            className={`mb-4 rounded-lg px-4 py-2 ${isProcessing ? 'bg-gray-400' : 'bg-blue-500'}`}>
            <Text type="bold14" className="text-center text-white">
              Thêm sản phẩm
            </Text>
          </TouchableOpacity>
          <ProductListModal
            visible={productsModalVisible}
            onClose={() => setProductsModalVisible(false)}
            onSelectProducts={addSelectedProducts}
            products={products}
          />
          <SelectedProductList
            products={tempSelectedProducts}
            onIncrease={increaseQuantity}
            onDecrease={decreaseQuantity}
            onRemove={removeProduct}
            onUpdateDiscount={updateDiscount}
            onUpdatePrice={updatePrice}
          />
          <Block className="mt-4">
            <Text type="bold14" className="text-gray-800">
              Tổng tiền hàng: {formatCurrency(totalAmount)}
            </Text>
            <Text type="bold14" className="mt-1 text-gray-800">
              Số tiền phải trả: {formatCurrency(calculateAmountDue(totalAmount))}
            </Text>
          </Block>
          <Block className="mt-4 flex-row justify-end">
            <TouchableOpacity
              onPress={handleCancelModal}
              disabled={isProcessing !== null}
              className={`mr-4 h-10 w-48 items-center justify-center rounded ${
                isProcessing ? 'bg-gray-200' : 'bg-gray-300'
              }`}>
              <Text type="medium14" className="text-gray-800">
                Hủy
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={confirmUpdate}
              disabled={isProcessing !== null}
              className={`h-10 w-48 items-center justify-center rounded ${
                isProcessing ? 'bg-gray-400' : 'bg-blue-500'
              }`}>
              <Text type="medium14" className="text-white">
                Thanh toán
              </Text>
            </TouchableOpacity>
          </Block>
        </View>
      </Modal>

      {/* Full-screen loading overlay */}
      <Modal visible={isProcessing !== null} transparent={true} animationType="fade">
        <View style={styles.fullScreenOverlay}>
          <ActivityIndicator size="large" color="#ffffff" />
          <Text type="medium14" className="mt-4 text-lg text-white">
            Đang xử lý...
          </Text>
        </View>
      </Modal>
    </Block>
  );
};

const styles = StyleSheet.create({
  modalContent: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    flex: 1,
  },
  fullScreenOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
});

export default ProductDetail;
