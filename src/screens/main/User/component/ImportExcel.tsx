import React, { useState } from 'react';
import { Alert, Platform, TouchableOpacity } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as XLSX from 'xlsx';
import RNFS from 'react-native-fs';
import { Block, Text } from '@components';
import Fontisto from '@expo/vector-icons/Fontisto';
import { useAppSelector } from '@hooks';
import CustomerService from '../../../../firebase/service/customerService';
import { Customer, CustomerType, Sexual, CustomerStatus, CustomerUpdateOption } from '../../../../firebase/types/customer';

const ImportExcel = ({ onImport, setCustomers, renderAsDropdownItem = false }: any) => {
  const user = useAppSelector((state) => state.root.auth.user);
  const branchId = user?.branch || 'branch10';

  const handleImportExcel = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/vnd.ms-excel',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ],
        copyToCacheDirectory: true,
      });

      if (!result.assets || result.canceled) return;

      const fileUri = result.assets[0].uri;
      const fileContent = await RNFS.readFile(fileUri, 'base64');
      const workbook = XLSX.read(fileContent, { type: 'base64' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const rawData = XLSX.utils.sheet_to_json(worksheet);

      const customersToCreate = rawData.map((item: any): Customer => {
        const gender = item.Gender === 'Nam' ? Sexual.MALE : Sexual.FEMALE;
        return {
          fullName: item.FullName?.trim() || 'Tên khách hàng chưa xác định',
          branchId,
          cardId: item.CardId || '',
          taxCode: item.TaxCode || '',
          avatar: item.Avatar || '',
          phone: typeof item.Phone === 'string' ? item.Phone.split(',').map(p => p.trim()) : [],
          email: item.Email || '',
          facebook: item.Facebook || '',
          dob: item.Dob ? new Date(item.Dob) : undefined,
          gender,
          address: {
            street: item.Street || '',
            ward: item.Ward || '',
            district: item.District || '',
            city: item.City || '',
            country: item.Country || 'Vietnam',
          },
          customerSegment: {
            type: CustomerType[item.CustomerType as keyof typeof CustomerType] || CustomerType.PERSONAL,
            companyName: item.Company || '',
          },
          customerGroup: item.CustomerGroup ? {
            id: item.CustomerGroup,
            name: item.CustomerGroup,
            discount: 0,
            type: 'VND',
            note: '',
            setting: [],
            customerUpdateOption: CustomerUpdateOption.AddToGroupByCondition,
            createdAt: new Date(),
            updatedAt: new Date(),
            createdBy: user?.username || 'system',
            updatedBy: user?.username || 'system',
            branchId,
            isAuto: false,
          } : undefined,
          noted: item.Note || '',
          createdAt: new Date(),
          updatedAt: new Date(),
          createdBy: user?.username || 'system',
          updatedBy: user?.username || 'system',
          status: CustomerStatus[item.Status as keyof typeof CustomerStatus] || CustomerStatus.ACTIVE,
          totalPurchases: item.TotalPurchases || 0,
          debt: item.Debt || 0,
        };
      });

      const successfullyCreated: Customer[] = [];

      for (const customer of customersToCreate) {
        try {
          const res = await CustomerService.createCustomer(customer);
          if (res.success) {
            console.log('✅ Đã tạo:', customer.fullName);
            successfullyCreated.push(customer);
          } else {
            console.warn('⚠️ Không tạo được:', customer.fullName, res.code);
          }
        } catch (err: any) {
          console.error('❌ Lỗi khi tạo:', customer.fullName, err.message);
        }
      }

      setCustomers((prev: Customer[]) => [...prev, ...successfullyCreated]);
      Alert.alert('✅ Thành công', `Đã tạo ${successfullyCreated.length} khách hàng mới.`);
      onImport?.();
    } catch (error: any) {
      console.error('❌ Lỗi khi import file Excel:', error);
      Alert.alert('Lỗi', error.message || 'Không thể xử lý file Excel');
    }
  };

  if (renderAsDropdownItem) {
    return (
      <TouchableOpacity
        className="flex-row border-b border-gray-200 px-4 py-3"
        onPress={handleImportExcel}>
        <Text className="mr-2 text-sm text-gray-800" type="regular14">Import file</Text>
        <Fontisto name="import" size={18} color="black" />
      </TouchableOpacity>
    );
  }

  return (
    <Block className="mb-2">
      <TouchableOpacity onPress={handleImportExcel} className="rounded bg-blue-500 px-4 py-2">
        <Text type="bold12" className="text-white">Import Excel</Text>
      </TouchableOpacity>
    </Block>
  );
};

export default ImportExcel;
