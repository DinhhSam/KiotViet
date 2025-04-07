import { Text } from '@components/base/Text';
import { remapProps } from 'nativewind';
import { ReactNode } from 'react';
import { FlatList, FlatListProps, View } from 'react-native';

interface ListProps<ItemT = any> extends FlatListProps<ItemT> {
  loading?: boolean;
  emptyText?: string;
}

const CustomList = ({
  ListEmptyComponent,
  loading,
  emptyText,
  refreshing,
  style,
  contentContainerStyle,
  ...props
}: ListProps) => {
  const renderEmptyComponent = (): ReactNode => {
    if (!loading && !refreshing) {
      return (
        (ListEmptyComponent && renderEmptyComponent()) || (
          <View className="h-full w-full flex-1 items-center justify-center p-5">
            <Text type="medium16" className="text-center text-black" selectable>
              {emptyText || 'No data available'}
            </Text>
          </View>
        )
      );
    } else {
      return null;
    }
  };
  return (
    <FlatList
      style={style}
      contentContainerStyle={contentContainerStyle}
      ListEmptyComponent={renderEmptyComponent}
      {...props}
    />
  );
};

export const List = remapProps(CustomList, {
  className: 'style',
  contentContainerClassName: 'contentContainerStyle',
});
