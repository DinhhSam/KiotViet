import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import React from 'react';
import { ScrollView } from 'react-native';

type Column = {
  key: string;
  title: string;
  render?: (val: any, row?: any) => React.ReactNode;
};

type ReusableTableProps = {
  columns: Column[];
  data: any[];

  // Các style props
  containerClassName?: string;
  headerRowClassName?: string;
  headerCellClassName?: string;
  rowClassName?: string;
  cellClassName?: string;
};

export const Table: React.FC<ReusableTableProps> = ({
  columns,
  data,
  containerClassName = '',
  headerRowClassName = '',
  headerCellClassName = '',
  rowClassName = '',
  cellClassName = '',
}) => {
  return (
    <ScrollView horizontal>
      <Block className={containerClassName}>
        {/* Header */}
        <Block className={`flex-row ${headerRowClassName}`}>
          {columns.map((col) => (
            <Text key={col.key} type="medium14" className={headerCellClassName}>
              {col.title}
            </Text>
          ))}
        </Block>

        {/* Rows */}
        {data.map((row, rowIndex) => (
          <Block key={rowIndex} className={`flex-row ${rowClassName}`}>
            {columns.map((col) => (
              <Text key={col.key} type="medium14" className={cellClassName}>
                {col.render ? col.render(row[col.key], row) : row[col.key]}
              </Text>
            ))}
          </Block>
        ))}
      </Block>
    </ScrollView>
  );
};
