import {StyleSheet, Text, View, TouchableOpacity} from 'react-native';
import React from 'react';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../theme/theme';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {ParamListBase, useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
const PastAppointmentCard = ({appointment}: any) => {
  const formatedDate = new Date(appointment.appointmentDate);
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  return (
    <View style={styles.container}>
      <View
        style={{
          borderRightColor: COLORS.LightGrey,
          borderRightWidth: 1,
          marginVertical: SPACING.space_4,
          paddingHorizontal: SPACING.space_20,
          alignItems: 'center',
          height: 60,
        }}>
        <Text
          style={{
            fontFamily: FONTFAMILY.poppins_medium,
            fontSize: FONTSIZE.size_24,
            color: COLORS.Red,
          }}>
          {formatedDate.getDate()}
        </Text>
        <Text
          style={{
            fontFamily: FONTFAMILY.poppins_medium,
            fontSize: FONTSIZE.size_14,
            color: COLORS.Primary,
          }}>
          {formatedDate.toLocaleDateString('en-GB', {
            month: 'short',
          })}
        </Text>
      </View>
      <Text
        style={{
          fontFamily: FONTFAMILY.poppins_medium,
          fontSize: FONTSIZE.size_18,
          color: COLORS.Black,
        }}>
        {appointment.appointmentId}
      </Text>
      <TouchableOpacity
        onPress={() => navigation.navigate('ViewPrescription', {appointment})}
        style={{
          borderLeftColor: COLORS.LightGrey,
          borderLeftWidth: 1,
          marginVertical: SPACING.space_4,
          paddingHorizontal: SPACING.space_20,
          alignItems: 'center',
          justifyContent: 'center',
          height: 60,
        }}>
        <MaterialCommunityIcons
          name="eye"
          size={FONTSIZE.size_24}
          color={COLORS.Black}
        />
        <Text
          style={{
            fontFamily: FONTFAMILY.poppins_medium,
            fontSize: FONTSIZE.size_12,
            color: COLORS.Black,
          }}>
          View
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginHorizontal: SPACING.space_20,
    marginTop: SPACING.space_10,
    borderWidth: 0.5,
    borderColor: COLORS.LightGrey,
    borderRadius: BORDERRADIUS.radius_8,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
export default PastAppointmentCard;
