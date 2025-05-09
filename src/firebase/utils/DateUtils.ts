import { TimeFilter } from "./FillterTimer";

interface DateRange {
  startDate: Date;
  endDate: Date;
}

export const calculateDateRange = (timeFilter: TimeFilter, currentDate: Date = new Date()): DateRange => {
  const startDate = new Date(currentDate);
  const endDate = new Date(currentDate);

  switch (timeFilter) {
    case TimeFilter.TODAY:
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(23, 59, 59, 999);
      break;

    case TimeFilter.YESTERDAY:
      startDate.setDate(startDate.getDate() - 1);
      startDate.setHours(0, 0, 0, 0);
      endDate.setDate(endDate.getDate() - 1);
      endDate.setHours(23, 59, 59, 999);
      break;

    case TimeFilter.LAST_7_DAYS:
      startDate.setDate(startDate.getDate() - 6); // 7 ngày bao gồm hôm nay
      startDate.setHours(0, 0, 0, 0);
      break;

    case TimeFilter.LAST_30_DAYS:
      startDate.setDate(startDate.getDate() - 29); // 30 ngày bao gồm hôm nay
      startDate.setHours(0, 0, 0, 0);
      break;

    case TimeFilter.THIS_WEEK:
      // Tuần bắt đầu từ thứ 2, kết thúc vào chủ nhật
      const dayOfWeek = startDate.getDay(); // 0 (Chủ nhật) -> 6 (Thứ 7)
      const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      startDate.setDate(startDate.getDate() - daysToMonday);
      startDate.setHours(0, 0, 0, 0);
      endDate.setDate(startDate.getDate() + 6);
      endDate.setHours(23, 59, 59, 999);
      break;

      case TimeFilter.LAST_WEEK: {
        const day = currentDate.getDay(); // 0 = Sunday, 1 = Monday, ...
        const daysToMonday = day === 0 ? 6 : day - 1;
      
        // Monday of last week
        startDate.setDate(currentDate.getDate() - daysToMonday - 7);
        startDate.setHours(0, 0, 0, 0);
      
        // Sunday of last week
        endDate.setTime(startDate.getTime()); // Clone chính xác startDate
        endDate.setDate(startDate.getDate() + 6);
        endDate.setHours(23, 59, 59, 999);
        break;
      }

    case TimeFilter.THIS_MONTH:
      startDate.setDate(1);
      startDate.setHours(0, 0, 0, 0);
      break;

    case TimeFilter.LAST_MONTH:
      startDate.setMonth(startDate.getMonth() - 1);
      startDate.setDate(1);
      startDate.setHours(0, 0, 0, 0);
      endDate.setMonth(endDate.getMonth() - 1);
      endDate.setDate(new Date(endDate.getFullYear(), endDate.getMonth() + 1, 0).getDate());
      endDate.setHours(23, 59, 59, 999);
      break;

    case TimeFilter.THIS_QUARTER:
      const currentQuarter = Math.floor(currentDate.getMonth() / 3); // Quý 0-3
      startDate.setMonth(currentQuarter * 3);
      startDate.setDate(1);
      startDate.setHours(0, 0, 0, 0);
      break;

    case TimeFilter.LAST_QUARTER:
      const lastQuarter = Math.floor(currentDate.getMonth() / 3) - 1;
      const lastQuarterStartMonth = lastQuarter < 0 ? 9 : lastQuarter * 3;
      startDate.setMonth(lastQuarterStartMonth);
      startDate.setDate(1);
      startDate.setHours(0, 0, 0, 0);
      endDate.setMonth(lastQuarterStartMonth + 3);
      endDate.setDate(0); // Ngày cuối tháng trước
      endDate.setHours(23, 59, 59, 999);
      if (lastQuarter < 0) {
        startDate.setFullYear(startDate.getFullYear() - 1);
        endDate.setFullYear(endDate.getFullYear() - 1);
      }
      break;

    case TimeFilter.THIS_YEAR:
      startDate.setMonth(0);
      startDate.setDate(1);
      startDate.setHours(0, 0, 0, 0);
      break;

    case TimeFilter.LAST_YEAR:
      startDate.setFullYear(startDate.getFullYear() - 1);
      startDate.setMonth(0);
      startDate.setDate(1);
      startDate.setHours(0, 0, 0, 0);
      endDate.setFullYear(endDate.getFullYear() - 1);
      endDate.setMonth(11);
      endDate.setDate(31);
      endDate.setHours(23, 59, 59, 999);
      break;

    case TimeFilter.THIS_MONTH_LUNAR:
    case TimeFilter.LAST_MONTH_LUNAR:
      // TODO: Cần thư viện hoặc logic để xử lý âm lịch
      // Tạm thời để giống THIS_MONTH và LAST_MONTH
      if (timeFilter === TimeFilter.THIS_MONTH_LUNAR) {
        startDate.setDate(1);
        startDate.setHours(0, 0, 0, 0);
      } else {
        startDate.setMonth(startDate.getMonth() - 1);
        startDate.setDate(1);
        startDate.setHours(0, 0, 0, 0);
        endDate.setMonth(endDate.getMonth() - 1);
        endDate.setDate(new Date(endDate.getFullYear(), endDate.getMonth() + 1, 0).getDate());
        endDate.setHours(23, 59, 59, 999);
      }
      break;

    case TimeFilter.CUSTOM:
    default:
      // Sẽ sử dụng startDate và endDate từ filters, không cần tính toán ở đây
      break;
  }

  return { startDate, endDate };
};