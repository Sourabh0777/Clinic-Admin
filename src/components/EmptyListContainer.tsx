import {Text, View} from 'react-native';
import React from 'react';

const EmptyListContainer = ({message}: any) => {
  return (
    <View
      style={{marginTop: 100, alignItems: 'center', justifyContent: 'center'}}>
      <Text>{message}</Text>
    </View>
  );
};

export default EmptyListContainer;
