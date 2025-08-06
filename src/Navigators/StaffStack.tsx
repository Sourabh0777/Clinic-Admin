import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import StaffBottomTabNavigator from './StaffBottomTabNavigator';
const Stack = createNativeStackNavigator();
const StaffStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="StaffBottomTab" component={StaffBottomTabNavigator} />
    </Stack.Navigator>
  );
};

export default StaffStack;
