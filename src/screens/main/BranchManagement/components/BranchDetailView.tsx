import React, { useState } from 'react';
import { TouchableOpacity, View } from 'react-native'; 
import { AntDesign } from '@expo/vector-icons';
import { Block, Text, Button } from '@components';
import { colors, spacing } from '@themes';
import { BranchData, BranchUser } from './AddEditBranchModal';
import clsx from 'clsx';

interface BranchDetailViewProps {
  branch: BranchData;
  onEdit: (branch: BranchData) => void;
  onDelete: (branchId: string, branchName: string) => void;
}

// Component con để render một dòng thông tin 
const DetailRow: React.FC<{ label: string; value: string | number | undefined | null }> = ({ label, value }) => (
  <Block className="flex-row mb-2 pb-2 border-b border-gray-100">
    <Text type="regular14" className="text-gray-500 w-2/5">{label}:</Text>
    <Text type="medium14" className="text-gray-800 flex-1">{value || '---'}</Text>
  </Block>
);

// Component con cho bảng người dùng
const UserTableRow: React.FC<{ user: BranchUser }> = ({ user }) => (
    <Block className="flex-row py-2 border-b border-gray-100">
      <Block className="w-2/5 pr-2 items-start">
        <TouchableOpacity onPress={() => alert(`Xem chi tiết User: ${user.fullName}`)}>
          <Text type="regular14" className="text-blue-600">{user.fullName}</Text>
        </TouchableOpacity>
      </Block>
      <Block className="w-[35%] pr-2 items-start">
        <Text type="regular14" className="text-gray-700">{user.username}</Text>
      </Block>
      <Block className="flex-1 items-start">
        <Text type="regular14" className="text-gray-700">{user.role}</Text>
      </Block>
    </Block>
  );


export const BranchDetailView: React.FC<BranchDetailViewProps> = ({ branch, onEdit, onDelete }) => {
  const [activeTab, setActiveTab] = useState<'info' | 'users'>('info');

  return (
    // Container chính cho phần chi tiết
    <Block className="p-4 bg-green-50 border-t-2 border-green-200">
      {/* Phần Tabs */}
      <Block className="flex-row mb-0"> 
        {/* Tab Thông tin */}
        <TouchableOpacity
          onPress={() => setActiveTab('info')}
          className={clsx(
            "py-2 px-4 rounded-t-md mr-1", 
            activeTab === 'info' ? "bg-white" : "bg-transparent"
          )}
          style={activeTab === 'info' ? { marginBottom: -1 } : {}} 
        >
          <Text
            type="medium14"
            className={clsx(activeTab === 'info' ? "text-green-700" : "text-gray-500")}
          >
            Thông tin
          </Text>
        </TouchableOpacity>

        {/* Tab Người dùng */}
        <TouchableOpacity
          onPress={() => setActiveTab('users')}
          className={clsx(
            "py-2 px-4 rounded-t-md",
            activeTab === 'users' ? "bg-white" : "bg-transparent"
          )}
           style={activeTab === 'users' ? { marginBottom: -1 } : {}}
        >
          <Text
            type="medium14"
            className={clsx(activeTab === 'users' ? "text-green-700" : "text-gray-500")}
          >
            Người dùng
          </Text>
        </TouchableOpacity>
      </Block>
       <Block className="h-[1px] bg-gray-200 mb-0" />

      {/* Nội dung Tab Thông tin */}
      {activeTab === 'info' && (
        <Block className="bg-white p-4 rounded-b-md rounded-tr-md shadow"> 
          <DetailRow label="Tên chi nhánh" value={branch.branchName} />
          <DetailRow label="Điện thoại" value={`${branch.phone1}${branch.phone2 ? ` - ${branch.phone2}` : ''}`} />
          <DetailRow label="Email" value={branch.email} />
          <DetailRow label="Địa chỉ" value={branch.address} />
          <DetailRow label="Khu vực giao hàng" value={branch.area} />
          <Block className="flex-row mb-2 pb-0">
             <Text type="regular14" className="text-gray-500 w-2/5">Phường xã:</Text>
             <Text type="medium14" className="text-gray-800 flex-1">{branch.ward || '---'}</Text>
          </Block>

          {/* Nút hành động */}
          <Block className="mt-6 gap-x-3">
            <Button
              buttonClassName="bg-green-500 flex-1 flex-row items-center justify-center py-2.5 rounded-md mb-2" 
              onTap={() => onEdit(branch)}
            >
              <Text type="medium14" className="text-white ml-2">Cập nhật</Text>
            </Button>
            <Button
              buttonClassName="bg-red-500 flex-1 flex-row items-center justify-center py-2.5 rounded-md" 
              onTap={() => onDelete(branch.id!, branch.branchName)}
            >
              <Text type="medium14" className="text-white ml-2">Xóa</Text>
            </Button>
          </Block>
        </Block>
      )}

      {/* Nội dung Tab Người dùng */}
      {activeTab === 'users' && (
        <Block className="bg-white p-4 rounded-b-md rounded-tl-md shadow">
          {/* Header Bảng Người dùng */}
          <Block className="flex-row py-2 border-b-2 border-blue-200 bg-blue-50 mb-1">
            <Text type="medium14" className="text-gray-700 w-2/5 pr-2 font-inter_semibold">Người dùng</Text>
            <Text type="medium14" className="text-gray-700 w-[35%] pr-2 font-inter_semibold">Tên đăng nhập</Text>
            <Text type="medium14" className="text-gray-700 flex-1 font-inter_semibold">Phân quyền</Text>
          </Block>

          {/* Danh sách người dùng */}
          {branch.users && branch.users.length > 0 ? (
            branch.users.map((user) => (
              <UserTableRow key={user.userId} user={user} />
            ))
          ) : (
            <Block className="items-center py-4">
              <Text type="regular14" className="text-gray-500">Chi nhánh này chưa có người dùng.</Text>
            </Block>
          )}
        </Block>
      )}
    </Block>
  );
};

export default BranchDetailView;