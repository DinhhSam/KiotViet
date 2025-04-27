import React, { useState } from 'react';
import {
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    View,
    Platform
} from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import {
    Block,
    Text,
    Button,
    TextField,
    Image
} from '@components';
import { EmployeeFormData } from '../../types/EmployeeTypes';

interface EmployeeInfoTabProps {
    formData: EmployeeFormData;
    handleInputChange: (field: keyof EmployeeFormData, value: any) => void;
    handleRemoveWorkingBranch: (branchToRemove: string) => void;
    avatarUri: string | null;
    handleChoosePhoto: () => void;
}

// --- Component Radio Button ---
interface RadioButtonProps {
    label: string;
    selected: boolean;
    onSelect: () => void;
}
const RadioButton: React.FC<RadioButtonProps> = ({ label, selected, onSelect }) => (
    <TouchableOpacity
        onPress={onSelect}
        style={styles.radioButtonContainer}
        activeOpacity={0.7}
    >
        <View style={[styles.radioButton, selected && styles.radioButtonSelected]}>
            {selected && <View style={styles.radioButtonInner} />}
        </View>
        <Text type="medium14" style={styles.radioLabel}>{label}</Text>
    </TouchableOpacity>
);


export const EmployeeInfoTab: React.FC<EmployeeInfoTabProps> = ({
    formData,
    handleInputChange,
    handleRemoveWorkingBranch,
    avatarUri,
    handleChoosePhoto,
}) => {

    const [showBirthDatePicker, setShowBirthDatePicker] = useState(false);
    const [selectedBirthDate, setSelectedBirthDate] = useState<Date>(() => {
        return formData.birthday ? new Date(formData.birthday) : new Date();
    });
    const onChangeBirthDate = (event: DateTimePickerEvent, date?: Date) => {
        const isIOS = Platform.OS === 'ios';
        if (!isIOS) setShowBirthDatePicker(false);
        if (date && event.type === "set") {
            if (isIOS) setShowBirthDatePicker(false);
            setSelectedBirthDate(date);
            const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
            handleInputChange('birthday', formattedDate);
        }
    };

    const [showStartDatePicker, setShowStartDatePicker] = useState(false);
    const [selectedStartDate, setSelectedStartDate] = useState<Date>(() => {
        return formData.startDate ? new Date(formData.startDate) : new Date();
    });
    const onChangeStartDate = (event: DateTimePickerEvent, date?: Date) => {
         const isIOS = Platform.OS === 'ios';
        if (!isIOS) setShowStartDatePicker(false);
        if (date && event.type === "set") {
            if (isIOS) setShowStartDatePicker(false);
            setSelectedStartDate(date);
            const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
            handleInputChange('startDate', formattedDate);
        }
    };


    // --- Placeholder functions ---
    const handleSelectDepartment = () => alert("Chọn phòng ban");
    const handleAddDepartment = () => alert("Thêm phòng ban");
    const handleSelectPosition = () => alert("Chọn chức danh");
    const handleAddPosition = () => alert("Thêm chức danh");
    const handleSelectLoginAccount = () => alert("Chọn tài khoản");
    const handleAddLoginAccount = () => alert("Thêm tài khoản");
    const handleSelectPayingBranch = () => alert("Chọn chi nhánh trả lương");
    const handleSelectWorkingBranches = () => alert("Chọn chi nhánh làm việc");
    const handleSelectArea = () => alert("Chọn Khu vực (Tỉnh/TP - Quận/Huyện)");
    const handleSelectWard = () => alert("Chọn Phường/Xã");
  

    return (
        <ScrollView
            contentContainerStyle={styles.tabContentContainer}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled={true}
            keyboardShouldPersistTaps="handled"
        >
            {/* --- Phần Thông tin khởi tạo --- */}
            <Block className="flex-row gap-5 mb-5">
                <Block className="items-center" style={{ width: 120 }}>
                    <TouchableOpacity
                        onPress={handleChoosePhoto}
                        style={styles.avatarPlaceholder}
                    >
                        {avatarUri ? (
                            <Image source={{ uri: avatarUri }} style={styles.avatarImage} resizeMode="cover"/>
                        ) : (
                            <AntDesign name="camerao" size={30} color="#9CA3AF" />
                        )}
                    </TouchableOpacity>
                    <Button
                        mode="outlined"
                        title="Chọn ảnh"
                        onTap={handleChoosePhoto}
                        buttonClassName="p-2 mt-2 border-gray-400 w-full h-9"
                        textClassName="text-xs text-gray-700"
                    />
                </Block>
                <Block className="flex-1">
                    <Text type="semiBold16" className="mb-3 text-gray-700">
                        Thông tin khởi tạo
                    </Text>
                    <TextField
                        label="Mã nhân viên"
                        value={formData.employeeCode}
                        onChangeText={(text) => handleInputChange('employeeCode', text)}
                        placeholder="Nhập mã hoặc bỏ trống để tự động"
                        labelProps={{ className: "text-xs mb-1 text-gray-600" }}
                        containerClassName="border-0 border-b border-gray-300 rounded-none mb-4 px-0"
                        className="bg-transparent px-0 pb-1 text-sm text-gray-800"
                        style={styles.textFieldLineHeight}
                    />
                    <TextField
                        label="Số điện thoại *"
                        value={formData.phoneNumber}
                        onChangeText={(text) => handleInputChange('phoneNumber', text)}
                        keyboardType="phone-pad"
                        placeholder="Nhập số điện thoại"
                        labelProps={{ className: "text-xs mb-1 text-gray-600" }}
                        containerClassName="border-0 border-b border-gray-300 rounded-none mb-4 px-0"
                        className="bg-transparent px-0 pb-1 text-sm text-gray-800"
                        style={styles.textFieldLineHeight}
                    />
                    <TextField
                        label="Tên nhân viên *"
                        value={formData.fullName}
                        onChangeText={(text) => handleInputChange('fullName', text)}
                        placeholder="Nhập tên nhân viên"
                        labelProps={{ className: "text-xs mb-1 text-gray-600" }}
                        containerClassName="border-0 border-b border-gray-300 rounded-none mb-4 px-0"
                        className="bg-transparent px-0 pb-1 text-sm text-gray-800"
                        style={styles.textFieldLineHeight}
                    />
                    {/* Chi nhánh trả lương */}
                    <Block className="mb-4">
                        <Text type="medium14" className="text-xs mb-1 text-gray-600">
                            Chi nhánh trả lương
                        </Text>
                        <TouchableOpacity onPress={handleSelectPayingBranch} activeOpacity={0.7}>
                            <View style={[styles.lineInputContainer, styles.dropdownPlaceholderView]}>
                                <Text
                                    type='medium14'
                                    className="flex-1 text-sm text-gray-800 mr-2"
                                    numberOfLines={1}
                                >
                                    {formData.payingBranch || 'Chọn chi nhánh'}
                                </Text>
                                <AntDesign name="down" size={14} color="#6B7280" />
                            </View>
                        </TouchableOpacity>
                    </Block>
                    {/* Chi nhánh làm việc */}
                    <Block className="mb-4">
                        <Text type="medium14" className="text-xs mb-1 text-gray-600">
                            Chi nhánh làm việc
                        </Text>
                        <TouchableOpacity onPress={handleSelectWorkingBranches} activeOpacity={0.7}>
                            <View style={[styles.boxedInputContainer, styles.multiSelectContainer]}>
                                {formData.workingBranches?.map((branch) => (
                                <Block key={branch} className="flex-row items-center rounded bg-gray-200 px-2 py-1 mr-1 mb-1">
                                    <Text type="regular14" className="mr-1 text-xs text-gray-700">
                                        {branch}
                                    </Text>
                                    <TouchableOpacity onPress={() => handleRemoveWorkingBranch(branch)} style={styles.iconWrapper}>
                                        <AntDesign name="close" size={12} color="#EF4444" />
                                    </TouchableOpacity>
                                </Block>
                                ))}
                            </View>
                        </TouchableOpacity>
                    </Block>
                </Block>
            </Block>


            {/* --- Phần Thông tin công việc --- */}
            <Block className="mt-2 border-t border-gray-200 pt-4">
                 <Text type="semiBold16" className="mb-3 text-gray-700">
                    Thông tin công việc
                </Text>

                {/* Hàng 1 */}
                <Block className="flex-row gap-4 mb-4">
                    <Block className="flex-1">
                        <Text type="medium14" className="text-xs mb-1 text-gray-600">
                            Ngày bắt đầu làm việc
                        </Text>
                        <TouchableOpacity onPress={() => setShowStartDatePicker(true)} activeOpacity={0.7}>
                             <View style={[styles.lineInputContainer, styles.dropdownPlaceholderView]}>
                                 <Text type='medium14' className={`flex-1 text-sm mr-2 ${formData.startDate ? 'text-gray-800' : 'text-gray-400'}`} numberOfLines={1}>
                                     {formData.startDate || 'YYYY-MM-DD'}
                                 </Text>
                                 <AntDesign name="calendar" size={16} color="#6B7280" />
                             </View>
                         </TouchableOpacity>
                    </Block>
                    <Block className="flex-1">
                         <Text type="medium14" className="text-xs mb-1 text-gray-600">
                            Phòng ban
                        </Text>
                         <TouchableOpacity onPress={handleSelectDepartment} activeOpacity={0.7}>
                             <View style={[styles.lineInputContainer, styles.dropdownPlaceholderView]}>
                                <Text type='medium14' className="flex-1 text-sm text-gray-500 mr-1" numberOfLines={1}>
                                     {formData.department || 'Chọn phòng ban'}
                                 </Text>
                                 <AntDesign name="down" size={14} color="#6B7280" style={styles.iconSpacing}/>
                                 <TouchableOpacity onPress={handleAddDepartment} style={styles.iconWrapper}>
                                     <AntDesign name="plus" size={16} color="#6B7280" />
                                 </TouchableOpacity>
                             </View>
                         </TouchableOpacity>
                    </Block>
                </Block>
                 {/* Hàng 2 */}
                <Block className="flex-row gap-4 mb-4">
                     <Block className="flex-1">
                         <Text type="medium14" className="text-xs mb-1 text-gray-600">
                            Chức danh
                        </Text>
                         <TouchableOpacity onPress={handleSelectPosition} activeOpacity={0.7}>
                             <View style={[styles.lineInputContainer, styles.dropdownPlaceholderView]}>
                                 <Text type='medium14' className="flex-1 text-sm text-gray-500 mr-1" numberOfLines={1}>
                                     {formData.position || 'Chọn chức danh'}
                                 </Text>
                                 <AntDesign name="down" size={14} color="#6B7280" style={styles.iconSpacing}/>
                                  <TouchableOpacity onPress={handleAddPosition} style={styles.iconWrapper}>
                                     <AntDesign name="plus" size={16} color="#6B7280" />
                                  </TouchableOpacity>
                             </View>
                         </TouchableOpacity>
                     </Block>
                     <Block className="flex-1">
                         <Text type="medium14" className="text-xs mb-1 text-gray-600">
                            Tài khoản đăng nhập
                        </Text>
                         <TouchableOpacity onPress={handleSelectLoginAccount} activeOpacity={0.7}>
                            <View style={[styles.lineInputContainer, styles.dropdownPlaceholderView]}>
                                <Text type='medium14' className="flex-1 text-sm text-gray-500 mr-1" numberOfLines={1}>
                                     {formData.loginAccount || 'Chọn tài khoản'}
                                 </Text>
                                 <AntDesign name="down" size={14} color="#6B7280" style={styles.iconSpacing}/>
                                 <TouchableOpacity onPress={handleAddLoginAccount} style={styles.iconWrapper}>
                                     <AntDesign name="plus" size={16} color="#6B7280" />
                                 </TouchableOpacity>
                             </View>
                         </TouchableOpacity>
                     </Block>
                </Block>
                 {/* Hàng 3 */}
                <Block className="mb-4">
                     <TextField
                        label="Ghi chú"
                        value={formData.note}
                        onChangeText={(text) => handleInputChange('note', text)}
                        multiline
                        placeholder="Nhập ghi chú..."
                        labelProps={{ className: "text-xs mb-1 text-gray-600" }}
                        containerClassName="border-0 rounded-none px-0"
                        className="bg-transparent px-0 pb-1 text-sm text-gray-800"
                        style={styles.textAreaLineHeight}
                    />
                </Block>
            </Block>


            {/* --- Phần Thông tin cá nhân --- */}
            <Block className="mt-2 border-t border-gray-200 pt-4">
                 <Text type="semiBold16" className="mb-3 text-gray-700">
                    Thông tin cá nhân
                </Text>
                {/* Hàng 1 */}
                <Block className="flex-row gap-4 mb-4">
                    <Block className="flex-1">
                        <TextField
                            label="Số CMND/CCCD"
                            value={formData.idCard}
                            onChangeText={(text) => handleInputChange('idCard', text)}
                            keyboardType="number-pad"
                            placeholder="Nhập số CMND/CCCD"
                            labelProps={{ className: "text-xs  text-gray-600" }}
                            containerClassName="border-0 rounded-none px-0"
                            className="bg-transparent px-0 text-sm text-gray-800"
                            style={styles.textFieldLineHeight}
                        />
                    </Block>
                    <Block className="flex-1">
                        <Text type="medium14" className="text-xs mb-1 text-gray-600">
                            Ngày sinh
                        </Text>
                        <TouchableOpacity onPress={() => setShowBirthDatePicker(true)} activeOpacity={0.7}>
                            <View style={[styles.lineInputContainer, styles.dropdownPlaceholderView]}>
                                <Text
                                    type='medium14'
                                    className={`flex-1 text-sm mr-2 ${formData.birthday ? 'text-gray-800' : 'text-gray-400'}`}
                                    numberOfLines={1}
                                >
                                    {formData.birthday || 'YYYY-MM-DD'}
                                </Text>
                                <AntDesign name="calendar" size={16} color="#6B7280" />
                            </View>
                        </TouchableOpacity>
                    </Block>
                </Block>
                 {/* Hàng 2 */}
                <Block className="mb-4">
                     <Text type="medium14" className="text-xs mb-1 text-gray-600">
                        Giới tính
                    </Text>
                     <View style={styles.radioGroupContainer}>
                         <RadioButton label="Nam" selected={formData.gender === 'Nam'} onSelect={() => handleInputChange('gender', 'Nam')} />
                         <RadioButton label="Nữ" selected={formData.gender === 'Nữ'} onSelect={() => handleInputChange('gender', 'Nữ')} />
                     </View>
                </Block>
            </Block>


            {/* --- Phần Thông tin liên hệ --- */}
            <Block className="mt-6 border-t border-gray-200 pt-4">
                <Text type="semiBold16" className="mb-3 text-gray-700">
                    Thông tin liên hệ
                </Text>
                <Block className="flex-row gap-4 mb-4">
                    {/* Cột Địa chỉ */}
                    <Block className="flex-1">
                    <TextField
                            label="Địa Chỉ"
                            value={formData.email}
                            onChangeText={(text) => handleInputChange('email', text)}
                            keyboardType="email-address"
                            placeholder="Nhập địa chỉ"
                            labelProps={{ className: "text-xs mb-1 text-gray-600" }}
                            containerClassName="border-0 rounded-none px-0"
                            className="bg-transparent px-0 pb-1 text-sm text-gray-800"
                            style={styles.textFieldLineHeight}
                        />
                    </Block>
                    {/* Cột Khu vực */}
                    <Block className="flex-1">
                        <Text type="medium14" className="text-xs mb-1 text-gray-600">
                            Khu vực
                        </Text>
                        <TouchableOpacity onPress={handleSelectArea} activeOpacity={0.7}>
                            <View style={[styles.lineInputContainer, styles.dropdownPlaceholderView]}>
                                <AntDesign name="search1" size={16} color="#9CA3AF" style={{ marginRight: 6 }}/>
                                <Text
                                    type='medium14'
                                    className={`flex-1 text-sm ${formData.area ? 'text-gray-800' : 'text-gray-400'}`} 
                                    numberOfLines={1}
                                >
                                    {formData.area || 'Chọn Tỉnh/TP - Quận/Huyện'}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    </Block>
                </Block>

                {/* Hàng 2: Email & Phường xã */}
                <Block className="flex-row gap-4 mb-4">
                    {/* Cột Email */}
                    <Block className="flex-1">
                        <TextField
                            label="Email"
                            value={formData.email}
                            onChangeText={(text) => handleInputChange('email', text)}
                            keyboardType="email-address"
                            placeholder="Nhập email"
                            labelProps={{ className: "text-xs mb-1 text-gray-600" }}
                            containerClassName="border-0 rounded-none px-0"
                            className="bg-transparent px-0 pb-1 text-sm text-gray-800"
                            style={styles.textFieldLineHeight}
                        />
                    </Block>
                    {/* Cột Phường xã */}
                    <Block className="flex-1">
                        <Text type="medium14" className="text-xs mb-1 text-gray-600">
                            Phường xã
                        </Text>
                        <TouchableOpacity onPress={handleSelectWard} activeOpacity={0.7}>
                            <View style={[styles.lineInputContainer, styles.dropdownPlaceholderView]}>
                                <AntDesign name="search1" size={16} color="#9CA3AF" style={{ marginRight: 6 }}/>
                                <Text
                                    type='medium14'
                                    className={`flex-1 text-sm ${formData.ward ? 'text-gray-800' : 'text-gray-400'}`} 
                                    numberOfLines={1}
                                >
                                    {formData.ward || 'Chọn Phường/Xã'}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    </Block>
                </Block>

                {/* Hàng 3: Facebook */}
                <Block className="mb-4">
                    <TextField
                        label="Facebook"
                        value={formData.facebook}
                        onChangeText={(text) => handleInputChange('facebook', text)}
                        placeholder="Nhập link facebook"
                        labelProps={{ className: "text-xs mb-1 text-gray-600" }}
                        containerClassName="border-0 rounded-none px-0"
                        className="bg-transparent px-0 pb-1 text-sm text-gray-800"
                        style={styles.textFieldLineHeight}
                    />
                </Block>
            </Block>



            {/* --- Render DatePickers --- */}
            {showBirthDatePicker && (
                <DateTimePicker
                    testID="birthDatePicker"
                    value={selectedBirthDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onChangeBirthDate}
                />
            )}
            {showStartDatePicker && (
                <DateTimePicker
                    testID="startDatePicker"
                    value={selectedStartDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onChangeStartDate}
                />
            )}


        </ScrollView>
    );
};

