import React from 'react';
import { View } from 'react-native';
import { Container } from '../base/Container';
import Header from '../common/Header';

const Layout = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => {
  return (
    <Container>
      <Header title={title} />
      <View className="flex-1 px-4 pt-3">
        {children}
      </View>
    </Container>
  );
};

export default Layout;
