import {Dimensions, StatusBar, StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {Button} from '@rneui/themed';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../theme/theme';
import {ParamListBase, useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import LottieView from 'lottie-react-native';
const {width, height} = Dimensions.get('screen');
const IntroScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.Primary} barStyle="light-content" />

      <LottieView
        source={require('../assets/LottieFiles/HospitalLottieAnimation.json')}
        autoPlay
        loop
        speed={0.6}
        style={{
          height: height * 0.5,
          width: width * 0.8,
          alignSelf: 'center',
        }}
      />
      <Text style={styles.text}>Mittal Hospital</Text>
      <Text style={[styles.text, {fontFamily: FONTFAMILY.poppins_regular}]}>
        Hospital Management System
      </Text>
      <View
        style={{
          marginHorizontal: SPACING.space_20,
          alignItems: 'center',
          gap: SPACING.space_20,
          bottom: height * 0.1,
          position: 'absolute',
          alignSelf: 'center',
        }}>
        <Button
          onPress={() => navigation.navigate('StaffLogin')}
          title="Staff Login"
          titleStyle={{
            color: COLORS.White,
          }}
          buttonStyle={{
            backgroundColor: COLORS.Primary,
            paddingHorizontal: SPACING.space_20,
            width: width - 40,
          }}
          containerStyle={[
            styles.buttonContainer,
            {marginHorizontal: SPACING.space_20},
          ]}
        />
        <Button
          title="Doctor Login"
          onPress={() => navigation.navigate('DoctorLogin')}
          titleStyle={{
            color: COLORS.White,
          }}
          buttonStyle={{
            backgroundColor: COLORS.Primary,
            paddingHorizontal: SPACING.space_20,
            width: width - 40,
          }}
          containerStyle={[
            styles.buttonContainer,
            {marginHorizontal: SPACING.space_20},
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.White,
  },
  text: {
    fontFamily: FONTFAMILY.poppins_semibold,
    fontSize: FONTSIZE.size_24,
    color: COLORS.Primary,
    alignSelf: 'center',
    marginHorizontal: SPACING.space_20,
    marginTop: SPACING.space_10,
  },
  buttonContainer: {
    borderRadius: BORDERRADIUS.radius_4,
    borderColor: COLORS.Primary,
    borderWidth: 0.5,
  },
});
export default IntroScreen;