// --- StyleSheet ---
const styles = StyleSheet.create({
    tabContentContainer: {
        padding: 16,
        flexGrow: 1,
    },
    avatarPlaceholder: {
        width: 100,
        height: 100,
        borderRadius: 8,
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: '#D1D5DB',
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    avatarImage: {
        width: '100%',
        height: '100%',
        borderRadius: 8,
    },
    textFieldLineHeight: {
        minHeight: 35,
        fontSize: 14,
        color: '#1F2937',
    },
    textAreaLineHeight: {
        minHeight: 60, // Giữ nguyên hoặc điều chỉnh nếu cần
        fontSize: 14,
        color: '#1F2937',
        textAlignVertical: 'top',
    },
    lineInputContainer: {
        height: 40,
        borderBottomWidth: 1,
        borderColor: '#D1D5DB',
        justifyContent: 'center',
        paddingHorizontal: 2,
        flexDirection: 'row',
        alignItems: 'center',
    },
    dropdownPlaceholderView: {
        // Style cụ thể nếu cần, ngoài lineInputContainer
    },
    boxedInputContainer: {
        minHeight: 44,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#D1D5DB',
        padding: 8,
        backgroundColor: 'white',
    },
    multiSelectContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
    },
    iconSpacing: {
        marginHorizontal: 6,
    },
    iconWrapper: {
        padding: 2,
    },
    radioGroupContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
    },
    radioButtonContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 24,
    },
    radioButton: {
        height: 20,
        width: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#6B7280',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
    },
    radioButtonSelected: {
        borderColor: '#3B82F6',
    },
    radioButtonInner: {
        height: 10,
        width: 10,
        borderRadius: 5,
        backgroundColor: '#3B82F6',
    },
    radioLabel: {
        fontSize: 14,
        color: '#374151',
    },
});