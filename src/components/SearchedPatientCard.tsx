import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {COLORS, FONTFAMILY, FONTSIZE, SPACING} from '../theme/theme';
import {ParamListBase, useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';

const SearchedPatientCard = ({user}: any) => {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      style={styles.patientCard}
      onPress={() => navigation.navigate('PatientScreen', {user})}>
      <View style={styles.patientInfoContainer}>
        <Image
          source={{
            uri:
              user.profileImage ||
              `https://ui-avatars.com/api/?name=${user.firstName}+${user.lastName}&background=random`,
          }}
          style={styles.profileImage}
        />
        <View style={styles.patientDetails}>
          <Text
            style={
              styles.patientName
            }>{`${user.firstName} ${user.lastName}`}</Text>
          <Text style={styles.patientAge}>{`${user.age} years`}</Text>
        </View>
      </View>
      <TouchableOpacity style={styles.moreButton}>
        <MaterialCommunityIcons
          name="chevron-right"
          size={24}
          color={COLORS.Black}
        />
      </TouchableOpacity>
    </TouchableOpacity>
  );
};
const styles = StyleSheet.create({
  patientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.space_16,
    paddingVertical: SPACING.space_12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  patientInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: SPACING.space_12,
  },
  patientDetails: {
    justifyContent: 'center',
  },
  patientName: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_16,
    color: COLORS.Black,
  },
  patientAge: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
    color: COLORS.Grey,
  },
  moreButton: {
    padding: SPACING.space_8,
  },
});
export default SearchedPatientCard;
