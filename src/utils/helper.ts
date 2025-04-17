import Toast from 'react-native-simple-toast';

export const customToast = (msg: string, type: 'error' | 'common' = 'common') => {
  // Toast.showWithGravityAndOffset(
  //   msg,
  //   Toast.LONG,
  //   Toast.BOTTOM,
  //   0,
  //   -20,
  //   type === 'error'
  //     ? {
  //         textColor: Colors.white,
  //         backgroundColor: Colors.otpItemErrorText,
  //       }
  //     : undefined,
  // );
};
/**
 * Định dạng một số thành chuỗi tiền tệ Việt Nam (ví dụ: 10,000).
 * @param value Số cần định dạng.
 * @returns Chuỗi tiền tệ đã định dạng hoặc chuỗi rỗng nếu giá trị không hợp lệ.
 */
export const formatCurrency = (value: number | undefined | null): string => {
  if (typeof value !== 'number' || isNaN(value)) {
    // console.warn("Invalid value passed to formatCurrency:", value);
    return ''; // Hoặc trả về '0' hoặc giá trị mặc định khác tùy ý
  }
  try {
    return new Intl.NumberFormat('vi-VN').format(value);
  } catch (error) {
    console.error("Error formatting currency:", value, error);
    return String(value); // Trả về số gốc nếu có lỗi
  }
};
