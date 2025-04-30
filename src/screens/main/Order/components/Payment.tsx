import React, { useState, useEffect } from 'react';
import { TouchableOpacity, TextInput, FlatList, Image, Modal, View } from 'react-native';
import { Block, Text } from '@components';
import AntDesign from '@expo/vector-icons/AntDesign';
import Feather from '@expo/vector-icons/Feather';

// Dữ liệu mẫu tất cả sản phẩm (dựa trên hình ảnh), thêm thuộc tính image
const allProducts = [
  {
    id: '1',
    name: '0-40-40 HRX 500G',
    price: 50000,
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqazgR6VkwhYvr6_z5jLEG8GO60rld87uMvnNHi7rqmm2xAVQ-',
  },
  {
    id: '2',
    name: '0-50-30+TE HD 1KG',
    price: 210000,
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqazgR6VkwhYvr6_z5jLEG8GO60rld87uMvnNHi7rqmm2xAVQ-',
  },
  {
    id: '3',
    name: '10.55.10 HD 1KG',
    price: 100000,
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqazgR6VkwhYvr6_z5jLEG8GO60rld87uMvnNHi7rqmm2xAVQ-',
  },
  {
    id: '4',
    name: '10.55.10 HD 25KG',
    price: 2500000,
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqazgR6VkwhYvr6_z5jLEG8GO60rld87uMvnNHi7rqmm2xAVQ-',
  },
  {
    id: '5',
    name: '10-55-10 DN 1KG',
    price: 185000,
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqazgR6VkwhYvr6_z5jLEG8GO60rld87uMvnNHi7rqmm2xAVQ-',
  },
  {
    id: '6',
    name: '10-60-10 DNP 250G',
    price: 25000,
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqazgR6VkwhYvr6_z5jLEG8GO60rld87uMvnNHi7rqmm2xAVQ-',
  },
  {
    id: '7',
    name: '10-60-10 QN 1KG',
    price: 170000,
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqazgR6VkwhYvr6_z5jLEG8GO60rld87uMvnNHi7rqmm2xAVQ-',
  },
  {
    id: '8',
    name: '10-60-10 QN 250G',
    price: 44000,
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqazgR6VkwhYvr6_z5jLEG8GO60rld87uMvnNHi7rqmm2xAVQ-',
  },
  {
    id: '9',
    name: '10-60-10 VINO ROOTS GEL 1KG',
    price: 0,
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqazgR6VkwhYvr6_z5jLEG8GO60rld87uMvnNHi7rqmm2xAVQ-',
  },
  {
    id: '10',
    name: '10-60-10+TE BX 1KG',
    price: 55000,
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqazgR6VkwhYvr6_z5jLEG8GO60rld87uMvnNHi7rqmm2xAVQ-',
  },
  {
    id: '11',
    name: '10-60-10+TE NSV 1KG',
    price: 110000,
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqazgR6VkwhYvr6_z5jLEG8GO60rld87uMvnNHi7rqmm2xAVQ-',
  },
  {
    id: '12',
    name: '10-60-10+TE NSV 250G',
    price: 28000,
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqazgR6VkwhYvr6_z5jLEG8GO60rld87uMvnNHi7rqmm2xAVQ-',
  },
  {
    id: '13',
    name: '11.11.33 HD 1KG',
    price: 105000,
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqazgR6VkwhYvr6_z5jLEG8GO60rld87uMvnNHi7rqmm2xAVQ-',
  },
  {
    id: '14',
    name: '11.11.33 HD 25KG',
    price: 2125000,
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqazgR6VkwhYvr6_z5jLEG8GO60rld87uMvnNHi7rqmm2xAVQ-',
  },
  {
    id: '15',
    name: '12.31.14+TE HD 1KG',
    price: 130000,
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqazgR6VkwhYvr6_z5jLEG8GO60rld87uMvnNHi7rqmm2xAVQ-',
  },
  {
    id: '16',
    name: '12.31.14+TE HD 250G',
    price: 150000,
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqazgR6VkwhYvr6_z5jLEG8GO60rld87uMvnNHi7rqmm2xAVQ-',
  },
  {
    id: '17',
    name: '12-0-40-3CA+TE QN 500G',
    price: 150000,
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqazgR6VkwhYvr6_z5jLEG8GO60rld87uMvnNHi7rqmm2xAVQ-',
  },
  {
    id: '18',
    name: '12-11-18 NNV 25KG',
    price: 470000,
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqazgR6VkwhYvr6_z5jLEG8GO60rld87uMvnNHi7rqmm2xAVQ-',
  },
  {
    id: '19',
    name: '12-12-17 BM 50KG',
    price: 1060000,
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqazgR6VkwhYvr6_z5jLEG8GO60rld87uMvnNHi7rqmm2xAVQ-',
  },
  {
    id: '20',
    name: '13.12.18 CCV 25KG',
    price: 350000,
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqazgR6VkwhYvr6_z5jLEG8GO60rld87uMvnNHi7rqmm2xAVQ-',
  },
  {
    id: '21',
    name: '15-15-15 BM 25KG',
    price: 520000,
    image:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqazgR6VkwhYvr6_z5jLEG8GO60rld87uMvnNHi7rqmm2xAVQ-',
  },
  // Thêm các sản phẩm còn lại nếu cần
];

