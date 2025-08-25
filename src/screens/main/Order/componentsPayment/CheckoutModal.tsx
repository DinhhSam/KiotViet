import React, { useRef, useState } from 'react';
import {
  Modal,
  TouchableOpacity,
  TextInput,
  View,
  ScrollView,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Buffer } from 'buffer';
import TcpSocket from 'react-native-tcp-socket';
import removeAccents from 'remove-accents';
import ViewShot from 'react-native-view-shot';
import Share from 'react-native-share';
import { Block, Text } from '@components';
import AntDesign from '@expo/vector-icons/AntDesign';

// Máy in
const PRINTER_IP = '192.168.1.177';
const PRINTER_PORT = 9100;
const CUT_PAPER = Buffer.from([0x1D, 0x56, 0x00]); // Auto cut ESC/POS

export enum DiscountType {
  VND = 'VND',
  PERCENTANCE = 'PERCENTANCE',
}
export enum PaymentMethod {
  CASH = 'CASH',
  TRANSFER = 'TRANSFER',
  CARD = 'CARD',
  E_WALLET = 'E_WALLET',
}

interface Product {
  id: string;
  name: string;
  price: number;
  quantity: number;
  total: number;
  notes?: string;
  discount?: { type: DiscountType; value: number };
}

interface CheckoutModalProps {
  visible: boolean;
  onClose: () => void;
  customerName: string;
  customerDebt: number;
  totalAmount: number;
  discount: number;
  setDiscount: (discount: number) => void;
  noted: string;
  setNoted: (noted: string) => void;
  amountDue: number;
  selectedProducts: Product[];
  paymentMethod: PaymentMethod;
  setPaymentMethod: (method: PaymentMethod) => void;
  onConfirm: () => Promise<void> | void;
  invoiceDiscountType?: DiscountType;
  setInvoiceDiscountType?: (type: DiscountType) => void;
}
const calcDiscountedPrice = (item: Product) => {
  if (!item.discount) return item.price;
  if (item.discount.type === DiscountType.PERCENTANCE) {
    return item.price - item.price * (item.discount.value / 100);
  } else {
    return item.price - item.discount.value;
  }
};
// Hàm chuyển số thành chữ tiếng Việt
function toVietnamese(number: number) {
  const ChuSo = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];
  const Tien = ["", "nghìn", "triệu", "tỷ"];
  let s = number.toString().replace(/[^0-9]/g,"");
  if (s === "0") return "không đồng";
  let result = "";
  let i = 0;
  while (s.length > 0) {
    let group = s.slice(-3);
    s = s.slice(0, -3);
    let str = "";
    let n1 = group.length > 2 ? parseInt(group[0]) : 0;
    let n2 = group.length > 1 ? parseInt(group[group.length-2]) : 0;
    let n3 = group.length > 0 ? parseInt(group[group.length-1]) : 0;
    if (n1 > 0 || n2 > 0 || n3 > 0) {
      if (n1 > 0) str += ChuSo[n1] + " trăm ";
      else if ((n2 > 0) || (n3 > 0)) str += "không trăm ";
      if (n2 > 1) str += ChuSo[n2] + " mươi ";
      else if (n2 === 1) str += "mười ";
      else if (n2 === 0 && n3 > 0) str += "lẻ ";
      if (n3 > 0) {
        if (n2 === 0 || n2 === 1) {
          if (n3 === 5 && n2 !== 0) str += "lăm ";
          else str += ChuSo[n3] + " ";
        } else {
          if (n3 === 1) str += "mốt ";
          else if (n3 === 5) str += "lăm ";
          else str += ChuSo[n3] + " ";
        }
      }
      str += Tien[i] + " ";
    }
    result = str + result;
    i++;
  }
  result = result.replace(/ {2,}/g, " ").trim();
  result = result.charAt(0).toUpperCase() + result.slice(1);
  return result;
}

function centerText(text: string, width: number) {
  const space = Math.max(0, Math.floor((width - text.length) / 2));
  return ' '.repeat(space) + text;
}

