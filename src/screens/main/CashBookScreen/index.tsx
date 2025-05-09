import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Container, Block, Table, Text } from '@components';
import { Alert, ActivityIndicator } from 'react-native';
import { CashLedgerHeader } from './components/CashLedgerHeader';
import { CashLedgerSummary } from './components/CashLedgerSummary';
import { EmptyLedgerState } from './components/EmptyLedgerState';
import { ColumnSelectorModal } from './components/ColumnSelectorModal';
import { AddTransactionModal } from './components/AddTransactionModal';
import ExportCashbookExcel, { ExportCashbookRef } from '@components/common/ExportCashbookExcel';
import { getAllPossibleColumns } from './utils/columns';
import { Transaction, Column } from './types';
import { FilterModal, CashBookFilters } from './components/FilterModal';
import TransactionDetailView from './components/TransactionDetailView';
import TransactionService from '../../../firebase/service/transactionService';
import { useAppSelector } from '@hooks';

interface FundSummary {
  beginningFund: number;
  totalRevenue: number;
  totalExpense: number;
  currentFund: number;
}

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
    'checkbox', 'star', 'voucherCode', 'time', 'transactionType', 'amount',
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

  // --- State cho dữ liệu từ Firebase ---
  const [fundSummary, setFundSummary] = useState<FundSummary>({
    beginningFund: 0,
    totalRevenue: 0,
    totalExpense: 0,
    currentFund: 0,
  });

  // --- Lấy branchId từ Redux ---
  const authState = useAppSelector((state) => state.root?.auth);
  const user = authState?.user;
  const branchId = user?.branch;

  // --- Hàm Xử Lý Sự Kiện ---
  const openFilterModal = () => setIsFilterModalVisible(true);
  const closeFilterModal = () => setIsFilterModalVisible(false);
  const applyFilters = (newFilters: CashBookFilters) => {
    console.log('Filters selected:', newFilters);
    setActiveFilters(newFilters);
    closeFilterModal();
  };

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
    if (columnsForExport.length === 0) {
      Alert.alert('Lỗi', 'Không xác định được cột để xuất.');
      return;
    }
    exportExcelRef.current?.exportDataToExcel();
  };

  // --- Callback khi tạo phiếu thành công ---
  const handleTransactionCreated = () => {
    fetchData();
    fetchFundData();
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

  // --- Lấy dữ liệu quỹ từ Firestore ---
  const fetchFundData = async () => {
    try {
      if (!branchId) {
        throw new Error('Không tìm thấy branchId. Vui lòng đăng nhập lại.');
      }

      const startDate = activeFilters.startDate || new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      const endDate = activeFilters.endDate || new Date();

      const beginningFund = await TransactionService.calculateBeginningFundFromFirestore(branchId, startDate);
      const summary = await TransactionService.calculateFundSummaryFromFirestore(branchId, startDate, endDate, beginningFund);
      setFundSummary(summary);
    } catch (error) {
      console.error('Lỗi khi lấy dữ liệu quỹ:', error);
      Alert.alert('Lỗi', 'Không thể tải dữ liệu quỹ. Vui lòng thử lại.');
    }
  };

  // --- Lấy Dữ Liệu Giao Dịch Từ Firestore ---
  const fetchData = async () => {
    setIsLoading(true);
    try {
      if (!branchId) {
        throw new Error('Không tìm thấy branchId. Vui lòng đăng nhập lại.');
      }

      let allTransactions: Transaction[] = [];
      let lastDoc: any = null;
      const limitPerPage = 2000;

      if (searchTerm.trim()) {
        // Tìm kiếm theo ID nếu searchTerm có giá trị
        const transaction = await TransactionService.searchTransactionById(searchTerm.trim(), branchId);
        if (transaction) {
          const createdAt = transaction.createdAt instanceof Date ? transaction.createdAt : new Date(transaction.createdAt);
          const isValidDate = createdAt && !isNaN(createdAt.getTime());
          const finalCreatedAt = isValidDate ? createdAt : new Date();

          allTransactions = [{
            id: transaction.id,
            voucherCode: transaction.id,
            time: finalCreatedAt.toLocaleTimeString('vi-VN'),
            createdTime: finalCreatedAt.toLocaleString('vi-VN'),
            transactionType: transaction.expenseType?.name || (transaction.type === 'REVENUE' ? 'Thu' : 'Chi'),
            amount: transaction.amount || 0,
            partner: transaction.recipient?.name || '',
            recipientName: transaction.recipient?.name || '',
            partnerCode: transaction.relatedPerson || '',
            phone: transaction.phone || '',
            address: transaction.address || '',
            status: transaction.status || 'Hoàn thành',
            notes: transaction.notes || '',
            ledgerType: transaction.fundSource || 'Tiền mặt',
            transferContent: transaction.transferContent || '',
            accountName: transaction.accountName || '',
            accountNumber: transaction.accountNumber || '',
            branchName: transaction.branchName || '',
            branch: transaction.branchId || '',
            paymentReason: transaction.paymentReason || '',
            createdBy: transaction.createdBy || 'Không xác định',
            creator: transaction.createdBy || 'Không xác định',
            employee: transaction.employee || '',
            employeeName: transaction.employee || '',
            payerType: transaction.payerType || '',
            relatedInvoiceId: transaction.relatedInvoiceId || '',
          }];
        } else {
          allTransactions = [];
        }
      } else {
        // Lấy tất cả giao dịch nếu không có searchTerm
        while (true) {
          const { data, lastDoc: newLastDoc } = await TransactionService.filterTransactionsFromFirestore(
            branchId,
            activeFilters,
            1,
            limitPerPage,
            lastDoc
          );

          if (!data || !Array.isArray(data)) {
            console.warn('Dữ liệu trả về từ Firestore không hợp lệ:', data);
            break;
          }

          const mappedData = await Promise.all(data.map(async (tx) => {
            const createdAtRaw = tx.createdAt || new Date().toISOString();
            const createdAt = typeof createdAtRaw === 'string' ? new Date(createdAtRaw) : createdAtRaw instanceof Date ? createdAtRaw : new Date();
            const isValidDate = createdAt && !isNaN(createdAt.getTime());
            const finalCreatedAt = isValidDate ? createdAt : new Date();

            return {
              id: tx.id || '',
              voucherCode: tx.id || '',
              time: finalCreatedAt.toLocaleTimeString('vi-VN'),
              createdTime: finalCreatedAt.toLocaleString('vi-VN'),
              transactionType: tx.expenseType?.name || (tx.type === 'REVENUE' ? 'Thu' : 'Chi'),
              amount: tx.amount || 0,
              partner: tx.recipient?.name || '',
              recipientName: tx.recipient?.name || '',
              partnerCode: tx.relatedPerson || '',
              phone: tx.phone || '',
              address: tx.address || '',
              status: tx.status || 'Hoàn thành',
              notes: tx.notes || '',
              ledgerType: tx.fundSource || 'Tiền mặt',
              transferContent: tx.transferContent || '',
              accountName: tx.accountName || '',
              accountNumber: tx.accountNumber || '',
              branchName: tx.branchName || '',
              branch: tx.branchId || '',
              paymentReason: tx.paymentReason || '',
              createdBy: tx.createdBy || 'Không xác định',
              creator: tx.createdBy || 'Không xác định',
              employee: tx.employee || '',
              employeeName: tx.employee || '',
              payerType: tx.payerType || '',
              relatedInvoiceId: tx.relatedInvoiceId || '',
            };
          }));

          allTransactions.push(...mappedData);

          if (!newLastDoc) {
            break;
          }
          lastDoc = newLastDoc;
        }
      }

      setTransactions(allTransactions);
    } catch (error) {
      console.error('Lỗi khi lấy dữ liệu sổ quỹ:', error);
      Alert.alert('Lỗi', 'Không thể tải dữ liệu. Vui lòng thử lại. Chi tiết: ' + (error.message || 'Không rõ'));
      setTransactions([]);
    } finally {
      setIsLoading(false);
    }
  };

  // --- Gọi dữ liệu khi component mount hoặc khi branchId/activeFilters/searchTerm thay đổi ---
  useEffect(() => {
    if (branchId) {
      fetchData();
      fetchFundData();
    }
  }, [branchId, activeFilters, searchTerm]); 
  // --- Tính toán Cột ---
  const allPossibleColumns: Column[] = useMemo(() => {
    return getAllPossibleColumns({
      selected,
      favorites,
      transactions,
      toggleSelectAll,
      toggleSelect,
      toggleFavorite,
    });
  }, [selected, favorites, transactions]);

  const visibleColumns = useMemo(() => {
    const filtered = allPossibleColumns.filter((col) => visibleColumnKeys.includes(col.key));
    const sorted = filtered.sort((a, b) => visibleColumnKeys.indexOf(a.key) - visibleColumnKeys.indexOf(b.key));
    return sorted;
  }, [allPossibleColumns, visibleColumnKeys]);

  const columnsForExport = useMemo(() => {
    const filtered = allPossibleColumns.filter((col) => col.key !== 'checkbox' && col.key !== 'star');
    return filtered;
  }, [allPossibleColumns]);

  const handleColumnVisibilityChange = (key: string, isVisible: boolean) => {
    setVisibleColumnKeys((prevKeys) => {
      const newKeys = new Set(prevKeys);
      if (isVisible) {
        newKeys.add(key);
      } else {
        if (key !== 'checkbox' && key !== 'star') {
          newKeys.delete(key);
        }
      }
      const orderedKeys = allPossibleColumns.map((col) => col.key);
      return orderedKeys.filter((k) => newKeys.has(k));
    });
  };

  const renderTransactionDetail = (transaction: Transaction) => (
    <TransactionDetailView transaction={transaction} />
  );
  const handleSearchResult = (transaction: any) => {
    // Cập nhật trực tiếp transactions khi tìm thấy
    if (transaction) {
      const createdAt = transaction.createdAt instanceof Date ? transaction.createdAt : new Date(transaction.createdAt);
      const isValidDate = createdAt && !isNaN(createdAt.getTime());
      const finalCreatedAt = isValidDate ? createdAt : new Date();

      const mappedTransaction: Transaction = {
        id: transaction.id,
        voucherCode: transaction.id,
        time: finalCreatedAt.toLocaleTimeString('vi-VN'),
        createdTime: finalCreatedAt.toLocaleString('vi-VN'),
        transactionType: transaction.expenseType?.name || (transaction.type === 'REVENUE' ? 'Thu' : 'Chi'),
        amount: transaction.amount || 0,
        partner: transaction.recipient?.name || '',
        recipientName: transaction.recipient?.name || '',
        partnerCode: transaction.relatedPerson || '',
        phone: transaction.phone || '',
        address: transaction.address || '',
        status: transaction.status || 'Hoàn thành',
        notes: transaction.notes || '',
        ledgerType: transaction.fundSource || 'Tiền mặt',
        transferContent: transaction.transferContent || '',
        accountName: transaction.accountName || '',
        accountNumber: transaction.accountNumber || '',
        branchName: transaction.branchName || '',
        branch: transaction.branchId || '',
        paymentReason: transaction.paymentReason || '',
        createdBy: transaction.createdBy || 'Không xác định',
        creator: transaction.createdBy || 'Không xác định',
        employee: transaction.employee || '',
        employeeName: transaction.employee || '',
        payerType: transaction.payerType || '',
        relatedInvoiceId: transaction.relatedInvoiceId || '',
      };
      setTransactions([mappedTransaction]);
    }
  };

  // --- Render ---
  return (
    <Container className="bg-gray-100">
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
        branchId={branchId || ''} // Truyền branchId
        onSearchResult={handleSearchResult} // Xử lý kết quả
      />

      <CashLedgerSummary
        openingBalance={fundSummary.beginningFund}
        totalIncome={fundSummary.totalRevenue}
        totalExpense={fundSummary.totalExpense}
        closingBalance={fundSummary.currentFund}
      />

      <Block className="flex-1 mt-2 bg-white rounded-t-lg overflow-hidden">
        {isLoading ? (
          <Block className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#0000ff" />
            <Text type="regular14" className="mt-2 text-gray-500">
              Đang tải dữ liệu...
            </Text>
          </Block>
        ) : transactions.length > 0 ? (
          visibleColumns.length > 0 ? (
            <Table
              columns={visibleColumns}
              data={transactions}
              renderRowDetail={renderTransactionDetail}
              itemsPerPage={15}
              containerClassName="flex-1"
              headerRowClassName="bg-gray-50 h-12 border-b border-gray-200 flex flex-row items-center"
              headerCellClassName="text-gray-600 font-semibold px-3 text-xs uppercase"
              rowClassName="border-b border-gray-100 py-0"
              cellClassName="text-gray-700 text-sm px-3 py-3"
            />
          ) : (
            <Block className="flex-1 items-center justify-center p-4">
              <Text type="regular14" className="text-center text-gray-500">
                Không có cột nào được chọn để hiển thị.
              </Text>
            </Block>
          )
        ) : (
          <EmptyLedgerState />
        )}
      </Block>

      <Block style={{ position: 'absolute', top: -1000, left: -1000, opacity: 0 }} pointerEvents="none">
        <ExportCashbookExcel
          ref={exportExcelRef}
          transactions={transactions}
          columnsToExport={columnsForExport}
        />
      </Block>

      <ColumnSelectorModal
        isVisible={isColumnSelectorVisible}
        onClose={() => setIsColumnSelectorVisible(false)}
        allPossibleColumns={allPossibleColumns}
        currentVisibleKeys={visibleColumnKeys}
        onVisibilityChange={handleColumnVisibilityChange}
      />

      <AddTransactionModal
        isVisible={isAddReceiptVisible}
        onClose={closeAddReceiptModal}
        onTransactionCreated={handleTransactionCreated}
        type="receipt"
      />
      <AddTransactionModal
        isVisible={isAddPaymentVisible}
        onClose={closeAddPaymentModal}
        onTransactionCreated={handleTransactionCreated}
        type="payment"
      />

      <FilterModal
        isVisible={isFilterModalVisible}
        onClose={closeFilterModal}
        onApply={applyFilters}
        initialFilters={activeFilters}
      />
    </Container>
  );
};