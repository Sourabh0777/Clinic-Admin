import {Dimensions, StatusBar, StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {COLORS, FONTFAMILY, FONTSIZE, SPACING} from '../theme/theme';
import LottieView from 'lottie-react-native';
const {height, width} = Dimensions.get('screen');
const SplashScreen = () => {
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
});
export default SplashScreen;
