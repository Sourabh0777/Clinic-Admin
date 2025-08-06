import {Image, StyleSheet, Text, View, TouchableOpacity} from 'react-native';
import React from 'react';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../theme/theme';
import {ParamListBase, useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Button, Icon} from '@rneui/themed';

const UserDetailsSection = ({user, doctor, prescription, screenType}: any) => {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();

  // Format phone number for better readability
  const formatPhoneNumber = (phoneNumber: string) => {
    if (!phoneNumber) return '';
    return phoneNumber.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
  };

  return (
    <View style={styles.container}>
      <View style={styles.profileSection}>
        <View style={styles.avatarContainer}>
          <Image
            source={{
              uri:
                user.profileImage ||
                `https://ui-avatars.com/api/?name=${user.firstName}+${user.lastName}&background=random`,
            }}
            style={styles.avatar}
          />
          <View style={styles.badgeContainer}>
            <Icon
              name={user.gender === 'Male' ? 'male' : 'female'}
              type="font-awesome-5"
              color={COLORS.White}
              size={12}
            />
          </View>
        </View>

        <View style={styles.userInfo}>
          <Text style={styles.userName}>
            {user?.firstName} {user?.lastName}
          </Text>

          <View style={styles.infoRow}>
            <Icon
              name="calendar"
              type="font-awesome-5"
              size={12}
              color={COLORS.Secondary}
              style={styles.infoIcon}
            />
            <Text style={styles.infoText}>{user?.age} years</Text>
          </View>

          <View style={styles.infoRow}>
            <Icon
              name="phone-alt"
              type="font-awesome-5"
              size={12}
              color={COLORS.Secondary}
              style={styles.infoIcon}
            />
            <Text style={styles.infoText}>
              {formatPhoneNumber(user?.mobileNumber)}
            </Text>
          </View>

          {user?.email && (
            <View style={styles.infoRow}>
              <Icon
                name="envelope"
                type="font-awesome-5"
                size={12}
                color={COLORS.Secondary}
                style={styles.infoIcon}
              />
              <Text style={styles.infoText} numberOfLines={1}>
                {user?.email}
              </Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.actionsContainer}>
        {screenType === 'patientScreen' && (
          <>
            <Button
              title="Create OPD"
              containerStyle={styles.createButtonContainer}
              buttonStyle={styles.createButton}
              onPress={() =>
                navigation.navigate('Billing', {
                  patient: user,
                  appointmentType: 'OPD',
                })
              }
            />
            <Button
              title="Create IPD"
              containerStyle={styles.createButtonContainer}
              buttonStyle={styles.createButton}
              onPress={() =>
                navigation.navigate('Billing', {
                  patient: user,
                  appointmentType: 'IPD',
                })
              }
            />
          </>
        )}

        {screenType == 'opdScreen' && (
          <Button
            title="Prescription Pad"
            icon={{
              name: 'file-medical',
              type: 'font-awesome-5',
              size: 15,
              color: 'white',
            }}
            iconPosition="left"
            containerStyle={styles.prescriptionButtonContainer}
            buttonStyle={styles.prescriptionButton}
            titleStyle={styles.buttonTitle}
            onPress={() => {
              navigation.navigate('PrescriptionPad', {
                user,
                doctor,
                prescription,
              });
            }}
          />
        )}

        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.iconButton}>
            <Icon
              name="message"
              type="material"
              color={COLORS.White}
              size={20}
            />
          </TouchableOpacity>

          <TouchableOpacity style={styles.iconButton}>
            <Icon
              name="phone"
              type="font-awesome"
              color={COLORS.White}
              size={20}
            />
          </TouchableOpacity>

          <TouchableOpacity style={styles.iconButton}>
            <Icon
              name="history"
              type="font-awesome-5"
              color={COLORS.White}
              size={20}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.Primary,
    borderBottomLeftRadius: BORDERRADIUS.radius_20,
    borderBottomRightRadius: BORDERRADIUS.radius_20,
    paddingTop: SPACING.space_20,
    paddingBottom: SPACING.space_36,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  profileSection: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.space_24,
    alignItems: 'center',
    marginBottom: SPACING.space_16,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: SPACING.space_16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: COLORS.White,
  },
  badgeContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.Primary,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.White,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontFamily: FONTFAMILY.poppins_semibold,
    fontSize: FONTSIZE.size_20,
    color: COLORS.White,
    marginBottom: SPACING.space_4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.space_4,
  },
  infoIcon: {
    marginRight: SPACING.space_8,
  },
  infoText: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
    color: COLORS.White,
    opacity: 0.9,
  },
  actionsContainer: {
    backgroundColor: COLORS.Secondary,
    marginHorizontal: SPACING.space_20,
    borderRadius: BORDERRADIUS.radius_10,
    padding: SPACING.space_16,
    marginTop: SPACING.space_10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: -SPACING.space_24,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  buttonContainer: {
    backgroundColor: COLORS.Secondary,
    marginHorizontal: SPACING.space_20,
    borderRadius: BORDERRADIUS.radius_10,
    padding: SPACING.space_16,
    marginTop: SPACING.space_10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    marginBottom: -SPACING.space_24,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  createButtonContainer: {
    borderRadius: BORDERRADIUS.radius_4,
  },
  createButton: {
    backgroundColor: COLORS.Primary,
    paddingHorizontal: SPACING.space_20,
  },
  prescriptionButtonContainer: {
    flex: 1,
    borderRadius: BORDERRADIUS.radius_8,
    marginRight: SPACING.space_10,
  },
  prescriptionButton: {
    backgroundColor: COLORS.Primary,
    paddingVertical: SPACING.space_10,
  },
  buttonTitle: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
  },
  quickActions: {
    flexDirection: 'row',
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: SPACING.space_8,
  },
});

export default UserDetailsSection;
