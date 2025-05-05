export enum SalaryType {
  SHIFTS = 'Theo giờ làm việc',
  TIME = 'Theo ca làm viêc;',
  DAY = 'Theo ngày công chuẩn',
  FIXED = 'Cố định',
}
export enum Gender {
  MALE = 'nữ',
  FEMALE = 'nam',
}
export enum BonusType {
  PERSONAL_REVENUE = 'Theo doanh thu cá nhân',
  BRANCH_REVENUE = 'Theo doanh thu chi nhánh/Cửa hàng',
  PERSONAL_PROFIT = 'Theo lợi nhuận gộp cá nhân',
}
export enum Form {
  SUMARY = 'Theo hình thức tổng doanh thu',
  STEP = 'Tính theo nấc thang tổng doanh thu',
  EXCEEDED_MINIMUM = 'Tính theo mức vượt doanh thu tối thiểu',
}
export enum AllowanceType {
  DAILY_FIXED = 'DAILY_FIXED',           // Phụ cấp cố định theo ngày
  MONTHLY_FIXED = 'MONTHLY_FIXED',       // Phụ cấp hàng tháng cố định
  MONTHLY_BY_WORKDAY = 'MONTHLY_BY_WORKDAY' // Phụ cấp hàng tháng tính trên số ngày công chuẩn
}
export enum DeductionType {
  LATE = 'LATE',       // Đi muộn
  EARLY_LEAVE = 'EARLY_LEAVE', // Về sớm
  FIXED = 'FIXED'      // Cố định
}
export enum DeductionConditionType {
  COUNT = 'COUNT',     // Theo số lần
  BLOCK = 'BLOCK'      // Theo block thời gian (ví dụ: mỗi 1 phút)
}
export enum ScopeType {
  SYSTEM = 'SYSTEM',       // Toàn hệ thống
  BRANCH = 'BRANCH'        // Chi nhánh
}
export enum ApplyStatus {
  ACTIVE = 'ACTIVE',       // Áp dụng
  INACTIVE = 'INACTIVE'    // Ngừng áp dụng
}
