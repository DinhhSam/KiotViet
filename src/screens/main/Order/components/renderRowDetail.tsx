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
  notes?: string;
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
        return `${val.value}${val.type === DiscountType.PERCENTAGE ? '%' : ' VND'}`;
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
      <Text type="bold16" className="mr-2 w-1/3 text-sm text-gray-600">
        {label}:
      </Text>
      <Text
        type="medium16"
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
      price: item.totalPrice / (item.quantity || 1) || 0,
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
        const productTotal = (product.quantity || 1) * product.price;
        const discountValue =
          product.discount?.type === DiscountType.PERCENTAGE
            ? (product.discount.value / 100) * productTotal
            : product.discount?.value || 0;
        return sum + (productTotal - discountValue);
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
        if (product.notes) item.notes = product.notes;
        if (product.discount?.value) item.discount = product.discount;
        return item as ReceiptItem;
      });

      const newTotal = tempSelectedProducts.reduce((sum, product) => {
        const productTotal = (product.quantity || 1) * product.price;
        const discountValue =
          product.discount?.type === DiscountType.PERCENTAGE
            ? (product.discount.value / 100) * productTotal
            : product.discount?.value || 0;
        return sum + (productTotal - discountValue);
      }, 0);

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
          updatedAt: firestore.FieldValue.serverTimestamp(),
          updatedBy: row.staffId || 'unknown',
        });
      });

      setSelectedProducts([...tempSelectedProducts]);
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
                  total:
                    ((item.quantity || 1) + 1) * item.price -
                    (item.discount?.type === DiscountType.PERCENTAGE
                      ? ((item.discount?.value || 0) / 100) *
                        ((item.quantity || 1) + 1) *
                        item.price
                      : item.discount?.value || 0),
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
            notes: '',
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
              total:
                ((product.quantity || 1) + 1) * product.price -
                (product.discount?.type === DiscountType.PERCENTAGE
                  ? ((product.discount?.value || 0) / 100) *
                    ((product.quantity || 1) + 1) *
                    product.price
                  : product.discount?.value || 0),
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
              total:
                ((product.quantity || 1) - 1) * product.price -
                (product.discount?.type === DiscountType.PERCENTAGE
                  ? ((product.discount?.value || 0) / 100) *
                    ((product.quantity || 1) - 1) *
                    product.price
                  : product.discount?.value || 0),
            }
          : product
      )
    );
  };

  const removeProduct = (id: string) => {
    setTempSelectedProducts((prev) => prev.filter((product) => product.id !== id));
  };

  const updateNotes = (id: string, notes: string) => {
    setTempSelectedProducts((prev) =>
      prev.map((product) => (product.id === id ? { ...product, notes } : product))
    );
  };

  const updateDiscount = (id: string, discount: { type: DiscountType; value: number }) => {
    setTempSelectedProducts((prev) =>
      prev.map((product) =>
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

  const updatePrice = (id: string, newPrice: number, newTotal: number) => {
    setTempSelectedProducts((prev) =>
      prev.map((product) =>
        product.id === id ? { ...product, price: newPrice, total: newTotal } : product
      )
    );
  };

  return (
    <Block className="bg-gray-50">
      <Text type="bold24" className="mb-2 text-lg font-bold text-gray-800">
        Chi tiết đơn hàng
      </Text>

      <Block className="mb-4">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={true}
          className="w-full"
          contentContainerStyle={{ flexGrow: 1 }}>
          <Block className="flex-1">
            <InfoRow label="Mã hóa đơn" value={row?.id} />
            <InfoRow label="Thời gian tạo" value={row?.createdAt} />
            <InfoRow label="Khách hàng (ID)" value={row?.customer} />
            <InfoRow
              label="Phương thức thanh toán"
              value={formatPaymentMethod(
                row?.paymentInfo?.paymentMethod || row?.paymentInfo?.method
              )}
            />
            <InfoRow label="Trạng thái" value={row?.status} />
            <InfoRow label="Chi nhánh" value={row?.branchId} />
            <InfoRow label="Người tạo" value={row?.createdBy} />
            <InfoRow label="Người bán (ID)" value={row?.staffId} />
            <InfoRow label="Kênh bán (ID)" value={row?.chanelId} />
            <InfoRow label="Kênh bán" value={row?.chanelSaleName || row?.chanelName} />
            <InfoRow label="Ghi chú" value={row?.noted} />
            <InfoRow label="Thời gian cập nhật" value={row?.updatedAt} />
            <InfoRow label="Người cập nhật" value={row?.updatedBy} />
            <InfoRow label="Thời gian trả hàng" value={row?.returnedAt} />
            <InfoRow label="Tổng tiền" value={row?.paymentInfo?.total} />
            <InfoRow label="Giảm giá hóa đơn" value={row?.paymentInfo?.discount} />
          </Block>
        </ScrollView>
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
              {['Mã hàng', 'Tên hàng', 'Số lượng', 'Giảm giá', 'Ghi chú', 'Thành tiền'].map(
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
                          item.discount.type === DiscountType.PERCENTAGE ? '%' : ' VND'
                        }`
                      : '--'}
                  </Text>
                  <Text className="w-[200px] text-center text-sm text-gray-600" type="regular12">
                    {item.notes || '--'}
                  </Text>
                  <Text
                    className="w-[200px] text-center text-sm font-semibold text-gray-800"
                    type="regular12">
                    {formatCurrency(item.totalPrice || 0)}
                  </Text>
                </Block>
              ))
            ) : (
              <Block className="px-4 py-2">
                <Text className="text-center text-sm text-gray-600">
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
        <InfoRow label="Tổng tiền" value={row?.paymentInfo?.total} />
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
        animationIn="slideInUp"
        animationOut="slideOutDown"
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
            onUpdateNotes={updateNotes}
            onUpdateDiscount={updateDiscount}
            onUpdatePrice={updatePrice}
          />
          <Block className="mt-4">
            <Text type="bold14" className="text-gray-800">
              Tổng tiền: {formatCurrency(totalAmount)}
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
