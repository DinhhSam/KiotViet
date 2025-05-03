import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Container, Block, Table, Text } from '@components';
import { Alert } from 'react-native';
import { CashLedgerHeader } from './components/CashLedgerHeader';
import { CashLedgerSummary } from './components/CashLedgerSummary';
import { EmptyLedgerState } from './components/EmptyLedgerState';
import { ColumnSelectorModal } from './components/ColumnSelectorModal';
import { AddTransactionModal } from './components/AddTransactionModal';
import ExportCashbookExcel, { ExportCashbookRef } from '@components/common/ExportCashbookExcel'; 
import { getAllPossibleColumns } from './utils/columns';
import { Transaction, Column } from './types';
import { FilterModal, CashBookFilters } from './components/FilterModal';

export const CashBookScreen = () => {
  // --- State Chính ---
  const [isLoading, setIsLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]); 
  const [selected, setSelected] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('Theo mã phiếu');
  const [isColumnSelectorVisible, setIsColumnSelectorVisible] = useState(false);
  const [visibleColumnKeys, setVisibleColumnKeys] = useState<string[]>([
    'checkbox', 'star', 'time', 'transactionType', 
  ]);
  const [isAddReceiptVisible, setIsAddReceiptVisible] = useState(false);
  const [isAddPaymentVisible, setIsAddPaymentVisible] = useState(false);
  const exportExcelRef = useRef<ExportCashbookRef>(null);

  // --- State cho Filter Modal ---
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);

  const [activeFilters, setActiveFilters] = useState<CashBookFilters>({
    ledgerType: null,
    timeRangePreset: 'thisMonth',
    startDate: null,
    endDate: null,
    voucherTypes: [],
    categories: [],
    statuses: ['completed'],
});

  // --- Hàm Xử Lý Sự Kiện ---

  // --- Hàm xử lý cho Filter Modal ---
  const openFilterModal = () => setIsFilterModalVisible(true);
  const closeFilterModal = () => setIsFilterModalVisible(false);
  // Hàm này chỉ đóng modal và log
  const applyFilters = (newFilters: CashBookFilters) => {
      console.log("Filters selected (but not applied to table yet):", newFilters);
      closeFilterModal(); 
  };

  // --- Các hàm xử lý khác giữ nguyên ---
  const handleSearch = (text: string) => setSearchTerm(text);
  const handleSearchTypePress = () => console.log('Search type pressed');
  const handleMoreActions = () => setIsColumnSelectorVisible(true);
  const handleAddReceipt = () => setIsAddReceiptVisible(true);
  const handleAddPayment = () => setIsAddPaymentVisible(true);
  const closeAddReceiptModal = () => setIsAddReceiptVisible(false);
  const closeAddPaymentModal = () => setIsAddPaymentVisible(false);

  const handleTriggerExport = () => {
    if (!transactions || transactions.length === 0) {
        Alert.alert('Thông báo', 'Không có dữ liệu để xuất file.');
        return;
    }
    if(columnsForExport.length === 0) {
        Alert.alert('Lỗi', 'Không xác định được cột để xuất.');
        return;
    }
    exportExcelRef.current?.exportDataToExcel(); 
  };

  // --- Toggle Functions ---
   const toggleSelectAll = () => {
      if (selected.length === transactions.length && transactions.length > 0) {
          setSelected([]);
      } else {
          setSelected(transactions.map(t => t.id));
      }
   };
  const toggleSelect = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };
  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };


  // --- Lấy Dữ Liệu  ---
   const fetchData = async () => {
    setIsLoading(true);
    try {
        const fetchedData: Transaction[] = [
             { id: 'PT001', voucherCode: 'PT001', time: '10/08/2024 09:30', transactionType: 'Thu', amount: 1000000, partner: 'Khách A', partnerCode: 'KA', phone: '090...', address: '123 Đường ABC', status: 'Hoàn thành', notes: 'Thu tiền hàng đợt 1', ledgerType: 'Tiền mặt' },
             { id: 'PC001', voucherCode: 'PC001', time: '10/08/2024 10:15', transactionType: 'Chi', amount: 500000, partner: 'NCC B', partnerCode: 'NCCB', phone: '091...', address: '456 Đường XYZ', notes: 'Thanh toán tiền hàng', ledgerType: 'Tiền mặt', status: 'Hoàn thành' },
             { id: 'PT002', voucherCode: 'PT002', time: '10/08/2024 11:00', transactionType: 'Thu', amount: 2500000, partner: 'Khách C', partnerCode: 'KC', transferContent: 'TT HĐ 123', accountName: 'Nguyễn Văn C', accountNumber: '123456789', status: 'Hoàn thành', ledgerType: 'Ngân hàng' },
             { id: 'PC002', voucherCode: 'PC002', time: '05/07/2024 14:00', transactionType: 'Chi', amount: 200000, partner: 'NCC D', partnerCode: 'NCCD', phone: '092...', address: '789 Đường KLM', notes: 'Chi phí văn phòng', ledgerType: 'Tiền mặt', status: 'Đã hủy' },
         ];
        await new Promise(resolve => setTimeout(resolve, 500));
        setTransactions(fetchedData);
    } catch (error) {
        console.error("Lỗi khi lấy dữ liệu sổ quỹ:", error);
        setTransactions([]);
    } finally {
        setIsLoading(false);
    }
};

  useEffect(() => {
    fetchData();
  }, []);

  // --- Tính toán Cột ---
  const allPossibleColumns: Column[] = useMemo(() => {
      return getAllPossibleColumns({
          selected, favorites, transactions, toggleSelectAll, toggleSelect, toggleFavorite,
      });
  }, [selected, favorites, transactions]);

  const visibleColumns = useMemo(() => {
      const filtered = allPossibleColumns.filter(col => visibleColumnKeys.includes(col.key));
      const sorted = filtered.sort((a, b) => visibleColumnKeys.indexOf(a.key) - visibleColumnKeys.indexOf(b.key));
      return sorted;
  }, [allPossibleColumns, visibleColumnKeys]);

  const columnsForExport = useMemo(() => {
      const filtered = allPossibleColumns.filter(col => col.key !== 'checkbox' && col.key !== 'star');
      return filtered;
  }, [allPossibleColumns]);

  // --- Hàm xử lý thay đổi cột hiển thị ---
  const handleColumnVisibilityChange = (key: string, isVisible: boolean) => {
     setVisibleColumnKeys(prevKeys => {
        const newKeys = new Set(prevKeys);
        if (isVisible) { newKeys.add(key); }
        else { if (key !== 'checkbox' && key !== 'star') { newKeys.delete(key); } }
        const orderedKeys = allPossibleColumns.map(col => col.key);
        return orderedKeys.filter(k => newKeys.has(k));
     });
  };


  // --- Render ---
  return (
    <Container className="bg-gray-200">
      <CashLedgerHeader
        searchTerm={searchTerm}
        filterType={filterType}
        handleFilterPress={openFilterModal} 
        handleSearch={handleSearch}
        handleSearchTypePress={handleSearchTypePress}
        handleMoreActions={handleMoreActions}
        handleAddReceipt={handleAddReceipt}
        handleAddPayment={handleAddPayment}
        handleExportPress={handleTriggerExport}
      />

      <CashLedgerSummary />

      {/* Phần bảng */}
      <Block className="flex-1 mt-2 bg-white rounded-lg overflow-hidden mt-10">
             {isLoading ? (
                <Block className="flex-1 items-center justify-center">
                    <Text type='regular14' className='mt-2 text-gray-500'>Đang tải dữ liệu...</Text>
                </Block>
             ) : transactions.length > 0 ? ( 
                 visibleColumns.length > 0 ? (
                    <Table
                       columns={visibleColumns}
                       data={transactions}     
                       containerClassName="flex-1"
                       headerRowClassName="bg-blue-100 justify-center items-center p-3"
                       headerCellClassName="text-gray-700 font-medium "
                       rowClassName="border-b border-gray-100 py-2.5 px-3"
                       cellClassName="text-gray-800 text-xs"
                       itemsPerPage={15}
                    />
                 ) : (
                     <Block className="flex-1 items-center justify-center p-4">
                        <Text type='regular14' className='text-center text-gray-500'>
                            Không có cột nào được chọn để hiển thị.
                        </Text>
                    </Block>
                 )
             ) : (
                <EmptyLedgerState /> 
             )}
      </Block>

       {/* Component Export  */}
       <Block style={{ position: 'absolute', top: -1000, left: -1000, opacity: 0 }} pointerEvents="none">
         <ExportCashbookExcel
           ref={exportExcelRef}
           transactions={transactions}
           columnsToExport={columnsForExport}
         />
       </Block>

      {/* Modal chọn cột */}
      <ColumnSelectorModal
        isVisible={isColumnSelectorVisible}
        onClose={() => setIsColumnSelectorVisible(false)}
        allPossibleColumns={allPossibleColumns}
        currentVisibleKeys={visibleColumnKeys}
        onVisibilityChange={handleColumnVisibilityChange}
      />

      {/* Modals AddTransaction */}
      <AddTransactionModal isVisible={isAddReceiptVisible} onClose={closeAddReceiptModal} type="receipt" />
      <AddTransactionModal isVisible={isAddPaymentVisible} onClose={closeAddPaymentModal} type="payment" />

      {/* --- Render FilterModal --- */}
      <FilterModal
          isVisible={isFilterModalVisible} 
          onClose={closeFilterModal}       
          onApply={applyFilters}           
          initialFilters={activeFilters}   
      />
    </Container>
  );
};