const buildReceiptTemplate = ({
  customerName,
  selectedProducts,
  totalAmount,
  discount,
  amountDue,
  noted,
}: {
  customerName: string;
  selectedProducts: Product[];
  totalAmount: number;
  discount: number;
  amountDue: number;
  noted: string;
}) => {
  const ESC = '\x1B';
  const lineWidth = 42;
  let result = '';

  // Tiêu đề căn giữa
  result += ESC + '!' + String.fromCharCode(8);
  result += centerText('Cua hang vat tu nong nghiep BA THU', lineWidth) + '\n';
  result += ESC + '!' + String.fromCharCode(0);
  result += centerText('DC: 132 Nam Ha, Xuan Bao, Cam My, DN', lineWidth) + '\n';
  result += centerText('DT: 0909.108.013 / 0909.109.700', lineWidth) + '\n\n';

  result += ESC + '!' + String.fromCharCode(8);
  result += centerText('HOA DON BAN HANG', lineWidth) + '\n';
  result += ESC + '!' + String.fromCharCode(0);
  result += centerText(`Ngay ${new Date().toLocaleDateString('vi-VN')}`, lineWidth) + '\n\n';

  // Khách hàng
  result += ESC + '!' + String.fromCharCode(8);
  result += centerText(`Khach hang: ${removeAccents(customerName)}`, lineWidth) + '\n';
  result += ESC + '!' + String.fromCharCode(0);
  result += '\n';

  // Header bảng
  result += ESC + '!' + String.fromCharCode(8);
  result += '-'.repeat(lineWidth) + '\n';
  result += 'Don gia'.padEnd(13) + 'SL'.padEnd(5) + 'Thanh tien'.padStart(18) + '\n';
  result += ESC + '!' + String.fromCharCode(0);
  result += '-'.repeat(lineWidth) + '\n';

  // Sản phẩm
  selectedProducts.forEach(item => {
    result += ESC + '!' + String.fromCharCode(8);
    result += removeAccents(item.name).slice(0, lineWidth) + '\n';
    result += ESC + '!' + String.fromCharCode(0);
    result +=
      item.price.toLocaleString('vi-VN').padEnd(13) +
      item.quantity.toString().padEnd(5) +
      item.total.toLocaleString('vi-VN').padStart(18) + '\n';
  });
  result += '-'.repeat(lineWidth) + '\n';

  result += '\n'.repeat(2);
  result += ESC + '!' + String.fromCharCode(8);
  result += 'Tong tien hang: '.padEnd(24) + totalAmount.toLocaleString('vi-VN').padStart(12) + '\n';
  result += 'Chiet khau: '.padEnd(24) + discount.toLocaleString('vi-VN').padStart(12) + '\n';
  result += 'Tong thanh toan: '.padEnd(24) + amountDue.toLocaleString('vi-VN').padStart(12) + '\n';
  result += ESC + '!' + String.fromCharCode(0);

  result += centerText('(' + toVietnamese(amountDue) + ' dong)', lineWidth) + '\n';
  if (noted) result += centerText('(' + removeAccents(noted) + ')', lineWidth) + '\n';

  result += '\n' + centerText('VietinBank: 0909.109.700', lineWidth) + '\n';
  result += ESC + '!' + String.fromCharCode(8) + centerText('Bui Thi Minh Thu', lineWidth) + '\n' + ESC + '!' + String.fromCharCode(0);
  result += centerText('VUI LONG DOI TRA TRONG 10 NGAY!!!', lineWidth) + '\n';
  result += '\n'.repeat(7);
  return result;
};


