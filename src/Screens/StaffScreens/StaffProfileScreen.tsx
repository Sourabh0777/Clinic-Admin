import React, {useEffect, useState} from 'react';
import {
  StyleSheet,
  Dimensions,
  View,
  Text,
  StatusBar,
  Image,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Modal,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {Button, Divider} from '@rneui/themed';
import Snackbar from 'react-native-snackbar';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../../theme/theme';
import {useAppDispatch, useAppSelector} from '../../redux/hooks';
import AsyncStorage from '@react-native-async-storage/async-storage'; // For token management
import {API} from '../../api';
import {logout} from '../../redux/actions/auth/authSlice';

const {width, height} = Dimensions.get('screen');

const StaffProfileScreen = () => {
  // hooks
  const dispatch = useAppDispatch();
  interface ProfileData {
    firstName: string;
    lastName: string;
    profilePictureUrl?: string;
    role?: string;
    phoneNumber?: string;
    emailAddress?: string;
    address?: string;
    dateOfJoining?: any;
  }

  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setIsLoading(true);
        // Retrieve the authentication token
        const token = await AsyncStorage.getItem('authToken');

        // Make API call to fetch staff profile
        const response = await API.get('/staff/profile', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setProfileData(response.data);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching profile:', error);
        setIsLoading(false);
        Snackbar.show({
          text: 'Failed to load profile',
          textColor: COLORS.White,
          backgroundColor: COLORS.Red,
          duration: Snackbar.LENGTH_SHORT,
        });
      }
    };

    loadProfile();
  }, []);

  const showLogoutConfirmation = () => {
    setLogoutModalVisible(true);
  };

  const cancelLogout = () => {
    setLogoutModalVisible(false);
  };

  const confirmLogout = async () => {
    try {
      await dispatch(logout());
      setLogoutModalVisible(false);
      Snackbar.show({
        text: 'Logged out Successfully',
        textColor: COLORS.White,
        backgroundColor: COLORS.Green,
        duration: Snackbar.LENGTH_SHORT,
      });
    } catch (error) {
      console.error('Logout error:', error);
      Snackbar.show({
        text: 'Logout failed',
        textColor: COLORS.White,
        backgroundColor: COLORS.Red,
        duration: Snackbar.LENGTH_SHORT,
      });
    }
  };

  const navigateToEditProfile = () => {
    // Navigate to edit profile screen
    // navigation.navigate('EditProfile');
    Snackbar.show({
      text: 'Edit Profile feature coming soon',
      duration: Snackbar.LENGTH_SHORT,
    });
  };

  const navigateToAvailability = () => {
    // navigation.navigate('Availability');
    Snackbar.show({
      text: 'Availability management coming soon',
      duration: Snackbar.LENGTH_SHORT,
    });
  };

  const navigateToReviews = () => {
    // navigation.navigate('Reviews');
    Snackbar.show({
      text: 'Patient reviews coming soon',
      duration: Snackbar.LENGTH_SHORT,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={COLORS.Primary} barStyle="light-content" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header Section */}
        <View style={styles.headerContainer} />

        {/* Profile Info Section */}
        <View style={styles.profileContainer}>
          <View style={styles.avatarContainer}>
            <Image
              style={styles.avatarStyle}
              source={
                profileData?.profilePictureUrl
                  ? {uri: profileData.profilePictureUrl}
                  : require('../../assets/images/doctorprofile.png')
              }
            />
            <TouchableOpacity
              onPress={navigateToEditProfile}
              style={styles.editButton}>
              <MaterialCommunityIcons
                name="account-edit"
                size={24}
                color={COLORS.Primary}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.nameContainer}>
            <Text style={styles.doctorName}>
              {isLoading
                ? 'Loading...'
                : `${profileData?.firstName} ${profileData?.lastName}`}
            </Text>
            <View style={styles.specialtyBadge}>
              <Text style={styles.specialtyText}>
                {profileData?.role || 'Staff'}
              </Text>
            </View>
          </View>

          <View style={styles.contactInfoContainer}>
            <View style={styles.contactItem}>
              <MaterialCommunityIcons
                name="phone"
                size={20}
                color={COLORS.Primary}
              />
              <Text style={styles.contactText}>
                {profileData?.phoneNumber || 'N/A'}
              </Text>
            </View>
            <View style={styles.contactItem}>
              <MaterialCommunityIcons
                name="email"
                size={20}
                color={COLORS.Primary}
              />
              <Text style={styles.contactText}>
                {profileData?.emailAddress || 'N/A'}
              </Text>
            </View>
          </View>
        </View>

        {/* Professional Details Card */}
        <View style={styles.detailsCard}>
          <Text style={styles.sectionTitle}>Personal Details</Text>
          <Divider
            width={1}
            color={COLORS.Secondary}
            style={{marginVertical: 10}}
          />

          <View style={styles.detailRow}>
            <MaterialCommunityIcons
              name="school"
              size={20}
              color={COLORS.Primary}
            />
            <Text style={styles.detailLabel}>Date of Joining:</Text>
            <Text style={styles.detailValue}>
              {profileData?.dateOfJoining || 'Not available'}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <MaterialCommunityIcons
              name="calendar-clock"
              size={20}
              color={COLORS.Primary}
            />
            <Text style={styles.detailLabel}>Address:</Text>
            <Text style={styles.detailValue}>
              {profileData?.address
                ? `${profileData.address} `
                : 'Not available'}
            </Text>
          </View>
        </View>

        {/* Quick Actions Section */}
        <View style={styles.actionsContainer}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionButtonsRow}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={navigateToAvailability}>
              <MaterialCommunityIcons
                name="calendar-check"
                size={32}
                color={COLORS.Primary}
              />
              <Text style={styles.actionButtonText}>Availability</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={navigateToReviews}>
              <MaterialCommunityIcons
                name="star"
                size={32}
                color={COLORS.Primary}
              />
              <Text style={styles.actionButtonText}>Reviews</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={navigateToEditProfile}>
              <MaterialCommunityIcons
                name="account-edit"
                size={32}
                color={COLORS.Primary}
              />
              <Text style={styles.actionButtonText}>Edit Profile</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Logout Button */}
        <Button
          title="Logout"
          icon={{
            name: 'logout',
            type: 'material-community',
            size: 20,
            color: COLORS.White,
          }}
          iconPosition="left"
          buttonStyle={styles.logoutButton}
          containerStyle={styles.logoutButtonContainer}
          onPress={showLogoutConfirmation}
        />

        {/* Logout Confirmation Modal */}
        <Modal
          animationType="fade"
          transparent={true}
          visible={logoutModalVisible}
          onRequestClose={cancelLogout}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <View style={styles.modalHeader}>
                <MaterialCommunityIcons
                  name="logout"
                  size={28}
                  color={COLORS.Primary}
                />
                <Text style={styles.modalTitle}>Confirm Logout</Text>
              </View>

              <Text style={styles.modalMessage}>
                Are you sure you want to logout from your account?
              </Text>

              <View style={styles.modalButtonContainer}>
                <Button
                  title="Cancel"
                  type="outline"
                  buttonStyle={[styles.modalButton, styles.cancelButton]}
                  titleStyle={{color: COLORS.Primary}}
                  onPress={cancelLogout}
                />
                <Button
                  title="Logout"
                  buttonStyle={[styles.modalButton, styles.confirmButton]}
                  onPress={confirmLogout}
                />
              </View>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.White,
  },
  headerContainer: {
    backgroundColor: COLORS.Primary,
    height: height * 0.12,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    paddingBottom: 10,
    paddingRight: 20,
  },
  settingsButton: {
    padding: 8,
  },
  profileContainer: {
    alignItems: 'center',
    marginTop: -height * 0.06,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatarStyle: {
    width: width * 0.3,
    height: width * 0.3,
    resizeMode: 'cover',
    borderRadius: (width * 0.3) / 2,
    backgroundColor: COLORS.Secondary,
    borderWidth: 4,
    borderColor: COLORS.White,
  },
  editButton: {
    position: 'absolute',
    bottom: 5,
    right: 0,
    backgroundColor: COLORS.White,
    borderRadius: 20,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: COLORS.Black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  nameContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  doctorName: {
    color: COLORS.Black,
    fontSize: 22,
    fontWeight: 'bold',
    fontFamily: FONTFAMILY.poppins_medium,
  },
  specialtyBadge: {
    backgroundColor: COLORS.Primary,
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 5,
  },
  specialtyText: {
    color: COLORS.White,
    fontSize: FONTSIZE.size_14,
    fontFamily: FONTFAMILY.poppins_medium,
  },
  contactInfoContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    marginTop: 15,
    width: '100%',
    paddingHorizontal: 20,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
  },
  contactText: {
    color: COLORS.Black,
    fontSize: FONTSIZE.size_14,
    fontFamily: FONTFAMILY.poppins_medium,
    marginLeft: 10,
  },
  detailsCard: {
    marginHorizontal: SPACING.space_20,
    marginTop: SPACING.space_20,
    backgroundColor: COLORS.White,
    padding: SPACING.space_15,
    borderRadius: BORDERRADIUS.radius_15,
    elevation: 3,
    shadowColor: COLORS.Black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  sectionTitle: {
    color: COLORS.Primary,
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: FONTFAMILY.poppins_medium,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  detailLabel: {
    color: COLORS.Black,
    fontSize: 15,
    fontWeight: '500',
    marginLeft: 10,
    width: 110,
  },
  detailValue: {
    color: COLORS.Black,
    fontSize: 15,
    flex: 1,
  },
  actionsContainer: {
    marginHorizontal: SPACING.space_20,
    marginTop: SPACING.space_20,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  actionButton: {
    backgroundColor: COLORS.Secondary,
    borderRadius: BORDERRADIUS.radius_15,
    padding: 15,
    alignItems: 'center',
    justifyContent: 'center',
    width: width * 0.27,
    elevation: 2,
    shadowColor: COLORS.Black,
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },
  actionButtonText: {
    color: COLORS.Black,
    fontSize: 12,
    fontFamily: FONTFAMILY.poppins_medium,
    marginTop: 5,
    textAlign: 'center',
  },
  logoutButton: {
    backgroundColor: COLORS.Primary,
    paddingVertical: 12,
  },
  logoutButtonContainer: {
    margin: SPACING.space_20,
    borderRadius: BORDERRADIUS.radius_10,
    marginBottom: 30,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: width * 0.85,
    backgroundColor: COLORS.White,
    borderRadius: BORDERRADIUS.radius_15,
    padding: SPACING.space_20,
    elevation: 5,
    shadowColor: COLORS.Black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.space_10,
  },
  modalTitle: {
    color: COLORS.Primary,
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  modalMessage: {
    color: COLORS.Black,
    fontSize: FONTSIZE.size_16,
    marginVertical: SPACING.space_15,
  },
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.space_10,
  },
  modalButton: {
    paddingHorizontal: SPACING.space_20,
    paddingVertical: SPACING.space_10,
    minWidth: width * 0.35,
  },
  cancelButton: {
    borderColor: COLORS.Primary,
    borderWidth: 1,
  },
  confirmButton: {
    backgroundColor: COLORS.Primary,
  },
});

export default StaffProfileScreen;
