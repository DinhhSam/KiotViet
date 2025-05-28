import React from 'react';
import { TouchableOpacity } from 'react-native';
import { Block, Text, TextField } from '@components';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@themes';

interface SelectableItem {
  id: string;
  name: string;
}

interface ScopeTabProps {
  branchScope: 'all' | 'specific';
  setBranchScope: (value: 'all' | 'specific') => void;
  branchInput: string;
  setBranchInput: (value: string) => void;
  sellerScope: 'all' | 'specific';
  setSellerScope: (value: 'all' | 'specific') => void;
  customerScope: 'all' | 'group';
  setCustomerScope: (value: 'all' | 'group') => void;
  selectedSellers: SelectableItem[];
  setSelectedSellers: (items: SelectableItem[]) => void;
  selectedCustomerGroups: SelectableItem[];
  setSelectedCustomerGroups: (items: SelectableItem[]) => void;
  branchId: string;
}

const ScopeTab = ({
  branchScope,
  setBranchScope,
  branchInput,
  setBranchInput,
  sellerScope,
  setSellerScope,
  customerScope,
  setCustomerScope,
  selectedSellers,
  setSelectedSellers,
  selectedCustomerGroups,
  setSelectedCustomerGroups,
  branchId,
}: ScopeTabProps) => {
  const handleSellerInputChange = (text: string) => {
    const sellerIds = text.split(',').map(id => id.trim()).filter(id => id);
    setSelectedSellers(sellerIds.map(id => ({ id, name: '' })));
  };

  const handleCustomerGroupInputChange = (text: string) => {
    const groupIds = text.split(',').map(id => id.trim()).filter(id => id);
    setSelectedCustomerGroups(groupIds.map(id => ({ id, name: '' })));
  };

  return (
    <Block className="px-4 pb-1">
      <Block className="mb-3">
        <Text type="bold14" className="text-gray-700 mb-2">Phạm vi Chi nhánh</Text>
        <Block className="mb-2 gap-y-2">
          <TouchableOpacity className="flex-row items-center" onPress={() => setBranchScope('all')}>
            <Ionicons
              name={branchScope === 'all' ? 'radio-button-on' : 'radio-button-off'}
              size={22}
              color={branchScope === 'all' ? colors.green[500] : colors.gray[400]}
            />
            <Text type="regular14" className="ml-2 text-gray-800">Toàn hệ thống</Text>
          </TouchableOpacity>
          <TouchableOpacity className="flex-row items-center" onPress={() => setBranchScope('specific')}>
            <Ionicons
              name={branchScope === 'specific' ? 'radio-button-on' : 'radio-button-off'}
              size={22}
              color={branchScope === 'specific' ? colors.green[500] : colors.gray[400]}
            />
            <Text type="regular14" className="ml-2 text-gray-800">Chi nhánh</Text>
          </TouchableOpacity>
        </Block>
        {branchScope !== 'all' && (
          <TextField
            value={branchInput}
            onChangeText={setBranchInput}
            placeholder={`Nhập ID chi nhánh (mặc định: ${branchId})`}
            containerClassName="mt-1 bg-white border border-gray-300 rounded-md"
            className="px-3 py-2 text-gray-800 h-10"
          />
        )}
        <Block className="h-px bg-gray-200 mt-4" />
      </Block>

      <Block className="mb-3">
        <Text type="bold14" className="text-gray-700 mb-2">Phạm vi Người bán</Text>
        <Block className="mb-2 gap-y-2">
          <TouchableOpacity className="flex-row items-center" onPress={() => setSellerScope('all')}>
            <Ionicons
              name={sellerScope === 'all' ? 'radio-button-on' : 'radio-button-off'}
              size={22}
              color={sellerScope === 'all' ? colors.green[500] : colors.gray[400]}
            />
            <Text type="regular14" className="ml-2 text-gray-800">Toàn bộ người tạo giao dịch</Text>
          </TouchableOpacity>
          <TouchableOpacity className="flex-row items-center" onPress={() => setSellerScope('specific')}>
            <Ionicons
              name={sellerScope === 'specific' ? 'radio-button-on' : 'radio-button-off'}
              size={22}
              color={sellerScope === 'specific' ? colors.green[500] : colors.gray[400]}
            />
            <Text type="regular14" className="ml-2 text-gray-800">Người tạo giao dịch</Text>
          </TouchableOpacity>
        </Block>
        {sellerScope !== 'all' && (
          <TextField
            value={selectedSellers.map(s => s.id).join(', ')}
            onChangeText={handleSellerInputChange}
            placeholder="Nhập ID người bán..."
            containerClassName="mt-1 bg-white border border-gray-300 rounded-md"
            className="px-3 py-2 text-gray-800 h-10"
          />
        )}
        <Block className="h-px bg-gray-200 mt-4" />
      </Block>

      <Block className="mb-3">
        <Text type="bold14" className="text-gray-700 mb-2">Phạm vi Khách hàng</Text>
        <Block className="mb-2 gap-y-2">
          <TouchableOpacity className="flex-row items-center" onPress={() => setCustomerScope('all')}>
            <Ionicons
              name={customerScope === 'all' ? 'radio-button-on' : 'radio-button-off'}
              size={22}
              color={customerScope === 'all' ? colors.green[500] : colors.gray[400]}
            />
            <Text type="regular14" className="ml-2 text-gray-800">Toàn bộ khách hàng</Text>
          </TouchableOpacity>
          <TouchableOpacity className="flex-row items-center" onPress={() => setCustomerScope('group')}>
            <Ionicons
              name={customerScope === 'group' ? 'radio-button-on' : 'radio-button-off'}
              size={22}
              color={customerScope === 'group' ? colors.green[500] : colors.gray[400]}
            />
            <Text type="regular14" className="ml-2 text-gray-800">Nhóm khách hàng</Text>
          </TouchableOpacity>
        </Block>
        {customerScope !== 'all' && (
          <TextField
            label="Nhập nhóm khách hàng"
            value={selectedCustomerGroups.map(cg => cg.id).join(', ')}
            onChangeText={handleCustomerGroupInputChange}
            placeholder="Nhập nhóm khách hàng..."
            containerClassName="mt-1 bg-white border border-gray-300 rounded-md"
            className="px-3 py-2 text-gray-800 h-10"
          />
        )}
      </Block>
    </Block>
  );
};

export default ScopeTab;