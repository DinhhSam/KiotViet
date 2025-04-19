// src/screens/main/PriceSettingsScreen/components/FilterModal/components/FilterSection.tsx
import React from 'react';
import { Block, Text } from '@components';

export interface FilterSectionProps {
    children: React.ReactNode;
    containerClassName?: string;
    titleClassName?: string;
}

export const FilterSection = ({  children, containerClassName, titleClassName }: FilterSectionProps) => {
    return (
        <Block className={`mb-4 ${containerClassName}`}>
            {children}
            <Block className="h-px bg-gray-200 mt-3" />
        </Block>
    );
};