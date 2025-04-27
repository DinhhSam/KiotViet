import { Block } from '@components/base/Block';
import { Text } from '@components/base/Text';
import React, { useState, useEffect } from 'react';
import { ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
export type Column = {
  key: string;
  title: string | React.ReactNode;
  render?: (val: any, row?: any) => React.ReactNode;
};

type ReusableTableProps = {
  columns: Column[];
  data: any[];
  containerClassName?: string;
  headerRowClassName?: string;
  headerCellClassName?: string;
  rowClassName?: string;
  cellClassName?: string;
  itemsPerPage?: number;
  renderRowDetail?: (row: any) => React.ReactNode; // Thêm prop để render nội dung chi tiết
};

export const Table: React.FC<ReusableTableProps> = ({
  columns,
  data,
  containerClassName = '',
  headerRowClassName = '',
  headerCellClassName = '',
  rowClassName = '',
  cellClassName = '',
  itemsPerPage = 15,
  renderRowDetail,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [columnWidth, setColumnWidth] = useState(120);
  const [selectedRowIndex, setSelectedRowIndex] = useState<number | null>(null); // Theo dõi dòng được chọn

  const screenWidth = Dimensions.get('window').width;

  useEffect(() => {
    const totalColumns = columns.length;
    const calculatedWidth = screenWidth / totalColumns;
    setColumnWidth(calculatedWidth);
  }, [columns, screenWidth]);

  const totalItems = data.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = data.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      setSelectedRowIndex(null); // Đóng chi tiết khi chuyển trang
    }
  };

  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxPagesToShow = 5;
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

    if (endPage - startPage + 1 < maxPagesToShow) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
    }
    return pageNumbers;
  };

  const handleRowPress = (index: number) => {
    // Nếu dòng đã được chọn, đóng nó; nếu không, mở dòng mới
    setSelectedRowIndex(selectedRowIndex === index ? null : index);
  };

  return (
    <Block className={`flex-1 ${containerClassName}`}>
      {/* Header */}
      <Block className={`h-14 flex-row ${headerRowClassName}`}>
        {columns.map((col) => (
          <Text
            key={col.key}
            type="medium14"
            className={`flex-1 ${headerCellClassName}`}
            style={{ width: columnWidth }}
            numberOfLines={1}>
            {col.title}
          </Text>
        ))}
      </Block>

      {/* Content */}
      <ScrollView
        nestedScrollEnabled={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-start' }}>
        <Block className="flex-1">
          {currentData.map((row, rowIndex) => {
            const adjustedIndex = startIndex + rowIndex; // Index thực tế trong toàn bộ dữ liệu
            return (
              <React.Fragment key={rowIndex}>
                <TouchableOpacity onPress={() => handleRowPress(adjustedIndex)} activeOpacity={0.7}>
                  <Block className={`flex-row ${rowClassName}`}>
                    {columns.map((col) => (
                      <Text
                        key={col.key}
                        type="medium14"
                        className={`flex-1 ${cellClassName}`}
                        style={{ width: columnWidth }}
                        numberOfLines={2}>
                        {col.render ? col.render(row[col.key], row) : row[col.key]}
                      </Text>
                    ))}
                  </Block>
                </TouchableOpacity>

                {/* Hiển thị chi tiết nếu dòng được chọn */}
                {selectedRowIndex === adjustedIndex && renderRowDetail && (
                  <Block className="border-b border-gray-200 bg-gray-50 p-4">
                    {renderRowDetail(row)}
                  </Block>
                )}
              </React.Fragment>
            );
          })}
        </Block>
      </ScrollView>

      {/* Footer (Pagination + Status in one row) */}
      {totalPages > 1 && (
        <Block className="h-24 rounded-lg bg-gray-100 px-4 py-2">
          <Block className="flex-col items-center justify-between">
            {/* Navigation Buttons and Page Numbers */}
            <Block className="flex-row items-center">
              {/* Nút về trang đầu */}
              <TouchableOpacity
                onPress={() => goToPage(1)}
                disabled={currentPage === 1}
                className="p-2">
                <AntDesign
                  name="stepbackward"
                  size={16}
                  color={currentPage === 1 ? '#9CA3AF' : '#3B82F6'}
                />
              </TouchableOpacity>

              {/* Nút trang trước */}
              <TouchableOpacity
                onPress={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-2">
                <AntDesign
                  name="caretleft"
                  size={16}
                  color={currentPage === 1 ? '#9CA3AF' : '#3B82F6'}
                />
              </TouchableOpacity>

              {getPageNumbers().map((page) => (
                <TouchableOpacity
                  key={page}
                  onPress={() => goToPage(page)}
                  className={`mx-1 rounded px-3 py-1 ${
                    currentPage === page ? 'bg-green-500' : 'bg-gray-200'
                  }`}>
                  <Text
                    type="medium14"
                    className={`text-base ${currentPage === page ? 'text-white' : 'text-gray-800'}`}>
                    {page}
                  </Text>
                </TouchableOpacity>
              ))}
              {totalPages > 5 && currentPage < totalPages - 2 && (
                <Text type="medium14" className="mx-1 text-base">
                  ...
                </Text>
              )}

              {/* Nút trang sau */}
              <TouchableOpacity
                onPress={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-2">
                <AntDesign
                  name="caretright"
                  size={16}
                  color={currentPage === totalPages ? '#9CA3AF' : '#3B82F6'}
                />
              </TouchableOpacity>

              {/* Nút về trang cuối */}
              <TouchableOpacity
                onPress={() => goToPage(totalPages)}
                disabled={currentPage === totalPages}
                className="p-2">
                <AntDesign
                  name="stepforward"
                  size={16}
                  color={currentPage === totalPages ? '#9CA3AF' : '#3B82F6'}
                />
              </TouchableOpacity>
            </Block>

            {/* Pagination Status */}
            <Text type="medium14" className="mt-2 text-xs text-gray-600">
              Hiển thị {startIndex + 1} - {Math.min(endIndex, totalItems)} / Tổng số {totalItems}{' '}
              hàng hóa
            </Text>
          </Block>
        </Block>
      )}
    </Block>
  );
};
