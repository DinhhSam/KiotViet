import React from 'react';
import { Block, CheckBox, Image, Text } from '@components';

export type Column = {
  key: string;
  title: string | React.ReactNode;
  render?: (val: any, row?: any) => React.ReactNode;
  width?: number;
};

export const EmployeeColumnKeys = {
  CHECKBOX: 'checkbox',
  AVATAR: 'avatar',
  EMPLOYEE_CODE: 'employeeCode',
  TIMEKEEPING_CODE: 'timekeepingCode',
  FULL_NAME: 'fullName',
  PHONE: 'phone',
  ID_CARD: 'idCard',
  DEBT: 'debt',
  NOTE: 'note',
  MOBILE_DEVICE: 'mobileDevice',
  BIRTHDAY: 'birthday',
  GENDER: 'gender',
  EMAIL: 'email',
  FACEBOOK: 'facebook',
  ADDRESS: 'address',
  PAY_BRANCH: 'payBranch',
  WORK_BRANCH: 'workBranch',
  DEPARTMENT: 'department',
  POSITION: 'position',
  START_DATE: 'startDate',
  LOGIN_ACCOUNT: 'loginAccount',
} as const;

export type EmployeeColumnKey = typeof EmployeeColumnKeys[keyof typeof EmployeeColumnKeys];

export interface FullEmployeeColumn extends Column {
  isDefaultVisible: boolean;
}

export const ALL_EMPLOYEE_COLUMNS_DEFINITION: FullEmployeeColumn[] = [
  {
    key: EmployeeColumnKeys.CHECKBOX,
    title: '',
    isDefaultVisible: true,
    width: 30,
  },
  {
    key: EmployeeColumnKeys.AVATAR,
    title: 'Ảnh',
    render: (_, row) => {
      if (row?.avatarUrl && typeof row.avatarUrl === 'string' && row.avatarUrl.startsWith('http')) {
        return (
          <Block className="flex-1 justify-center items-center h-full">
            <Image
              source={{ uri: row.avatarUrl }}
              className="w-8 h-8 rounded-full bg-gray-200"
              resizeMode="cover"
            />
          </Block>
        );
      }
      return (
        <Block className="flex-1 justify-center items-center h-full">
          <Image
            source={require('../../../../../assets/icon.png')} 
            className="w-8 h-8 rounded-full bg-gray-200"
            resizeMode="cover"
          />
        </Block>
      );
    },
    isDefaultVisible: true,
    width: 10,
  },
  {
    key: EmployeeColumnKeys.FULL_NAME,
    title: 'Tên nhân viên',
    render: (name) => (
      <Text type="medium14" className="flex-shrink" numberOfLines={2}>{name}</Text>
    ),
    isDefaultVisible: true,
    width: 180,
  },
  {
    key: EmployeeColumnKeys.EMPLOYEE_CODE,
    title: 'Mã nhân viên',
    isDefaultVisible: true,
    width: 150,
  },
  {
    key: EmployeeColumnKeys.TIMEKEEPING_CODE,
    title: 'Mã chấm công',
    isDefaultVisible: false,
    width: 150,
  },
  {
    key: EmployeeColumnKeys.PHONE,
    title: 'Số điện thoại',
    isDefaultVisible: false,
    width: 200,
  },
  {
    key: EmployeeColumnKeys.ID_CARD,
    title: 'Số CMND/CCCD',
    isDefaultVisible: false,
    width: 200,
  },
  {
    key: EmployeeColumnKeys.DEBT,
    title: 'Nợ và tạm ứng',
    render: (debt) => <Text type="medium14">{debt?.toLocaleString() || '0'}</Text>,
    isDefaultVisible: false,
    width: 200,
  },
  {
    key: EmployeeColumnKeys.NOTE,
    title: 'Ghi chú',
    isDefaultVisible: false,
    width: 200,
  },
  {
    key: EmployeeColumnKeys.MOBILE_DEVICE,
    title: 'Thiết bị di động',
    isDefaultVisible: false,
    width: 200,
  },
  {
    key: EmployeeColumnKeys.BIRTHDAY,
    title: 'Ngày sinh',
    isDefaultVisible: false,
    width: 100,
  },
  {
    key: EmployeeColumnKeys.GENDER,
    title: 'Giới tính',
    isDefaultVisible: false,
    width: 80,
  },
  {
    key: EmployeeColumnKeys.EMAIL,
    title: 'Email',
    isDefaultVisible: false,
    width: 200,
  },
  {
    key: EmployeeColumnKeys.FACEBOOK,
    title: 'Facebook',
    isDefaultVisible: false,
    width: 200,
  },
  {
    key: EmployeeColumnKeys.ADDRESS,
    title: 'Địa chỉ',
    isDefaultVisible: false,
    width: 250,
  },
  {
    key: EmployeeColumnKeys.PAY_BRANCH,
    title: 'Chi nhánh trả lương',
    isDefaultVisible: false,
    width: 200,
  },
  {
    key: EmployeeColumnKeys.WORK_BRANCH,
    title: 'Chi nhánh làm việc',
    isDefaultVisible: false,
    width: 200,
  },
  {
    key: EmployeeColumnKeys.DEPARTMENT,
    title: 'Phòng ban',
    isDefaultVisible: false,
    width: 120,
  },
  {
    key: EmployeeColumnKeys.POSITION,
    title: 'Chức danh',
    isDefaultVisible: false,
    width: 120,
  },
  {
    key: EmployeeColumnKeys.START_DATE,
    title: 'Ngày vào làm',
    isDefaultVisible: false,
    width: 120,
  },
  {
    key: EmployeeColumnKeys.LOGIN_ACCOUNT,
    title: 'Tài khoản đăng nhập',
    isDefaultVisible: false,
    width: 150,
  },
];