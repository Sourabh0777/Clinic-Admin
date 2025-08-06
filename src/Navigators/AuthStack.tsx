import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import DoctorLogin from '../Screens/DoctorScreens/Auth/DoctorLogin';
import DoctorSignup from '../Screens/DoctorScreens/Auth/DoctorSignup';
import DoctorSignup2 from '../Screens/DoctorScreens/Auth/DoctorSignup2';
import StaffLogin from '../Screens/StaffScreens/Auth/StaffLogin';
import IntroScreen from '../Screens/IntroScreen';
import StaffSignup from '../Screens/StaffScreens/Auth/StaffSignup';

const Stack = createNativeStackNavigator();

const AuthStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="Intro" component={IntroScreen} />
      <Stack.Screen name="DoctorLogin" component={DoctorLogin} />
      <Stack.Screen name="DoctorSignup" component={DoctorSignup} />
      <Stack.Screen name="DoctorSignup2" component={DoctorSignup2} />
      <Stack.Screen name="StaffLogin" component={StaffLogin} />
      <Stack.Screen name="StaffSignup" component={StaffSignup} />
    </Stack.Navigator>
  );
};

export default AuthStack;
