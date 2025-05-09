import { TimeFilter } from "./FillterTimer";

interface DateRange {
  startDate: Date;
  endDate: Date;
}

export const calculateDateRange = (timeFilter: TimeFilter, currentDate: Date = new Date()): DateRange => {
  const startDate = new Date(currentDate);
  const endDate = new Date(currentDate);

  // Đặt múi giờ về UTC để tránh lệch
  startDate.setUTCHours(0, 0, 0, 0);
  endDate.setUTCHours(23, 59, 59, 999);

  switch (timeFilter) {
    case TimeFilter.TODAY:
      break;

    case TimeFilter.YESTERDAY:
      startDate.setUTCDate(startDate.getUTCDate() - 1);
      endDate.setUTCDate(endDate.getUTCDate() - 1);
      break;

    case TimeFilter.LAST_7_DAYS:
      startDate.setUTCDate(startDate.getUTCDate() - 6);
      break;

    case TimeFilter.LAST_30_DAYS:
      startDate.setUTCDate(startDate.getUTCDate() - 29);
      break;

    case TimeFilter.THIS_WEEK:
      const dayOfWeek = startDate.getUTCDay(); // 0 (Chủ nhật) -> 6 (Thứ 7)
      const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      startDate.setUTCDate(startDate.getUTCDate() - daysToMonday);
      endDate.setUTCDate(startDate.getUTCDate() + 6);
      break;

    case TimeFilter.LAST_WEEK: {
      const day = currentDate.getUTCDay();
      const daysToMonday = day === 0 ? 6 : day - 1;
      startDate.setUTCDate(currentDate.getUTCDate() - daysToMonday - 7);
      endDate.setTime(startDate.getTime());
      endDate.setUTCDate(startDate.getUTCDate() + 6);
      break;
    }

    case TimeFilter.THIS_MONTH:
      startDate.setUTCDate(1);
      break;

    case TimeFilter.LAST_MONTH:
      startDate.setUTCMonth(startDate.getUTCMonth() - 1);
      startDate.setUTCDate(1);
      endDate.setUTCMonth(endDate.getUTCMonth() - 1);
      endDate.setUTCDate(new Date(endDate.getUTCFullYear(), endDate.getUTCMonth() + 1, 0).getUTCDate());
      break;

    case TimeFilter.THIS_QUARTER:
      const currentQuarter = Math.floor(currentDate.getUTCMonth() / 3);
      startDate.setUTCMonth(currentQuarter * 3);
      startDate.setUTCDate(1);
      break;

    case TimeFilter.LAST_QUARTER:
      const lastQuarter = Math.floor(currentDate.getUTCMonth() / 3) - 1;
      const lastQuarterStartMonth = lastQuarter < 0 ? 9 : lastQuarter * 3;
      startDate.setUTCMonth(lastQuarterStartMonth);
      startDate.setUTCDate(1);
      endDate.setUTCMonth(lastQuarterStartMonth + 3);
      endDate.setUTCDate(0);
      if (lastQuarter < 0) {
        startDate.setUTCFullYear(startDate.getUTCFullYear() - 1);
        endDate.setUTCFullYear(endDate.getUTCFullYear() - 1);
      }
      break;

    case TimeFilter.THIS_YEAR:
      startDate.setUTCMonth(0);
      startDate.setUTCDate(1);
      break;

    case TimeFilter.LAST_YEAR:
      startDate.setUTCFullYear(startDate.getUTCFullYear() - 1);
      startDate.setUTCMonth(0);
      startDate.setUTCDate(1);
      endDate.setUTCFullYear(endDate.getUTCFullYear() - 1);
      endDate.setUTCMonth(11);
      endDate.setUTCDate(31);
      break;

    case TimeFilter.THIS_MONTH_LUNAR:
    case TimeFilter.LAST_MONTH_LUNAR:
      if (timeFilter === TimeFilter.THIS_MONTH_LUNAR) {
        startDate.setUTCDate(1);
      } else {
        startDate.setUTCMonth(startDate.getUTCMonth() - 1);
        startDate.setUTCDate(1);
        endDate.setUTCMonth(endDate.getUTCMonth() - 1);
        endDate.setUTCDate(new Date(endDate.getUTCFullYear(), endDate.getUTCMonth() + 1, 0).getUTCDate());
      }
      break;

    case TimeFilter.CUSTOM:
    default:
      break;
  }

  return { startDate, endDate };
};