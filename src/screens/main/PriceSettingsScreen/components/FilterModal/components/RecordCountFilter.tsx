import React, { useState } from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { Block, Text, Modal } from '@components';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '@themes'; 

interface RecordCountFilterProps {
    onCountChange: (count: number) => void;
    initialCount?: number;
}

export const RecordCountFilter = ({
    onCountChange,
    initialCount = 20,
}: RecordCountFilterProps) => {
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [selectedCount, setSelectedCount] = useState<number>(initialCount);


    const recordCounts = [15, 20, 30, 50, 100];

   
    const handleCountSelect = (count: number) => {
        setSelectedCount(count);      
        setIsModalVisible(false);      
        onCountChange(count);          
    };

    return (
        <Block className="flex-row items-center justify-between bg-gray-200 px-4 rounded-md">
            <Text type="regular14" className="text-gray-700">Số bản ghi:</Text> 
            <TouchableOpacity
                onPress={() => setIsModalVisible(true)}
                className="flex-row items-center"
            >
                <Text type="regular14" className="text-gray-800 mr-1">
                    {selectedCount}
                </Text>
                <MaterialCommunityIcons name="chevron-down" size={20} color={colors.gray[600] || '#6B7280'} />
            </TouchableOpacity>

            <Modal
                isVisible={isModalVisible}
                setIsVisible={setIsModalVisible}
                position='bottom' 
                containerClassName="bg-white rounded-t-lg p-4 shadow-lg"
            >
                {recordCounts.map((count) => (
                    <TouchableOpacity
                        key={count}
                        onPress={() => handleCountSelect(count)}
                        className="py-3 flex-row justify-between items-center border-b border-gray-200 last:border-b-0"
                    >
                        <Text type="regular14" className={`font-medium ${selectedCount === count ? 'text-blue-600' : 'text-gray-800'}`}>
                            {count}
                        </Text>
                        {selectedCount === count && (
                            <MaterialCommunityIcons name="check" size={20} color={colors.blue[500] || '#2563EB'} />
                        )}
                    </TouchableOpacity>
                ))}
            </Modal>
        </Block>
    );
};
