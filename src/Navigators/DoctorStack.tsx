import React from 'react';
import BottomTabNavigator from './BottomTabNavigator';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import PatientOPDScreen from '../Screens/DoctorScreens/PatientOPDScreen';
import PatientScreen from '../Screens/DoctorScreens/PatientScreen';
import PrescriptionPadScreen from '../Screens/DoctorScreens/PrescriptionPadScreen';
import BillingScreen from '../Screens/DoctorScreens/BillingScreen';
import ViewPrescription from '../Screens/DoctorScreens/ViewPrescription';
import RescheduleAppointmentScreen from '../Screens/CommonScreens/RescheduleAppointmentScreen';
const Stack = createNativeStackNavigator();
const AppStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="BottomTab" component={BottomTabNavigator} />
      <Stack.Screen
        name="PatientScreen"
        component={PatientScreen}
        options={{animation: 'fade_from_bottom'}}
      />
      <Stack.Screen name="PatientOPD" component={PatientOPDScreen} />
      <Stack.Screen
        name="RescheduleAppointment"
        component={RescheduleAppointmentScreen}
      />
      <Stack.Screen name="PrescriptionPad" component={PrescriptionPadScreen} />
      <Stack.Screen
        name="Billing"
        component={BillingScreen}
        options={{animation: 'slide_from_right'}}
      />
      <Stack.Screen name="ViewPrescription" component={ViewPrescription} />
    </Stack.Navigator>
  );
};

export default AppStack;