// Dữ liệu mẫu danh sách tài khoản ngân hàng
const bankAccounts = [
  {
    bankName: 'Vietcombank',
    accountNumber: '0721000531221',
    accountHolder: 'NGUYEN TRONG HUY',
  },
  {
    bankName: 'Vietcombank',
    accountNumber: '0121000706969',
    accountHolder: 'LE HUONG AN',
  },
  {
    bankName: 'VietinBank',
    accountNumber: '106005862254',
    accountHolder: '',
  },
];

export const Payment = () => {
  const [selectedProducts, setSelectedProducts] = useState<any[]>([]); // Danh sách sản phẩm đã chọn
  const [searchQuery, setSearchQuery] = useState('');
  const [productsModalVisible, setProductsModalVisible] = useState(true); // Modal hiển thị danh sách sản phẩm
  const [checkoutModalVisible, setCheckoutModalVisible] = useState(false); // Modal thanh toán
  const [paymentMethod, setPaymentMethod] = useState('Tiền mặt'); // Phương thức thanh toán mặc định
  const [discount, setDiscount] = useState(0); // Giảm giá mặc định
  const [selectedBankAccount, setSelectedBankAccount] = useState(bankAccounts[0]); // Tài khoản ngân hàng mặc định
  const [bankAccountModalVisible, setBankAccountModalVisible] = useState(false); // Modal chọn tài khoản ngân hàng
  const customerName = 'Thanh Trung'; // Tên khách hàng (giả định, có thể lấy từ dữ liệu)

  // Hiển thị modal ngay khi vào trang
  useEffect(() => {
    setProductsModalVisible(true);
  }, []);

  // Tính tổng tiền hàng
  const totalAmount = selectedProducts.reduce(
    (sum: number, product: any) => sum + product.total,
    0
  );

  // Tính khách cần trả (tổng tiền hàng - giảm giá)
  const amountDue = totalAmount - discount;

  // Thêm sản phẩm vào danh sách thanh toán
  const addProduct = (product: any) => {
    const existingProduct = selectedProducts.find((item) => item.id === product.id);
    if (existingProduct) {
      // Nếu sản phẩm đã có, tăng số lượng
      setSelectedProducts((prevProducts) =>
        prevProducts.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
                total: (item.quantity + 1) * item.price,
              }
            : item
        )
      );
    } else {
      // Nếu sản phẩm chưa có, thêm mới với số lượng 1
      setSelectedProducts((prevProducts) => [
        ...prevProducts,
        { ...product, quantity: 1, total: product.price },
      ]);
    }
  };

  // Xử lý tăng số lượng
  const increaseQuantity = (id: string) => {
    setSelectedProducts((prevProducts) =>
      prevProducts.map((product) =>
        product.id === id
          ? {
              ...product,
              quantity: product.quantity + 1,
              total: (product.quantity + 1) * product.price,
            }
          : product
      )
    );
  };

  // Xử lý giảm số lượng
  const decreaseQuantity = (id: string) => {
    setSelectedProducts((prevProducts) =>
      prevProducts.map((product) =>
        product.id === id && product.quantity > 1
          ? {
              ...product,
              quantity: product.quantity - 1,
              total: (product.quantity - 1) * product.price,
            }
          : product
      )
    );
  };

  // Xử lý xóa sản phẩm
  const removeProduct = (id: string) => {
    setSelectedProducts((prevProducts) => prevProducts.filter((product) => product.id !== id));
  };

  // Định dạng tiền tệ
  const formatCurrency = (amount: number) => {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };

  // Mở modal thanh toán
  const handleCheckout = () => {
    setCheckoutModalVisible(true);
  };

  // Xác nhận thanh toán
  const confirmCheckout = () => {
    // Thêm logic thanh toán thực tế ở đây (gửi dữ liệu lên server, v.v.)
    alert('Thanh toán thành công!');
    setSelectedProducts([]); // Reset danh sách sản phẩm
    setCheckoutModalVisible(false); // Đóng modal
    setDiscount(0); // Reset giảm giá
    setPaymentMethod('Tiền mặt'); // Reset phương thức thanh toán
  };

  // Mở lại modal danh sách sản phẩm
  const openProductsModal = () => {
    setProductsModalVisible(true);
  };

  // Các tùy chọn phương thức thanh toán
  const paymentMethods = ['Tiền mặt', 'Chuyển khoản', 'Thẻ', 'Ví'];

  // Các giá trị mặc định để chọn nhanh
  const quickAmountOptions = [
    amountDue, // Số tiền chính xác
    amountDue + 1_000, // Làm tròn lên 1,000
    amountDue + 6_000, // Làm tròn lên 6,000
    amountDue + 46_000, // Làm tròn lên 46,000
    3_000_000, // Giá trị cố định
  ];

  return (
    <Block className="flex-1 bg-gray-100 p-4">
      {/* Thanh header (tìm kiếm + biểu tượng dấu cộng) */}
      <Block className="mb-4 flex-row items-center rounded-lg border border-gray-300 bg-white px-3 py-2">
        <AntDesign name="search1" size={16} color="gray" className="mr-2" />
        <TextInput
          placeholder="Tìm Khách hàng"
          placeholderTextColor="#6b7280"
          value={searchQuery}
          onChangeText={setSearchQuery}
          className="flex-1 text-sm text-gray-800"
        />
        <TouchableOpacity className="ml-2">
          <Feather name="filter" size={16} color="#3b82f6" />
        </TouchableOpacity>
        <TouchableOpacity onPress={openProductsModal} className="ml-2">
          <AntDesign name="plus" size={20} color="#3b82f6" />
        </TouchableOpacity>
      </Block>

      {/* Modal hiển thị danh sách sản phẩm */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={productsModalVisible}
        onRequestClose={() => setProductsModalVisible(false)}>
        <View className="flex-1 items-center justify-center bg-black/50">
          <Block className="h-3/4 w-11/12 rounded-lg bg-white p-6">
            <Text type="bold18" className="mb-4 text-center text-lg font-medium text-gray-800">
              Chọn sản phẩm
            </Text>
            <FlatList
              data={allProducts}
              keyExtractor={(item) => item.id}
              numColumns={3} // Hiển thị dạng lưới 3 cột
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => addProduct(item)}
                  className="m-2 flex-1 items-center rounded-lg border border-gray-200 bg-white p-3">
                  <Image source={{ uri: item.image }} className="mb-2 h-16 w-16 rounded" />
                  <Text type="medium12" className="text-center text-xs text-gray-700">
                    {item.name}
                  </Text>
                  <Text type="medium12" className="text-center text-xs font-medium text-gray-700">
                    {formatCurrency(item.price)}
                  </Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={() => (
                <Block className="items-center py-4">
                  <AntDesign name="inbox" size={40} color="gray" />
                  <Text type="bold14" className="mt-2 text-gray-500">
                    Không có sản phẩm nào
                  </Text>
                </Block>
              )}
            />
            <TouchableOpacity
              onPress={() => setProductsModalVisible(false)}
              className="mt-4 rounded-lg bg-blue-500 px-4 py-2">
              <Text type="bold14" className="text-center text-sm font-medium text-white">
                Hoàn thành
              </Text>
            </TouchableOpacity>
          </Block>
        </View>
      </Modal>

      {/* Danh sách sản phẩm đã chọn */}
      <FlatList
        data={selectedProducts}
        keyExtractor={(item: any) => item.id}
        renderItem={({ item, index }: { item: any; index: number }) => (
          <Block className="mb-2 flex-row items-center rounded-lg border border-gray-200 bg-white p-3">
            <Text type="medium12" className="mr-3 w-6 text-sm text-gray-700">
              {selectedProducts.length - index}
            </Text>
            <Text type="medium12" className="mr-3 w-16 text-sm text-gray-700">
              mã: {item.id}
            </Text>
            <Text type="medium12" className="mr-3 flex-1 text-sm text-gray-700">
              {item.name}
            </Text>
            <Block className="mr-3 flex-row items-center">
              <TouchableOpacity
                onPress={() => decreaseQuantity(item.id)}
                className="rounded bg-gray-200 px-2 py-1">
                <AntDesign name="minus" size={16} color="gray" />
              </TouchableOpacity>
              <Text type="medium12" className="mx-2 text-sm text-gray-700">
                {item.quantity}
              </Text>
              <TouchableOpacity
                onPress={() => increaseQuantity(item.id)}
                className="rounded bg-gray-200 px-2 py-1">
                <AntDesign name="plus" size={16} color="gray" />
              </TouchableOpacity>
            </Block>
            <Text type="medium12" className="mr-3 w-20 text-right text-sm text-gray-700">
              {formatCurrency(item.total)}
            </Text>
            <TouchableOpacity onPress={() => removeProduct(item.id)}>
              <Feather name="trash-2" size={16} color="gray" />
            </TouchableOpacity>
          </Block>
        )}
        ListEmptyComponent={() => (
          <Block className="items-center py-4">
            <AntDesign name="inbox" size={40} color="gray" />
            <Text type="bold14" className="mt-2 text-gray-500">
              Chưa chọn sản phẩm nào
            </Text>
          </Block>
        )}
      />

      {/* Modal thanh toán */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={checkoutModalVisible}
        onRequestClose={() => setCheckoutModalVisible(false)}>
        <View className="flex-1 items-center justify-center bg-black/50">
          <Block className="w-11/12 rounded-lg bg-white p-6">
            {/* Header của modal */}
            <Block className="mb-4 flex-row items-center justify-between">
              <Text type="medium14" className="text-lg font-medium text-gray-800">
                {customerName}
              </Text>
              <TouchableOpacity onPress={() => setCheckoutModalVisible(false)}>
                <AntDesign name="close" size={20} color="gray" />
              </TouchableOpacity>
            </Block>

            {/* Thông tin thanh toán */}
            <Block className="mb-4">
              <Block className="mb-2 flex-row justify-between">
                <Text type="medium14" className="text-sm text-gray-700">
                  Tổng tiền hàng: {formatCurrency(totalAmount)}
                </Text>
                <Text type="medium14" className="text-sm text-gray-700">
                  số lượng: {selectedProducts.length}
                </Text>
              </Block>
              <Block className="mb-2 flex-row justify-between">
                <Text type="medium14" className="text-sm text-gray-700">
                  Giảm giá
                </Text>
                <Text type="medium14" className="text-sm text-gray-700">
                  {formatCurrency(discount)}
                </Text>
              </Block>
              <Block className="mb-2 flex-row justify-between">
                <Text type="medium14" className="text-sm font-medium text-gray-800">
                  Khách cần trả
                </Text>
                <Text type="medium14" className="text-sm font-medium text-gray-800">
                  {formatCurrency(amountDue)}
                </Text>
              </Block>
              <Block className="mb-2 flex-row justify-between">
                <Text type="medium14" className="text-sm font-medium text-gray-800">
                  Khách thanh toán
                </Text>
                <Text type="medium14" className="text-sm font-medium text-gray-800">
                  {formatCurrency(amountDue)}
                </Text>
              </Block>
            </Block>

            {/* Phương thức thanh toán */}
            <Text type="medium14" className="mb-2 text-sm font-medium text-gray-800">
              Khách thanh toán
            </Text>
            <Block className="mb-4 flex-row flex-wrap">
              {paymentMethods.map((method) => (
                <TouchableOpacity
                  key={method}
                  onPress={() => setPaymentMethod(method)}
                  className={`mb-2 mr-2 rounded-full border px-4 py-2 ${paymentMethod === method ? 'border-blue-500 bg-blue-100' : 'border-gray-300 bg-white'}`}>
                  <Text
                    type="medium14"
                    className={`text-sm ${paymentMethod === method ? 'text-blue-500' : 'text-gray-700'}`}>
                    {method}
                  </Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity className="mb-2 mr-2 rounded-full border border-gray-300 bg-white px-4 py-2">
                <AntDesign name="ellipsis1" size={16} color="gray" />
              </TouchableOpacity>
            </Block>

            {/* Hiển thị giao diện dựa trên phương thức thanh toán */}
            {paymentMethod === 'Tiền mặt' && (
              <Block className="mb-4 flex-row flex-wrap">
                {quickAmountOptions.map((amount, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => {}}
                    className="mb-2 mr-2 rounded-full border border-gray-300 bg-white px-4 py-2">
                    <Text type="medium14" className="text-sm text-gray-700">
                      {formatCurrency(amount)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </Block>
            )}

            {paymentMethod === 'Chuyển khoản' && (
              <Block className="mb-4 ">
                {/* Thông tin tài khoản ngân hàng */}
                <Block className="mb-4  flex-row items-center">
                  <Block>
                    <Text type="medium12" className=" text-gray-800" numberOfLines={1}>
                      {selectedBankAccount.bankName} - {selectedBankAccount.accountNumber} -
                      {selectedBankAccount.accountHolder}
                    </Text>
                    <Block className="flex-row items-center">
                      <Text type="medium14" className="mr-4 text-sm text-blue-500">
                        Hiển thị mã QR
                      </Text>
                      <Text type="medium14" className="text-sm text-blue-500">
                        Kiểm tra giao dịch
                      </Text>
                    </Block>
                  </Block>
                </Block>

                {/* Dropdown chọn tài khoản ngân hàng */}
                <TouchableOpacity
                  onPress={() => setBankAccountModalVisible(true)}
                  className="mb-4 flex-row items-center rounded-lg border border-gray-300 px-3 py-2">
                  <TextInput
                    placeholder="Nhập tên, số tài khoản ngân hàng"
                    placeholderTextColor="#6b7280"
                    value={`${selectedBankAccount.bankName} - ${selectedBankAccount.accountNumber} - ${selectedBankAccount.accountHolder}`}
                    editable={false}
                    className="flex-1 text-sm text-gray-800"
                  />
                  <AntDesign name="search1" size={16} color="gray" className="mr-2" />
                  <AntDesign name="down" size={16} color="gray" />
                </TouchableOpacity>

                {/* Modal chọn tài khoản ngân hàng */}
                <Modal
                  animationType="slide"
                  transparent={true}
                  visible={bankAccountModalVisible}
                  onRequestClose={() => setBankAccountModalVisible(false)}>
                  <View className="flex-1 items-center justify-center bg-black/50">
                    <Block className="w-11/12 rounded-lg bg-white p-6">
                      <Text type="bold14" className="mb-4 text-lg font-medium text-gray-800">
                        -Tài khoản nhận-
                      </Text>
                      <FlatList
                        data={bankAccounts}
                        keyExtractor={(item) => item.accountNumber}
                        renderItem={({ item }) => (
                          <TouchableOpacity
                            onPress={() => {
                              setSelectedBankAccount(item);
                              setBankAccountModalVisible(false);
                            }}
                            className="flex-row items-center border-b border-gray-200 p-3">
                            <Text type="bold14" className="text-sm text-gray-700">
                              {item.bankName} - {item.accountNumber} - {item.accountHolder}
                            </Text>
                            {selectedBankAccount.accountNumber === item.accountNumber && (
                              <AntDesign name="check" size={16} color="blue" className="ml-2" />
                            )}
                          </TouchableOpacity>
                        )}
                      />
                      <TouchableOpacity
                        onPress={() => setBankAccountModalVisible(false)}
                        className="mt-4 rounded-lg bg-blue-500 px-4 py-2">
                        <Text type="bold14" className="text-center text-sm font-medium text-white">
                          Đóng
                        </Text>
                      </TouchableOpacity>
                    </Block>
                  </View>
                </Modal>
              </Block>
            )}

            {(paymentMethod === 'Thẻ' || paymentMethod === 'Ví') && (
              <Block className="mb-4">
                <Text type="bold14" className="mb-2 text-sm text-gray-700">
                  Bạn chưa có tài khoản ví điện tử
                </Text>
                <TouchableOpacity className="flex-row items-center">
                  <AntDesign name="plus" size={16} color="blue" className="mr-2" />
                  <Text type="bold14" className="text-sm text-blue-500">
                    Thêm ví
                  </Text>
                </TouchableOpacity>
              </Block>
            )}

            {/* Nút xác nhận thanh toán */}
            <TouchableOpacity
              onPress={confirmCheckout}
              className="rounded-lg bg-blue-500 px-4 py-2">
              <Text type="bold14" className="text-center text-sm font-medium text-white">
                THANH TOÁN
              </Text>
            </TouchableOpacity>
          </Block>
        </View>
      </Modal>

      {/* Tổng tiền hàng và nút Thanh toán (chỉ hiển thị khi có sản phẩm đã chọn) */}
      {selectedProducts.length > 0 && (
        <Block className="mt-4 h-24 flex-row items-center justify-between border-t border-gray-200 pt-4">
          <Text type="bold14" className="text-sm text-gray-700">
            Tổng tiền hàng: {formatCurrency(totalAmount)} VNĐ
          </Text>
          <TouchableOpacity onPress={handleCheckout} className="rounded-lg bg-blue-500 px-4 py-2">
            <Text type="bold14" className="text-sm font-medium text-white">
              THANH TOÁN
            </Text>
          </TouchableOpacity>
        </Block>
      )}
    </Block>
  );
};

export default Payment;
