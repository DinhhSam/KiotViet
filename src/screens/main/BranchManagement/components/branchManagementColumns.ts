import { ReactNode } from 'react';
export interface ColumnDefinition {
  key: string;
  title: string | ReactNode; 
  render?: (val: any, row?: any) => ReactNode; 
}

export const allBranchColumns: ColumnDefinition[] = [
  {
    key: 'branchName',
    title: 'Tên chi nhánh'
  },
  {
    key: 'address',
    title: 'Địa chỉ'
  },
  {
    key: 'phone1',      
    title: 'Điện thoại'
  },
  {
    key: 'userCount',
    title: 'SL người dùng',
  },
  {
    key: 'status',
    title: 'Trạng thái',
  },
];

export const defaultVisibleColumns = ['branchName', 'address', 'phone1'];