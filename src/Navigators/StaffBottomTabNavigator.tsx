import React from 'react';
import {View, StyleSheet, Dimensions, useWindowDimensions} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import SearchScreen from '../Screens/DoctorScreens/SearchScreen';
import OPDListScreen from '../Screens/DoctorScreens/OPDListScreen';
import {COLORS} from '../theme/theme';
import IPDDashboard from '../Screens/CommonScreens/IPDDashboard';
import StaffProfileScreen from '../Screens/StaffScreens/StaffProfileScreen';

const BottomTab = createBottomTabNavigator();

const StaffBottomTabNavigator = () => {
  const {width, height} = useWindowDimensions();
  const isTablet = width > 768; // Assuming 768px as the threshold for tablets

  return (
    <BottomTab.Navigator
      initialRouteName="Search"
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarStyle: styles(isTablet).tabBarStyle,
      }}>
      <BottomTab.Screen
        name="Search"
        component={SearchScreen}
        options={{
          tabBarShowLabel: false,
          tabBarIcon: ({focused}) => (
            <View
              style={[
                styles(isTablet).activeTabBackground,
                focused
                  ? {
                      backgroundColor: COLORS.White,
                      elevation: 10,
                    }
                  : {},
              ]}>
              <MaterialCommunityIcons
                name="account-search-outline"
                color={focused ? COLORS.Black : COLORS.White}
                size={focused ? (isTablet ? 45 : 35) : isTablet ? 40 : 30}
              />
            </View>
          ),
        }}
      />
      <BottomTab.Screen
        name="OPD"
        component={OPDListScreen}
        options={{
          tabBarShowLabel: false,
          tabBarIcon: ({focused}) => (
            <View
              style={[
                styles(isTablet).activeTabBackground,
                focused
                  ? {
                      backgroundColor: COLORS.White,
                      elevation: 10,
                    }
                  : {},
              ]}>
              <MaterialCommunityIcons
                name="clipboard-text-clock-outline"
                color={focused ? COLORS.Black : COLORS.White}
                size={focused ? (isTablet ? 45 : 35) : isTablet ? 40 : 30}
              />
            </View>
          ),
        }}
      />
      <BottomTab.Screen
        name="IPD"
        component={IPDDashboard}
        options={{
          tabBarShowLabel: false,
          tabBarIcon: ({focused}) => (
            <View
              style={[
                styles(isTablet).activeTabBackground,
                focused
                  ? {
                      backgroundColor: COLORS.White,
                      elevation: 10,
                    }
                  : {},
              ]}>
              <MaterialCommunityIcons
                name="iv-bag"
                color={focused ? COLORS.Black : COLORS.White}
                size={focused ? (isTablet ? 45 : 35) : isTablet ? 40 : 30}
              />
            </View>
          ),
        }}
      />
      <BottomTab.Screen
        name="StaffProfile"
        component={StaffProfileScreen}
        options={{
          tabBarShowLabel: false,
          tabBarIcon: ({focused}) => (
            <View
              style={[
                styles(isTablet).activeTabBackground,
                focused
                  ? {
                      backgroundColor: COLORS.White,
                      elevation: 10,
                    }
                  : {},
              ]}>
              <MaterialCommunityIcons
                name="account-outline"
                color={focused ? COLORS.Black : COLORS.White}
                size={focused ? (isTablet ? 45 : 35) : isTablet ? 40 : 30}
              />
            </View>
          ),
        }}
      />
    </BottomTab.Navigator>
  );
};

const styles = (isTablet: boolean) =>
  StyleSheet.create({
    tabBarStyle: {
      backgroundColor: COLORS.Primary,
      height: isTablet ? 100 : Dimensions.get('screen').height * 0.08,
      alignItems: 'center',
      justifyContent: 'center',
    },
    activeTabBackground: {
      backgroundColor: COLORS.Primary,
      padding: isTablet ? 10 : 10,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 40,
      flexDirection: 'row',
      width: isTablet ? 80 : undefined,
      height: isTablet ? 80 : undefined,
    },
  });

export default StaffBottomTabNavigator;
