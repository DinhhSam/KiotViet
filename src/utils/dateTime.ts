import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';

/**
 * Định dạng một ngày thành chuỗi thời gian tương đối (ví dụ: "5 phút trước").
 * Xử lý lỗi nếu có.
 * @param date Ngày cần định dạng (Date object, timestamp number, hoặc ISO string).
 * @returns Chuỗi thời gian tương đối đã định dạng hoặc thông báo lỗi mặc định.
 */
export const formatRelativeTime = (date: Date | number | string): string => {
  try {
    const dateToFormat = new Date(date);
    if (isNaN(dateToFormat.getTime())) {
      console.error('Invalid date provided to formatRelativeTime:', date);
      return 'Thời gian không hợp lệ';
    }
    return formatDistanceToNow(dateToFormat, { addSuffix: true, locale: vi });
  } catch (error) {
    console.error('Error formatting relative date:', date, error);
    return 'Thời gian không xác định';
  }
};

export const generateTimeSlots = () => {
  const slots = [];
  for (let h = 0; h < 24; h++) {
    const hourStr = h.toString().padStart(2, '0');
    slots.push(`${hourStr}:00`);
    slots.push(`${hourStr}:30`);
  }
  return slots;
};

// Hàm định dạng thời gian hiện tại thành DD/MM/YYYY HH:mm
export const formatCurrentDateTime = () => {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0'); // Tháng bắt đầu từ 0
  const year = now.getFullYear();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${minutes}`;
};
const timeSlots = generateTimeSlots();
