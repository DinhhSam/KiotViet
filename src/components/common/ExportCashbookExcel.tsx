import React, { useState, forwardRef, useImperativeHandle } from 'react';
import { Platform, TouchableOpacity, Alert } from 'react-native'; 
import * as XLSX from 'xlsx';
import RNFS from 'react-native-fs';
import Share from 'react-native-share';
import { Block, Text } from '@components';
import ExportModal from '@screens/main/ListOfGoods/components/ModalFile';
import Fontisto from '@expo/vector-icons/Fontisto';
import { Column, Transaction } from '@screens/main/CashBookScreen/types';

export type ExportCashbookRef = {
    exportDataToExcel: () => void;
};

interface ExportCashbookExcelProps {
  transactions: Transaction[];
  columnsToExport: Column[];
  renderAsDropdownItem?: boolean;
}

const ExportCashbookExcel = forwardRef<ExportCashbookRef, ExportCashbookExcelProps>(
    ({ transactions, columnsToExport, renderAsDropdownItem = false }, ref) => {
        const [exportModalVisible, setExportModalVisible] = useState(false);
        const [fileName, setFileName] = useState('');

        useImperativeHandle(ref, () => ({
            exportDataToExcel,
        }));


        const handleExportWithFileName = async (customFileName: string) => {
            if (!transactions || transactions.length === 0) {
                Alert.alert('Lỗi', 'Không có dữ liệu để xuất.');
                setExportModalVisible(false);
                return;
            }
            if (!columnsToExport || columnsToExport.length === 0) {
                Alert.alert('Lỗi', 'Không xác định được các cột để xuất file.');
                setExportModalVisible(false);
                return;
            }

            const exportData = transactions.map((item: Transaction) => {
                const rowData: { [key: string]: any } = {};
                columnsToExport.forEach(column => {
                    const header = column.title || column.key;
                    rowData[header] = item[column.key as keyof Transaction] ?? '';
                });
                return rowData;
            });

            const worksheet = XLSX.utils.json_to_sheet(exportData);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Cashbook');

            const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'base64' });

            const finalFileName = (customFileName.trim() ? customFileName.trim() : `SoQuy_${Date.now()}`) + '.xlsx';
            const tempPath = `${RNFS.CachesDirectoryPath}/${finalFileName}`;

            try {
                await RNFS.writeFile(tempPath, excelBuffer, 'base64');
                console.log('File tạm đã được ghi vào:', tempPath);

                // *** Sử dụng Share.open cho cả iOS và Android ***
                await Share.open({
                    url: `file://${tempPath}`, 
                    title: 'Chia sẻ file Excel Sổ quỹ', 
                    filename: finalFileName, 
                    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 
                    failOnCancel: false, 
                    
                });

                Alert.alert('Thông báo', 'Xuất file thành công!');
                setExportModalVisible(false);

            } catch (error: any) {
                 console.error('Lỗi khi ghi file tạm hoặc chia sẻ:', error);
                 if (error.code !== 'ECANCELLED' && error.message !== 'User did not share') {
                     Alert.alert('Xuất file thất bại', `Đã có lỗi xảy ra khi tạo hoặc chia sẻ file: ${error.message}`);
                 }
                 setExportModalVisible(false);
                  if (error.code !== 'ECANCELLED' && error.message !== 'User did not share') {
                    RNFS.exists(tempPath).then(exists => {
                        if(exists) RNFS.unlink(tempPath).catch(()=>{});
                    });
                  }
            }
        };

        const exportDataToExcel = () => {
            setFileName('');
            setExportModalVisible(true);
        };

        return (
            <>
                <ExportModal
                    exportModalVisible={exportModalVisible}
                    setExportModalVisible={setExportModalVisible}
                    fileName={fileName}
                    setFileName={setFileName}
                    handleExportWithFileName={handleExportWithFileName}
                />
            </>
        );
    }
);

export default ExportCashbookExcel;