const printReceipt = (content: string) => {
  let plainContent = removeAccents(content).replace(/đ/g, 'd').replace(/Đ/g, 'D');
  plainContent += '\n\n\n\n\n\n\n\n';
  const client = TcpSocket.createConnection(
    { host: PRINTER_IP, port: PRINTER_PORT },
    () => {
      client.write(Buffer.from(plainContent, 'ascii'));
      setTimeout(() => {
        client.write(CUT_PAPER);
        setTimeout(() => {
          client.end();
        }, 200);
      }, 200);
    }
  );
  client.on('close', () => {
    console.log('🔌 Ket noi da dong binh thuong.');
  });
  client.on('error', (err) => {
    console.log('❌ Co loi khi in:', err);
  });
};

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  visible,
  onClose,
  customerName,
  customerDebt,
  totalAmount,
  discount,
  setDiscount,
  noted,
  setNoted,
  amountDue,
  selectedProducts,
  paymentMethod,
  setPaymentMethod,
  onConfirm,
  invoiceDiscountType: propInvoiceDiscountType,
  setInvoiceDiscountType: propSetInvoiceDiscountType,
}) => {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [localInvoiceDiscountType, setLocalInvoiceDiscountType] = useState<DiscountType>(DiscountType.VND);
  
  // Sử dụng prop nếu có, không thì dùng local state
  const invoiceDiscountType = propInvoiceDiscountType || localInvoiceDiscountType;
  const setInvoiceDiscountType = propSetInvoiceDiscountType || setLocalInvoiceDiscountType;

  // Tính toán số tiền cần trả dựa trên loại giảm giá
  const calculatedAmountDue = invoiceDiscountType === DiscountType.PERCENTANCE
    ? totalAmount - totalAmount * (discount / 100)
    : totalAmount - discount;

  const formatCurrency = (amount: number) =>
    amount.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' }).replace(/[₫]/g, '');

  const paymentMethods = [
    { label: 'TIEN MAT', value: PaymentMethod.CASH },
    { label: 'CHUYEN KHOAN', value: PaymentMethod.TRANSFER },
    { label: 'THE', value: PaymentMethod.CARD },
    { label: 'VI DIEN TU', value: PaymentMethod.E_WALLET },
  ];

  const handleConfirmAndPrint = async () => {
    if (amountDue < 0) {
      setError('So tien phai tra khong hop le.');
      return;
    }
    if (selectedProducts.length === 0) {
      setError('Vui long chon it nhat mot san pham.');
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      await onConfirm();
      const template = buildReceiptTemplate({
        customerName,
        selectedProducts,
        totalAmount,
        discount,
        amountDue,
        noted,
      });
      printReceipt(template);
      onClose && onClose();
    } catch (err) {
      setError('Da xay ra loi khi xu ly thanh toan.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirm = async () => {
    if (amountDue < 0) {
      setError('So tien phai tra khong hop le.');

      return;
    }
    if (selectedProducts.length === 0) {
      setError('Vui long chon it nhat mot san pham.');
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      await onConfirm();
      onClose && onClose();
    } catch (err) {
      setError('Da xay ra loi khi xu ly thanh toan.');
    } finally {
      setIsLoading(false);
    }
  };

  // ----- Xuất ảnh -----
  const viewShotRef = useRef<any>(null);

  const handleExportAndShareImage = async () => {
    try {
      const uri = await viewShotRef.current.capture();
      await Share.open({
        url: uri,
        type: 'image/png',
        showAppsToView: true,
        failOnCancel: false,
      });
    } catch (err) {
      setError('Không thể xuất ảnh hóa đơn.');
    }
  };

  const { height } = Dimensions.get('window');

  return (
    <Modal animationType="slide" transparent={true} visible={visible} onRequestClose={onClose}>
      <View className="flex-1 items-center justify-center bg-black/50">
        <Block className="w-11/12 rounded-lg bg-white p-6">
          {/* Header */}
          <Block className="mb-4 flex-row items-center justify-between">
            <Text type="bold18" className="text-gray-800">
              {customerName}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <AntDesign name="close" size={24} color="#374151" />
            </TouchableOpacity>
          </Block>
          <Text type="regular14" className="mb-2 text-gray-600">
            Công nợ: {formatCurrency(customerDebt)}
          </Text>
          <ScrollView
            style={{ maxHeight: height * 0.6 }}
            showsVerticalScrollIndicator={true}
            contentContainerStyle={{ paddingBottom: 16 }}>

            {/* ---------- HÓA ĐƠN XUẤT ẢNH ---------- */}
            <ViewShot
              ref={viewShotRef}
              options={{ format: 'png', quality: 1.0, result: 'tmpfile' }}
             style={{ backgroundColor: '#fff', width: 576, alignSelf: 'center', paddingVertical: 32, paddingHorizontal: 8 }}

            >
              <View className="w-full bg-white">
                {/* ---- PHẦN ĐẦU HÓA ĐƠN ---- */}
                <Text className="text-center font-bold text-3xl mb-1 mt-2" type={'regular24'}>
                  Cửa hàng vật tư nông nghiệp BA THU
                </Text>
                <Text className="text-center text-base" type={'regular24'}>
                  ĐC: 132 Nam Hà, Xuân Bảo, Cẩm Mỹ, ĐN
                </Text>
                <Text className="text-center text-base mb-2" type={'regular24'}>
                  ĐT: 0909.108.013 / 0909.109.700
                </Text>

                <Text className="text-center font-bold text-lg mt-2" type={'regular24'}>
                  HÓA ĐƠN BÁN HÀNG
                </Text>
                <Text className="text-center text-sm" type={'regular24'}>
                  Số HD: __{'\n'}Ngày {new Date().toLocaleDateString('vi-VN')}
                </Text>
                <Text className="text-base mt-2" type={'regular24'}>
                  Khách hàng: <Text className="font-bold" type={'regular24'}>{customerName}</Text>
                </Text>

                {/* ---- BẢNG SẢN PHẨM ---- */}
               <View className="flex-row border-b-2 border-t-2 border-black mt-2 mb-1 py-1">
                  <Text className="flex-2 font-bold text-lg text-left" type={'regular24'}>Đơn giá</Text>
                  <Text className="flex-1 font-bold text-lg text-center" type={'regular24'}>SL</Text>
                  <Text className="flex-2 font-bold text-lg text-right" type={'regular24'}>Thành tiền</Text>
                </View>

                {selectedProducts.map((item, idx) => (
                  <View key={item.id || idx}>
                    {/* Tên sản phẩm dòng trên, đậm, to, căn trái */}
                    <Text className="font-bold text-lg text-left" type={'regular24'}>{item.name}</Text>
                    {/* Dòng số liệu, sát dưới, không cách hàng */}
                    <View className="flex-row py-1 items-center border-b border-gray-300">
                      <Text className="flex-2 text-lg text-left" type={'regular24'}>
                        {item.discount ? (
                          <>
                           <Text className="flex-2 text-lg text-left flex-row" type={'regular24'}>
                              {item.discount ? (
                                <>
                                  <Text className="line-through text-gray-500 text-sm" type={'regular24'}>
                                    {item.price.toLocaleString('vi-VN')}
                                  </Text>
                                  {"   "}
                                  <Text className="text-red-600 font-bold" type={'regular24'}>
                                    {calcDiscountedPrice(item).toLocaleString('vi-VN')}
                                  </Text>
                                </>
                              ) : (
                                item.price.toLocaleString('vi-VN')
                              )}
                            </Text>
                          </>
                        ) : (
                          item.price.toLocaleString('vi-VN')
                        )}
                      </Text>

                      <Text className="flex-1 text-lg text-center" type={'regular24'}>
                        {item.quantity}
                      </Text>
                      <Text className="flex-2 text-lg text-right" type={'regular24'}>
                        {item.total.toLocaleString('vi-VN')}
                      </Text>
                    </View>

                  </View>
                ))}
                {/* ---- TỔNG TIỀN ---- */}
                <View className="mt-3">
                  <Text className="text-base font-bold my-1" type={'regular24'}>
                    Tổng tiền hàng: <Text className="font-normal" type={'regular24'}>{totalAmount.toLocaleString('vi-VN')}</Text>
                  </Text>
                  <Text className="text-base my-1" type={'regular24'}>
                    Chiết khấu : <Text className="font-normal" type={'regular24'}>{discount.toLocaleString('vi-VN')}</Text>
                  </Text>
                  <Text className="text-lg font-bold my-1" type={'regular24'}>
                    Tổng thanh toán: <Text className="font-normal" type={'regular24'}>{amountDue.toLocaleString('vi-VN')}</Text>
                  </Text>
                  <Text className="text-base italic my-1" type={'regular24'}>
                    ({toVietnamese(amountDue)} đồng chẵn)
                  </Text>
                </View>

                {/* ---- FOOTER ---- */}
                <Text className="mt-2 text-base font-bold text-center" type={'regular24'}>
                  VietinBank: 0909.109.700
                </Text>
                <Text className="mt-1 text-base font-bold text-center" type={'regular24'}>
                  Bui Thi Minh Thu
                </Text>
                <Text className="text-center mt-1 text-sm font-bold" type={'regular24'}>
                  VUI LÒNG ĐỔI TRẢ TRONG 10 NGÀY!!!
                </Text>
              </View>
            </ViewShot>
            {/* ---------- HẾT HÓA ĐƠN XUẤT ẢNH ---------- */}

            {/* Các phần giảm giá, ghi chú, chọn phương thức giữ nguyên */}
            <Block className="mb-4">
              <Block className="mb-2 flex-row justify-between">
                <Text type="regular14" className="text-gray-800">
                  Giảm giá hóa đơn:
                </Text>
                <View className="flex-row items-center">
                  <TextInput
                    className="w-32 rounded-md border border-gray-300 p-2 text-right text-gray-800"
                    keyboardType="numeric"
                    value={discount.toString()}
                    onChangeText={(text) => {
                      const value = parseFloat(text) || 0;
                      if (invoiceDiscountType === DiscountType.PERCENTANCE) {
                        // Khi giảm giá theo phần trăm, giá trị phải từ 0-100
                        if (value >= 0 && value <= 100) {
                          setDiscount(value);
                          setError(null);
                        } else {
                          setError('Phần trăm giảm giá phải từ 0-100%.');
                        }
                      } else {
                        // Khi giảm giá theo VND, giá trị không được vượt quá tổng tiền
                        if (value >= 0 && value <= totalAmount) {
                          setDiscount(value);
                          setError(null);
                        } else {
                          setError('Giảm giá không hợp lệ.');
                        }
                      }
                    }}
                    placeholder="0"
                    placeholderTextColor="#9CA3AF"
                  />
                  <Text type="regular14" className="ml-2">
                    {invoiceDiscountType === DiscountType.PERCENTANCE ? '%' : 'd'}
                  </Text>
                  <Picker
                    selectedValue={invoiceDiscountType}
                    onValueChange={(value) => {
                      setInvoiceDiscountType(value);
                      // Reset discount khi chuyển đổi loại giảm giá
                      setDiscount(0);
                      setError(null);
                    }}
                    style={{ width: 80 }}>
                    <Picker.Item label="d" value={DiscountType.VND} />
                    <Picker.Item label="%" value={DiscountType.PERCENTANCE} />
                  </Picker>
                </View>
              </Block>
              {/* Hiển thị số tiền giảm giá thực tế */}
              {discount > 0 && (
                <Block className="mb-2 flex-row justify-between">
                  <Text type="regular12" className="text-gray-600">
                    Số tiền giảm giá:
                  </Text>
                  <Text type="regular12" className="text-gray-600">
                    {formatCurrency(
                      invoiceDiscountType === DiscountType.PERCENTANCE
                        ? totalAmount * (discount / 100)
                        : discount
                    )}
                  </Text>
                </Block>
              )}
              <Block className="mb-2 flex-row justify-between">
                <Text type="bold16" className="text-gray-800">
                  Khách cần trả:
                </Text>
                <Text type="bold16" className="text-gray-800">
                  {formatCurrency(calculatedAmountDue)}
                </Text>
              </Block>
            </Block>
            <Block className="mb-4">
              <Text type="regular14" className="mb-1 text-gray-600">
                Ghi chú hóa đơn
              </Text>
              <TextInput
                className="rounded-md border border-gray-300 p-2 text-gray-800"
                placeholder="Nhập ghi chú hóa đơn (nếu có)"
                value={noted}
                onChangeText={setNoted}
                placeholderTextColor="#9CA3AF"
              />
            </Block>
            <Text type="bold16" className="mb-2 text-gray-800">
              Phương thức thanh toán
            </Text>
            <Block className="mb-4 flex-row flex-wrap">
              {paymentMethods.map((method) => (
                <TouchableOpacity
                  key={method.value}
                  onPress={() => setPaymentMethod(method.value)}
                  className={`mb-2 mr-2 rounded-full border px-4 py-2 ${
                    paymentMethod === method.value
                      ? 'border-blue-500 bg-blue-100'
                      : 'border-gray-300 bg-white'
                  }`}>
                  <Text
                    type="regular14"
                    className={`text-gray-800 ${paymentMethod === method.value ? 'text-blue-500' : ''}`}>
                    {method.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </Block>
            {error && (
              <Text type="regular14" className="mb-4 text-red-500">
                {error}
              </Text>
            )}
          </ScrollView>
          {/* --- Các nút --- */}
          <Block className="flex-row justify-between mt-4">
            <TouchableOpacity
              onPress={handleConfirmAndPrint}
              className="flex-1 mr-2 rounded-lg bg-green-500 px-4 py-3"
              disabled={amountDue < 0 || !!error || isLoading}>
              {isLoading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text type="bold16" className="text-center text-white">
                  THANH TOÁN & IN HÓA ĐƠN
                </Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleConfirm}
              className="flex-1 ml-2 rounded-lg bg-blue-500 px-4 py-3"
              disabled={amountDue < 0 || !!error || isLoading}>
              {isLoading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text type="bold16" className="text-center text-white">
                  CHỈ THANH TOÁN
                </Text>
              )}
            </TouchableOpacity>
          </Block>
          {/* --- Nút xuất ảnh --- */}
          <TouchableOpacity
            onPress={handleExportAndShareImage}
            className="rounded-lg bg-orange-500 px-4 py-3 mt-3">
            <Text type="bold16" className="text-center text-white">
              XUẤT ẢNH IN RAWBT
            </Text>
          </TouchableOpacity>
        </Block>
      </View>
    </Modal>
  );
};
