import {
  Block,
  Switch,
  Text,
  TextField,
  Button as CustomButton,
  Image,
  Skeleton,
  Table,
} from '@components';
import React from 'react';

export const ListOfGoods = () => {

  return (
    <Block>
      <Table
        data={orders}
        columns={columns}
        containerClassName="min-w-full"
        headerRowClassName="bg-blue-200 p-2"
        headerCellClassName="text-blue-700 font-bold w-32"
        rowClassName="bg-white border-b border-gray-200 py-2"
        cellClassName="text-gray-700 w-32 px-2"
      />
    </Block>
  );
};
