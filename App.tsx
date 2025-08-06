import React, {useEffect, useState} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {persistor, store} from './src/redux/store';
import {Provider} from 'react-redux';
import {PersistGate} from 'redux-persist/integration/react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AuthStack from './src/Navigators/AuthStack';
import DoctorStack from './src/Navigators/DoctorStack';
import StaffStack from './src/Navigators/StaffStack';
import SplashScreen from './src/Screens/SplashScreen';
import {useAppDispatch, useAppSelector} from './src/redux/hooks';
import {setUserRole} from './src/redux/actions/auth/authSlice';

function App() {
  const {userRole} = useAppSelector(state => state.auth);
  const dispatch = useAppDispatch();
  const checkUserRole = async (): Promise<void> => {
    try {
      const storedUserRole = await AsyncStorage.getItem('userRole');
      const cookieExpirationTimeStr = await AsyncStorage.getItem(
        'cookieExpirationTime',
      );

      if (storedUserRole) {
        dispatch(setUserRole(storedUserRole));
      }

      if (cookieExpirationTimeStr) {
        const cookieExpirationTime = new Date(
          parseInt(cookieExpirationTimeStr, 10),
        );
        const currentTime = new Date();

        if (currentTime > cookieExpirationTime) {
          // Cookie is expired
          await AsyncStorage.removeItem('cookie');
          await AsyncStorage.removeItem('cookieExpirationTime');
          // Redirect to login or handle expired state
          dispatch(setUserRole(null));
        }
      }
    } catch (e) {
      console.error('Failed to fetch the data from storage', e);
    }
  };

  useEffect(() => {
    checkUserRole();
  }, []);

  if (!userRole) {
    <SplashScreen />;
  }

  return (
    <NavigationContainer>
      {userRole === 'Doctor' ? (
        <DoctorStack />
      ) : userRole === 'Staff' ? (
        <StaffStack />
      ) : (
        <AuthStack />
      )}
    </NavigationContainer>
  );
}
export default () => {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <App />
      </PersistGate>
    </Provider>
  );
};
