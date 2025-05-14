import React, { useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View, Alert } from 'react-native';
import { Block, Text, Button } from '@components';
import { Transaction } from '../types';
import { AddTransactionModal } from './AddTransactionModal';
import { TransactionType, TransactionStatus, FundSource } from '../../../../firebase/enums/transaction';
import { TransactionDTO } from '../../../../firebase/types/transaction';

interface TransactionDetailViewProps {
  transaction: Transaction;
  onTransactionUpdated?: () => void;
}

const InfoRow: React.FC<{
  label: string;
  value?: string | number | null;
  valueIsLink?: boolean;
  onLinkPress?: () => void;
  valueStyle?: object;
}> = ({ label, value, valueIsLink = false, onLinkPress, valueStyle = {} }) => {
  const displayValue = value === undefined || value === null || value === '' ? '---' : String(value);
  return (
    <Block className="flex-row mb-3">
      <Text type="regular14" className="text-gray-600 w-1/3">
        {label}:
      </Text>
      {valueIsLink ? (
        <TouchableOpacity onPress={onLinkPress} disabled={!onLinkPress}>
          <Text type="medium14" className="text-blue-600 flex-1" style={valueStyle}>
            {displayValue}
          </Text>
        </TouchableOpacity>
      ) : (
        <Text type="regular14" className="text-gray-800 flex-1" style={valueStyle}>
          {displayValue}
        </Text>
      )}
    </Block>
  );
};

export const TransactionDetailView: React.FC<TransactionDetailViewProps> = ({
  transaction,
  onTransactionUpdated,
}) => {
  const [isModalVisible, setModalVisible] = useState(false);

  const handleOpenVoucher = () => {
    setModalVisible(true);
  };

  const handlePrintVoucher = () => Alert.alert('Thông báo', `Tính năng in đang phát triển: ${transaction.voucherCode}`);
  const handleRelatedInvoicePress = () => Alert.alert('Thông báo', `Mở hóa đơn: ${transaction.relatedInvoiceId}`);

  const handleTransactionUpdatedLocal = () => {
    setModalVisible(false);
    Alert.alert('Thành công', 'Cập nhật phiếu thành công!');
    onTransactionUpdated?.(); // Gọi callback để làm mới CashBookScreen
  };

  // Ánh xạ Transaction sang TransactionDTO (giữ nguyên từ code trước)
  const transactionDTO: TransactionDTO = {
    id: transaction.voucherCode,
    type: transaction.transactionType === 'Thu' ? TransactionType.REVENUE : TransactionType.EXPENSE,
    amount: transaction.amount || 0,
    date: transaction.createdTime?.split(' ')[0] || '',
    time: transaction.time || '',
    branchId: transaction.branch || '',
    fundSource: (transaction.ledgerType as FundSource) || FundSource.CASH,
    expenseType: {
      id: transaction.transactionType,
      name: transaction.transactionType,
      description: '',
      type: transaction.transactionType === 'Thu' ? TransactionType.REVENUE : TransactionType.EXPENSE,
    },
    phone: transaction.phone || '',
    address: transaction.address || '',
    employee: transaction.employee || '',
    relatedPerson: transaction.partnerCode || '',
    recipient: {
      name: transaction.partner || '',
      phone: transaction.phone || '',
      address: transaction.address || '',
    },
    note: transaction.notes || '',
    isAccounted: true,
    status: transaction.status as TransactionStatus,
    createdAt: new Date(transaction.createdTime || Date.now()),
    createdBy: transaction.createdBy || '',
  };

  return (
    <>
      <ScrollView contentContainerStyle={styles.detailScrollView}>
        <Block style={styles.detailContainer}>
          {/* Giữ nguyên giao diện hiện tại */}
          <Block style={styles.detailTabContainer}>
            <TouchableOpacity style={styles.activeTab}>
              <Text type="bold14" style={styles.activeTabText}>
                Thông tin
              </Text>
            </TouchableOpacity>
          </Block>

          <Block className="px-1">
            <InfoRow
              label="Mã phiếu"
              value={transaction.voucherCode}
              valueIsLink
              onLinkPress={() => Alert.alert('Thông báo', `Chi tiết phiếu ${transaction.voucherCode}`)}
            />
            <InfoRow label="Thời gian" value={transaction.time} />
            <InfoRow
              label="Giá trị"
              value={String(transaction.amount || 0)}
              valueStyle={{ fontWeight: 'bold' }}
            />
            <InfoRow
              label="Người nộp"
              value={transaction.partner || '---'}
              valueIsLink
              onLinkPress={() => Alert.alert('Thông báo', `Xem đối tác ${transaction.partnerCode}`)}
            />
            <InfoRow label="Số điện thoại" value={transaction.phone} />
            <InfoRow label="Địa chỉ" value={transaction.address} />
            <InfoRow label="Chi nhánh" value={transaction.branchName} />
            <InfoRow label="Loại thu chi" value={transaction.transactionType} />
            <InfoRow label="Trạng thái" value={transaction.status} />
            <InfoRow label="Nhân viên" value={transaction.employeeName} />
            <InfoRow label="Đối tượng nộp" value={transaction.partnerCode || '---'} />
            <Block className="mt-2 mb-3">
              <Text type="regular14" className="text-gray-600 mb-1">
                Ghi chú:
              </Text>
              <Block className="bg-gray-50 p-2 rounded-md border border-gray-200 min-h-[60px]">
                <Text type="regular14" className="text-gray-800">
                  {transaction.notes || '---'}
                </Text>
              </Block>
            </Block>
          </Block>

          {transaction.relatedInvoiceId && (
            <Block className="mt-2 mb-4 px-1 flex-row items-center">
              <Text type="regular12" className="text-gray-600">
                Phiếu thu tự động được tạo gắn với hóa đơn{' '}
              </Text>
              <TouchableOpacity onPress={handleRelatedInvoicePress}>
                <Text type="medium12" className="text-blue-600">
                  {transaction.relatedInvoiceId}
                </Text>
              </TouchableOpacity>
            </Block>
          )}

          <Block style={styles.detailActionsContainer}>
            <Button
              mode="contained"
              onTap={handleOpenVoucher}
              buttonClassName="bg-green-600 flex-1 py-3 rounded-md"
              textClassName="text-white font-semibold"
              title="Mở phiếu"
            />
          </Block>
        </Block>
      </ScrollView>

      <AddTransactionModal
        isVisible={isModalVisible}
        onClose={() => setModalVisible(false)}
        type={transaction.transactionType === 'Thu' ? 'receipt' : 'payment'}
        mode="edit"
        transaction={transactionDTO}
        onTransactionUpdated={handleTransactionUpdatedLocal}
      />
    </>
  );
};

const styles = StyleSheet.create({
  detailScrollView: {
    paddingBottom: 20,
  },
  detailContainer: {
    padding: 12,
    backgroundColor: '#f9fafb',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  detailTabContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    marginBottom: 16,
  },
  activeTab: {
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: '#2563eb',
    marginRight: 16,
  },
  activeTabText: {
    color: '#2563eb',
    fontWeight: '600',
  },
  detailActionsContainer: {
    justifyContent: 'space-around',
    marginTop: 20,
    paddingHorizontal: 4,
  },
});

export default TransactionDetailView;