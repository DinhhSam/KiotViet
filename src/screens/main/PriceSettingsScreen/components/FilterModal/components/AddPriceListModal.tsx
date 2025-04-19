import React, { useState } from 'react';
import { TouchableOpacity, Platform, StyleSheet, FlatList, View } from 'react-native'; 
import { Modal, Block, Text, TextField, Button } from '@components';
import { AntDesign, Ionicons } from '@expo/vector-icons';
import { colors } from '@themes';
import clsx from 'clsx';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';

export interface AddPriceListModalProps {
    isVisible: boolean;
    onClose: () => void;
    onSave: (data: PriceListData) => void;
}


export interface PriceListData {
    name: string;
    startDate: Date | null;
    endTime: string | null; 
    status: 'apply' | 'not_apply';
}


const generateTimeSlots = () => {
    const slots = [];
    for (let h = 0; h < 24; h++) {
        const hourStr = h.toString().padStart(2, '0');
        slots.push(`${hourStr}:00`);
        slots.push(`${hourStr}:30`);
    }
    return slots;
};
const timeSlots = generateTimeSlots();
// --- Kết thúc tạo danh sách giờ ---


export const AddPriceListModal = ({ isVisible, onClose, onSave }: AddPriceListModalProps) => {
    const [activeTab, setActiveTab] = useState<'info' | 'scope' | 'advanced'>('info');
    const [priceListName, setPriceListName] = useState('');
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endTime, setEndTime] = useState<string | null>(null); 
    const [status, setStatus] = useState<'apply' | 'not_apply'>('apply');
    const [showStartDatePicker, setShowStartDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false); 
    const handleSave = () => {
        const data: PriceListData = { name: priceListName, startDate, endTime, status };
        onSave(data);
    };

    // Chỉ xử lý chọn NGÀY bắt đầu
    const onChangeStartDate = (event: DateTimePickerEvent, selectedDate?: Date) => {
        setShowStartDatePicker(Platform.OS === 'ios'); 
        if (event.type === 'set' && selectedDate) {
            const dateOnly = new Date(selectedDate);
            dateOnly.setHours(0, 0, 0, 0); 
            setStartDate(dateOnly);
        }
         if (Platform.OS !== 'ios') setShowStartDatePicker(false); 
    };

    // Xử lý khi chọn một GIỜ từ danh sách dropdown
    const handleSelectTime = (time: string) => {
        setEndTime(time);
        setShowTimePicker(false); 
    };


    const renderTabs = () => {
        const tabs = [
            { key: 'info', label: 'Thông tin' },
            { key: 'scope', label: 'Phạm vi áp dụng' },
            { key: 'advanced', label: 'Thiết lập nâng cao' },
        ];
        return (
            <Block className="flex-row border-b border-gray-200 mb-4 px-4">
                {tabs.map((tab) => (
                    <TouchableOpacity
                        key={tab.key}
                        onPress={() => setActiveTab(tab.key as any)}
                        className={clsx(
                            'flex-1 items-center py-3 border-b-2',
                            activeTab === tab.key ? 'border-green-500' : 'border-transparent'
                        )}>
                        <Text
                            type="medium14" 
                            className={clsx(
                                activeTab === tab.key ? 'text-green-600' : 'text-gray-500'
                            )}>
                            {tab.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </Block>
        );
    };

    const renderInfoTab = () => (
        <Block className="px-4 pb-4">
            {/* Tên bảng giá */}
            <Block className="mb-4">
                <TextField
                    label="Tên bảng giá"
                    value={priceListName}
                    onChangeText={setPriceListName}
                    placeholder="Nhập tên bảng giá"
                    containerClassName="bg-white" 
                />
            </Block>

            {/* Hiệu lực */}
            <Block className="mb-4">
                <Text type="medium14" className="text-gray-700 mb-1">Hiệu lực</Text>
                {/* Container chung cho ngày và giờ */}
                <Block className="border border-gray-300 rounded-lg bg-white">
                    {/* Ngày Bắt Đầu */}
                    <TouchableOpacity
                        onPress={() => {
                            setShowStartDatePicker(true);
                            setShowTimePicker(false); 
                        }}
                        className="flex-row items-center p-3 justify-between border-b border-gray-100"
                    >
                        <Block className="flex-row items-center">
                            <AntDesign name="calendar" size={20} color={colors.black} />
                            <Text type="regular14" className="text-gray-700 ml-2">
                                {startDate ? startDate.toLocaleDateString('vi-VN') : 'Từ ngày'}
                            </Text>
                        </Block>
                        {/* Có thể thêm icon > */}
                        <AntDesign name="right" size={16} color={colors.gray[400]} />
                    </TouchableOpacity>

                    {/* Giờ Kết Thúc */}
                    <TouchableOpacity
                        onPress={() => {
                            setShowTimePicker(!showTimePicker);
                            setShowStartDatePicker(false); 
                        }}
                        className="flex-row items-center p-3 justify-between"
                    >
                        <Block className="flex-row items-center">
                             <Ionicons name="time-outline" size={20} color={colors.black} />
                            <Text type="regular14" className={`ml-2 ${endTime ? 'text-gray-700' : 'text-gray-500'}`}>
                                {endTime !== null ? endTime : 'Đến giờ'}
                            </Text>
                        </Block>
                        <AntDesign name={showTimePicker ? "caretup" : "caretdown"} size={16} color={colors.gray[500]} />
                    </TouchableOpacity>

                    {/* --- Danh sách chọn giờ --- */}
                    {showTimePicker && (
                        <Block style={styles.timeDropdown}>
                            <FlatList
                                data={timeSlots}
                                keyExtractor={(item) => item}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        className="p-2 border-b border-gray-100 items-center"
                                        onPress={() => handleSelectTime(item)}
                                    >
                                        <Text type="regular14">{item}</Text>
                                    </TouchableOpacity>
                                )}
                                nestedScrollEnabled={true}
                            />
                        </Block>
                    )}
                    {/* --- Kết thúc danh sách chọn giờ --- */}
                </Block>
            </Block>

            {/* Trạng thái */}
            <Block>
                 <Text type="medium14" className="text-gray-700 mb-2">Trạng thái</Text>
                <Block className="flex-row gap-x-6">
                    <TouchableOpacity className="flex-row items-center" onPress={() => setStatus('apply')}>
                        <Ionicons name={status === 'apply' ? 'radio-button-on' : 'radio-button-off'} size={22} color={status === 'apply' ? colors.green[500] : colors.gray[400]} />
                        <Text type="regular14" className="ml-2 text-gray-800">Áp dụng</Text>
                    </TouchableOpacity>
                    <TouchableOpacity className="flex-row items-center" onPress={() => setStatus('not_apply')}>
                        <Ionicons name={status === 'not_apply' ? 'radio-button-on' : 'radio-button-off'} size={22} color={status === 'not_apply' ? colors.green[500] : colors.gray[400]} />
                        <Text type="regular14" className="ml-2 text-gray-800">Chưa áp dụng</Text>
                    </TouchableOpacity>
                </Block>
            </Block>
        </Block>
    );

    const renderScopeTab = () => <Block className="p-4"><Text type='regular14'>Nội dung Phạm vi áp dụng</Text></Block>;
    const renderAdvancedTab = () => <Block className="p-4"><Text type='regular14'>Nội dung Thiết lập nâng cao</Text></Block>;

    return (
        <>
            <Modal
                isVisible={isVisible}
                onBackdropPress={onClose}
                position='center' 
            >
                {/* Block chính giữ nguyên w-full và margin */}
                <Block className="bg-white rounded-lg overflow-hidden shadow-xl w-full mx-3 my-10">
                    {/* Header */}
                    <Block className="flex-row justify-between items-center p-4 border-b border-gray-200">
                        <Text type="semiBold16" className="text-gray-800">Thêm bảng giá</Text>
                        <TouchableOpacity onPress={onClose}>
                            <AntDesign name="close" size={20} color={colors.gray[500]} />
                        </TouchableOpacity>
                    </Block>

                    {/* Tabs */}
                    {renderTabs()}

                    {/* Content */}
                    <Block>
                        {activeTab === 'info' && renderInfoTab()}
                        {activeTab === 'scope' && renderScopeTab()}
                        {activeTab === 'advanced' && renderAdvancedTab()}
                    </Block>

                    {/* Footer - Giữ nguyên cấu trúc nút dọc */}
                    <Block className="p-4 border-t border-gray-200 bg-gray-50 gap-y-3">
                         <Button mode="contained" buttonClassName="bg-green-500 w-full" onTap={handleSave}>
                             <Block className="flex-row items-center justify-center gap-2">
                                <AntDesign name="save" size={16} color="white" />
                                <Text type="medium14" className="text-white">Lưu (F9)</Text>
                             </Block>
                         </Button>
                         <Button mode="contained" buttonClassName="bg-gray-500 w-full" onTap={onClose}>
                             <Block className="flex-row items-center justify-center gap-2">
                                <AntDesign name="closecircleo" size={16} color="white" />
                                <Text type="medium14" className="text-white">Bỏ qua</Text>
                             </Block>
                         </Button>
                     </Block>
                </Block>
            </Modal>

            {/* Date Picker cho ngày bắt đầu */}
            {showStartDatePicker && (
                <DateTimePicker
                    value={startDate || new Date()}
                    mode={'date'}
                    display="default"
                    onChange={onChangeStartDate}
                />
            )}
            {/* Không cần Time Picker mặc định và Modal giờ riêng nữa */}
        </>
    );
};

// Style cho dropdown giờ
const styles = StyleSheet.create({
    timeDropdown: {
        maxHeight: 180, 
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: colors.gray[200],
        borderRadius: 4, 
        marginTop: 4,
    }
});