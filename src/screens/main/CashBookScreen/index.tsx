import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Container, Block, Table, Text } from '@components';
import { Alert, ActivityIndicator } from 'react-native';
import { CashLedgerHeader } from './components/CashLedgerHeader';
import { CashLedgerSummary } from './components/CashLedgerSummary';
import { ColumnSelectorModal } from './components/ColumnSelectorModal';
import { AddTransactionModal } from './components/AddTransactionModal';
import ExportCashbookExcel, { ExportCashbookRef } from '@components/common/ExportCashbookExcel';
import { getAllPossibleColumns } from './utils/columns';
import { Transaction, Column } from './types';
import { CashBookFilters } from './components/FilterModal';
import TransactionDetailView from './components/TransactionDetailView';
import TransactionService from '../../../firebase/service/transactionService';
import { useAppSelector } from '@hooks';
import { TransactionType, TransactionStatus, FundSource } from '../../../firebase/enums/transaction';
import { TransactionFilter, TransactionDTO } from '../../../firebase/types/transaction';

interface FundSummary {
  beginningFund: number;
  totalRevenue: number;
  totalExpense: number;
  currentFund: number;
}

const mapCashBookFiltersToTransactionFilter = (filters: CashBookFilters, branchId: string): TransactionFilter => {
  const transactionFilter: TransactionFilter = {
    branchId,
  };

  if (filters.ledgerType) {
    const fundSourceMap: Record<string, string> = {
      cash: 'Tiền mặt',
      bank: 'Ngân hàng',
      ewallet: 'Ví điện tử',
    };
    transactionFilter.fundSource = fundSourceMap[filters.ledgerType] || 'Tiền mặt';
  }

  if (filters.voucherTypes?.length === 1) {
    transactionFilter.type =
      filters.voucherTypes[0] === 'receipt' ? TransactionType.REVENUE : TransactionType.EXPENSE;
  }

  if (filters.categorySearchTerm) {
    transactionFilter.expenseType = { name: filters.categorySearchTerm };
  }

  if (filters.statuses?.length === 1) {
    const statusMap: Record<string, string> = {
      completed: 'Đã thanh toán',
      cancelled: 'Đã hủy',
    };
    transactionFilter.status = statusMap[filters.statuses[0]];
  }

  if (filters.businessResultAccounting) {
    transactionFilter.isAccounted = filters.businessResultAccounting === 'accounted';
  }

  if (filters.creatorSearchTerm) {
    transactionFilter.createdBy = filters.creatorSearchTerm;
  }

  if (filters.employeeSearchTerm) {
    transactionFilter.recipientName = filters.employeeSearchTerm;
  }

  if (filters.partnerFilterMode === 'specific') {
    if (filters.partnerSearchTerm) {
      transactionFilter.recipientName = filters.partnerSearchTerm;
    }
    if (filters.partnerPhone) {
      transactionFilter.phone = filters.partnerPhone;
    }
  }

  if (filters.timeRangePreset === 'thisMonth') {
    const now = new Date();
    transactionFilter.fromDate = new Date(now.getFullYear(), now.getMonth(), 1);
    transactionFilter.toDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  } else if (filters.startDate && filters.endDate) {
    transactionFilter.fromDate = filters.startDate;
    transactionFilter.toDate = filters.endDate;
  }

  //console.log('Mapped TransactionFilter:', transactionFilter);
  return transactionFilter;
};

export const CashBookScreen = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('Theo mã phiếu');
  const [isColumnSelectorVisible, setIsColumnSelectorVisible] = useState(false);
  const [visibleColumnKeys, setVisibleColumnKeys] = useState<string[]>([
    'checkbox',
    'star',
    'voucherCode',
    'time',
    'transactionType',
    'amount',
  ]);
  const [isAddReceiptVisible, setIsAddReceiptVisible] = useState(false);
  const [isAddPaymentVisible, setIsAddPaymentVisible] = useState(false);
  const exportExcelRef = useRef<ExportCashbookRef>(null);
  const [activeFilters, setActiveFilters] = useState<CashBookFilters>({
    ledgerType: null,
    timeRangePreset: 'thisMonth',
    startDate: null,
    endDate: null,
    voucherTypes: [],
    categorySearchTerm: '',
    statuses: [],
    itemsPerPage: 15,
    partnerFilterMode: 'all',
    partnerSearchTerm: '',
    partnerPhone: '',
    includeInDebt: null,
  });
  const [fundSummary, setFundSummary] = useState<FundSummary>({
    beginningFund: 0,
    totalRevenue: 0,
    totalExpense: 0,
    currentFund: 0,
  });
  const [lastDoc, setLastDoc] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const authState = useAppSelector((state) => state.root?.auth);
  const branchId = authState?.user?.branch;

  const applyFilters = useCallback(
    (newFilters: CashBookFilters) => {
      //console.log('Applying filters:', newFilters);
      setActiveFilters(newFilters);
      setTransactions([]);
      setPage(1);
      setLastDoc(null);
      setHasMore(true);
      setSearchTerm('');
      fetchData(newFilters, true);
    },
    []
  );


  const handleTriggerExport = () => {
    if (!transactions.length) {
      Alert.alert('Thông báo', 'Không có dữ liệu để xuất file.');
      return;
    }
    if (columnsForExport.length === 0) {
      Alert.alert('Lỗi', 'Không xác định được cột để xuất.');
      return;
    }
    exportExcelRef.current?.exportDataToExcel();
  };

  const handleTransactionCreated = useCallback(
  (newTransactionData: TransactionDTO & { id: string }) => {
    const newTransaction = mapTransactionToTableData(newTransactionData);
    setTransactions((prev) => [newTransaction, ...prev]);
    setPage(1);
    setLastDoc(null);
    setHasMore(true);
    fetchFundData();
  },
  [fetchFundData, mapTransactionToTableData]
);


  const toggleSelectAll = () => {
    if (selected.length === transactions.length && transactions.length > 0) {
      setSelected([]);
    } else {
      setSelected(transactions.map((t) => t.id));
    }
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const fetchFundData = useCallback(async () => {
    if (!branchId) return;

    try {
      const startDate = activeFilters.startDate || new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      const endDate = activeFilters.endDate || new Date();

      const beginningFund = await TransactionService.calculateBeginningFundFromFirestore(branchId, startDate);
      const summary = await TransactionService.calculateFundSummaryFromFirestore(
        branchId,
        startDate,
        endDate,
        beginningFund
      );
      setFundSummary(summary);
    } catch (error) {
      //console.error('Lỗi khi lấy dữ liệu quỹ:', error);
      Alert.alert('Lỗi', 'Không thể tải dữ liệu quỹ. Vui lòng thử lại.');
    }
  }, [branchId, activeFilters.startDate, activeFilters.endDate]);

  const mapTransactionToTableData = useCallback((tx: TransactionDTO & { id: string }): Transaction => {
    let createdAt: Date;
    if (tx.createdAt instanceof Date) {
      createdAt = tx.createdAt;
    } else if (typeof tx.createdAt === 'string') {
      createdAt = new Date(tx.createdAt);
    } else if (tx.createdAt && typeof tx.createdAt === 'object' && 'toDate' in tx.createdAt) {
      createdAt = tx.createdAt.toDate();
    } else {
      createdAt = new Date(tx.date || new Date());
    }

    if (!createdAt || isNaN(createdAt.getTime())) {
      createdAt = new Date(tx.date || new Date());
    }

    let transactionType = 'Không xác định';
    if (typeof tx.expenseType === 'string') {
      transactionType = tx.expenseType;
    } else if (tx.expenseType?.name) {
      transactionType = tx.expenseType.name;
    } else if (tx.type === TransactionType.REVENUE) {
      transactionType = 'Thu';
    } else if (tx.type === TransactionType.EXPENSE) {
      transactionType = 'Chi';
    }

    const status = tx.status || 'Đã thanh toán';

    return {
      id: tx.id || '',
      voucherCode: tx.id || '',
      time: createdAt.toLocaleTimeString('vi-VN', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      createdTime: createdAt.toLocaleString('vi-VN'),
      transactionType,
      amount: tx.amount || 0,
      partner: tx.recipient?.name || '',
      recipientName: tx.recipient?.name || '',
      partnerCode: tx.relatedPerson || '',
      phone: tx.phone || '',
      address: tx.address || '',
      status,
      notes: tx.note || '',
      ledgerType: tx.fundSource || 'Tiền mặt',
      transferContent: '',
      accountName: '',
      accountNumber: '',
      branchName: tx.branchId || '',
      branch: tx.branchId || '',
      paymentReason: '',
      createdBy: tx.createdBy || 'Không xác định',
      creator: tx.createdBy || 'Không xác định',
      employee: tx.employee || '',
      employeeName: tx.employee || '',
      payerType: '',
      relatedInvoiceId: '',
    };
  }, []);

  const fetchData = useCallback(
    async (filters: CashBookFilters = activeFilters, reset: boolean = false) => {
      if (!branchId || (isLoading && !reset) || (!reset && !hasMore)) return;

      setIsLoading(true);
      try {
        let allTransactions: Transaction[] = [];
        let newLastDoc: any = reset ? null : lastDoc;
        const limitPerPage = filters.itemsPerPage || 15;
        const currentPage = reset ? 1 : page;

        if (searchTerm.trim()) {
          // Tìm kiếm linh hoạt trên nhiều trường
          const transactionFilter = mapCashBookFiltersToTransactionFilter(filters, branchId);
          const { data, lastDoc: fetchedLastDoc } = await TransactionService.filterTransactionsFromFirestore(
            branchId,
            transactionFilter,
            currentPage,
            limitPerPage,
            newLastDoc
          );

          if (!data || !Array.isArray(data)) {
            //console.warn('Dữ liệu trả về từ Firestore không hợp lệ:', data);
            allTransactions = [];
          } else {
            // Lọc client-side theo searchTerm trên nhiều trường
            const searchLower = searchTerm.trim().toLowerCase();
            const mappedData = data
              .map(mapTransactionToTableData)
              .filter((tx) =>
                [
                  tx.voucherCode,
                  tx.recipientName,
                  tx.note,
                  tx.phone,
                  tx.transactionType,
                ].some((field) => field?.toLowerCase().includes(searchLower))
              );
            allTransactions = reset ? mappedData : [...transactions, ...mappedData];
            newLastDoc = fetchedLastDoc;
            setHasMore(data.length === limitPerPage);
          }
        } else {
          // Logic hiện tại khi không có searchTerm
          const transactionFilter = mapCashBookFiltersToTransactionFilter(filters, branchId);
          //console.log('Fetching with TransactionFilter:', transactionFilter);
          const { data, lastDoc: fetchedLastDoc } = await TransactionService.filterTransactionsFromFirestore(
            branchId,
            transactionFilter,
            currentPage,
            limitPerPage,
            newLastDoc
          );

          if (!data || !Array.isArray(data)) {
            //console.warn('Dữ liệu trả về từ Firestore không hợp lệ:', data);
            allTransactions = [];
          } else {
            const mappedData = data.map(mapTransactionToTableData);
            allTransactions = reset ? mappedData : [...transactions, ...mappedData];
            newLastDoc = fetchedLastDoc;
            setHasMore(data.length === limitPerPage);
          }
        }

        //console.log('Setting transactions:', allTransactions);
        setTransactions(allTransactions);
        setLastDoc(newLastDoc);
        if (!reset && allTransactions.length > 0) {
          setPage(currentPage + 1);
        }
      } catch (error) {
        //console.error('Lỗi khi lấy dữ liệu sổ quỹ:', error);
        Alert.alert('Lỗi', `Không thể tải dữ liệu. Vui lòng thử lại. Chi tiết: ${error.message || 'Không rõ'}`);
        setTransactions([]);
      } finally {
        setIsLoading(false);
      }
    },
    [branchId, activeFilters, isLoading, lastDoc, page, hasMore, searchTerm, transactions]
  );
  const handleSearch = useCallback(
    (text: string) => {
      setSearchTerm(text);
      setPage(1);
      setLastDoc(null);
      setHasMore(true);
      fetchData(activeFilters, true);
    },
    [activeFilters, fetchData]
  );

  const handleLoadMore = useCallback(() => {
    if (!isLoading && hasMore && lastDoc && !searchTerm.trim()) {
      fetchData(activeFilters);
    }
  }, [isLoading, hasMore, lastDoc, searchTerm, activeFilters]);

  useEffect(() => {
    if (branchId) {
      fetchData(activeFilters, true);
      fetchFundData();
    } else {
      setIsLoading(false);
      Alert.alert('Lỗi', 'Không tìm thấy branchId. Vui lòng đăng nhập lại.');
    }
  }, [branchId, fetchFundData]);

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
    return filtered.sort((a, b) => visibleColumnKeys.indexOf(a.key) - visibleColumnKeys.indexOf(b.key));
  }, [allPossibleColumns, visibleColumnKeys]);

  const columnsForExport = useMemo(() => {
    return allPossibleColumns.filter((col) => col.key !== 'checkbox' && col.key !== 'star');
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
    <TransactionDetailView
      transaction={transaction}
      onTransactionUpdated={handleTransactionCreated} 
    />
  );

  const handleSearchResult = useCallback((transaction: any) => {
    if (transaction) {
      setTransactions([mapTransactionToTableData(transaction)]);
    } else {
      setTransactions([]);
    }
  }, []);

  return (
    <Container className="bg-gray-100">
      <CashLedgerHeader
        searchTerm={searchTerm}
        filterType={filterType}
        handleSearch={handleSearch}
        handleSearchTypePress={() => setFilterType(filterType === 'Theo mã phiếu' ? 'Khác' : 'Theo mã phiếu')}
        handleMoreActions={() => setIsColumnSelectorVisible(true)}
        handleAddReceipt={() => setIsAddReceiptVisible(true)}
        handleAddPayment={() => setIsAddPaymentVisible(true)}
        handleExportPress={handleTriggerExport}
        branchId={branchId || ''}
        onSearchResult={handleSearchResult}
        initialCashBookFilters={activeFilters}
        onFiltersApplied={applyFilters}
      />

      <CashLedgerSummary
        openingBalance={fundSummary.beginningFund}
        totalIncome={fundSummary.totalRevenue}
        totalExpense={fundSummary.totalExpense}
        closingBalance={fundSummary.currentFund}
      />

      <Block className="flex-1 mt-2 bg-white rounded-t-lg overflow-hidden">
        {isLoading && transactions.length === 0 ? (
          <Block className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#0000ff" />
            <Text type="regular14" className="mt-2 text-gray-500">
              Đang tải dữ liệu...
            </Text>
          </Block>
        ) : transactions.length > 0 && visibleColumns.length > 0 ? (
          <Table
            columns={visibleColumns}
            data={transactions}
            renderRowDetail={renderTransactionDetail}
            itemsPerPage={activeFilters.itemsPerPage || 15}
            containerClassName="flex-1"
            headerRowClassName="bg-gray-50 h-12 border-b border-gray-200 flex flex-row items-center"
            headerCellClassName="text-gray-600 font-semibold px-3 text-xs uppercase"
            rowClassName="border-b border-gray-100 py-0"
            cellClassName="text-gray-700 text-sm px-3 py-3"
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.5}
            ListFooterComponent={isLoading && transactions.length > 0 ? <ActivityIndicator size="small" color="#0000ff" /> : null}
          />
        ) : (
          <Block className="flex-1 items-center justify-center p-4">
            <Text type="regular14" className="text-center text-gray-500">
              {visibleColumns.length === 0
                ? 'Không có cột nào được chọn để hiển thị.'
                : 'Không có giao dịch nào khớp với bộ lọc.'}
            </Text>
          </Block>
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
        onClose={() => setIsAddReceiptVisible(false)}
        onTransactionCreated={handleTransactionCreated}
        type="receipt"
      />
      <AddTransactionModal
        isVisible={isAddPaymentVisible}
        onClose={() => setIsAddPaymentVisible(false)}
        onTransactionCreated={handleTransactionCreated}
        type="payment"
      />
    </Container>
  );
};