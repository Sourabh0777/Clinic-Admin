import {
  Animated,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
  Modal,
  SafeAreaView,
  StatusBar,
  Dimensions,
} from 'react-native';
import React, {useState, useEffect, useRef} from 'react';
import {
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  BORDERRADIUS,
  SPACING,
} from '../theme/theme';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import PastAppointmentCard from './PastAppointmentCard';
import EmptyListContainer from './EmptyListContainer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {API} from '../api';
import WebView from 'react-native-webview';

interface ExpandableItemsParams {
  user: any;
  refresh: boolean;
}

interface DocumentItem {
  _id: string;
  reportName: string;
  updatedAt: string;
  url: string;
  type?: string;
}

const ExpandableItems = ({user, refresh}: ExpandableItemsParams) => {
  // Expandable Items States
  const [expandedAppointments, setExpandedAppointments] = useState(false);
  const [expandedLabReports, setExpandedLabReports] = useState(false);
  const [expandedPrescriptions, setExpandedPrescriptions] = useState(false);

  // Animation Values
  const animationAppointments = useRef(new Animated.Value(0)).current;
  const animationLabReports = useRef(new Animated.Value(0)).current;
  const animationPrescriptions = useRef(new Animated.Value(0)).current;

  // Height Animations for smooth expansion
  const [appointmentsHeight] = useState(new Animated.Value(0));
  const [labReportsHeight] = useState(new Animated.Value(0));
  const [prescriptionsHeight] = useState(new Animated.Value(0));

  // Loading States
  const [isLoadingAppointments, setIsLoadingAppointments] = useState(false);
  const [isLoadingLabReports, setIsLoadingLabReports] = useState(false);
  const [isLoadingPrescriptions, setIsLoadingPrescriptions] = useState(false);

  // Data States
  const [pastAppointments, setPastAppointments] = useState<any[]>([]);
  const [previousLabReports, setPreviousLabReports] = useState<DocumentItem[]>(
    [],
  );
  const [previousPrescriptions, setPreviousPrescriptions] = useState<
    DocumentItem[]
  >([]);

  // Document Viewer State
  const [documentModalVisible, setDocumentModalVisible] = useState(false);
  const [currentDocumentUrl, setCurrentDocumentUrl] = useState('');
  const [currentDocumentTitle, setCurrentDocumentTitle] = useState('');

  // Toggle Functions with Animation
  const toggleExpandAppointments = () => {
    if (!expandedAppointments) {
      // Only fetch data when expanding
      getPastAppointments();
    }

    // Animate the rotation
    Animated.timing(animationAppointments, {
      toValue: expandedAppointments ? 0 : 1,
      duration: 300,
      useNativeDriver: true,
    }).start();

    // Animate the content height
    Animated.timing(appointmentsHeight, {
      toValue: expandedAppointments ? 0 : 1,
      duration: 300,
      useNativeDriver: false,
    }).start();

    setExpandedAppointments(!expandedAppointments);

    // Close other sections
    if (!expandedAppointments) {
      setExpandedLabReports(false);
      setExpandedPrescriptions(false);

      // Reset other animations
      Animated.timing(animationLabReports, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();

      Animated.timing(animationPrescriptions, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();

      Animated.timing(labReportsHeight, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }).start();

      Animated.timing(prescriptionsHeight, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  };

  const toggleExpandLabReports = () => {
    if (!expandedLabReports) {
      // Only fetch data when expanding
      getPastlabReports();
    }

    Animated.timing(animationLabReports, {
      toValue: expandedLabReports ? 0 : 1,
      duration: 300,
      useNativeDriver: true,
    }).start();

    Animated.timing(labReportsHeight, {
      toValue: expandedLabReports ? 0 : 1,
      duration: 300,
      useNativeDriver: false,
    }).start();

    setExpandedLabReports(!expandedLabReports);

    // Close other sections
    if (!expandedLabReports) {
      setExpandedAppointments(false);
      setExpandedPrescriptions(false);

      Animated.timing(animationAppointments, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();

      Animated.timing(animationPrescriptions, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();

      Animated.timing(appointmentsHeight, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }).start();

      Animated.timing(prescriptionsHeight, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  };

  const toggleExpandPrescriptions = () => {
    if (!expandedPrescriptions) {
      // Only fetch data when expanding
      getPastPrescriptions();
    }

    Animated.timing(animationPrescriptions, {
      toValue: expandedPrescriptions ? 0 : 1,
      duration: 300,
      useNativeDriver: true,
    }).start();

    Animated.timing(prescriptionsHeight, {
      toValue: expandedPrescriptions ? 0 : 1,
      duration: 300,
      useNativeDriver: false,
    }).start();

    setExpandedPrescriptions(!expandedPrescriptions);

    // Close other sections
    if (!expandedPrescriptions) {
      setExpandedAppointments(false);
      setExpandedLabReports(false);

      Animated.timing(animationAppointments, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();

      Animated.timing(animationLabReports, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();

      Animated.timing(appointmentsHeight, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }).start();

      Animated.timing(labReportsHeight, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  };

  // Arrow Rotation Animations
  const arrowRotationAppointments = animationAppointments.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const arrowRotationLabReports = animationLabReports.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const arrowRotationPrescriptions = animationPrescriptions.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  // Content Height Animations
  const contentHeightAppointments = appointmentsHeight.interpolate({
    inputRange: [0, 1],
    outputRange: [
      0,
      pastAppointments?.length ? pastAppointments.length * 140 + 50 : 100,
    ],
  });

  const contentHeightLabReports = labReportsHeight.interpolate({
    inputRange: [0, 1],
    outputRange: [
      0,
      previousLabReports?.length ? previousLabReports.length * 100 + 50 : 100,
    ],
  });

  const contentHeightPrescriptions = prescriptionsHeight.interpolate({
    inputRange: [0, 1],
    outputRange: [
      0,
      previousPrescriptions?.length
        ? previousPrescriptions.length * 100 + 50
        : 100,
    ],
  });

  // API Calls
  const getPastAppointments = async () => {
    if (pastAppointments.length > 0 && expandedAppointments) return;

    setIsLoadingAppointments(true);
    try {
      const cookie = await AsyncStorage.getItem('cookie');
      const response = await API.get(
        `/appointment/getUserPastAppointments/${user._id}`,
        {
          headers: {
            Cookie: JSON.parse(cookie || '{}'),
          },
        },
      );
      if (response) {
        setPastAppointments(response.data?.appointments || []);
      }
    } catch (error: any) {
      console.log(
        'ERROR AT GET PAST APPOINTMENTS::',
        error.response?.data || error,
      );
    } finally {
      setIsLoadingAppointments(false);
    }
  };

  const getPastlabReports = async () => {
    if (previousLabReports.length > 0 && expandedLabReports) return;

    setIsLoadingLabReports(true);
    try {
      const cookie = await AsyncStorage.getItem('cookie');
      const response = await API.get(`/lab/reports/${user._id}`, {
        headers: {
          Cookie: JSON.parse(cookie || '{}'),
        },
      });
      if (response) {
        setPreviousLabReports(response.data?.reports || []);
      }
    } catch (error: any) {
      console.log(
        'ERROR AT GET PAST LAB REPORTS::',
        error.response?.data || error,
      );
    } finally {
      setIsLoadingLabReports(false);
    }
  };

  const getPastPrescriptions = async () => {
    if (previousPrescriptions.length > 0 && expandedPrescriptions) return;

    setIsLoadingPrescriptions(true);
    try {
      const cookie = await AsyncStorage.getItem('cookie');
      const response = await API.get(`/lab/prescriptions/${user._id}`, {
        headers: {
          Cookie: JSON.parse(cookie || '{}'),
        },
      });
      if (response) {
        setPreviousPrescriptions(response.data?.reports || []);
      }
    } catch (error: any) {
      console.log(
        'ERROR AT GET PAST PRESCRIPTIONS::',
        error.response?.data || error,
      );
    } finally {
      setIsLoadingPrescriptions(false);
    }
  };

  // Open document in-app
  const openDocument = (document: DocumentItem) => {
    setCurrentDocumentUrl(document.url);
    setCurrentDocumentTitle(document.reportName);
    setDocumentModalVisible(true);
  };

  // Initial data fetch on refresh change
  useEffect(() => {
    if (expandedAppointments) getPastAppointments();
    if (expandedLabReports) getPastlabReports();
    if (expandedPrescriptions) getPastPrescriptions();
  }, [refresh]);

  // Render section header with icon
  const renderSectionHeader = (
    title: string,
    isExpanded: boolean,
    arrowRotation: any,
    icon: string,
    iconColor: string,
    onPress: () => void,
  ) => (
    <TouchableOpacity
      style={[styles.header, isExpanded ? styles.activeHeader : {}]}
      onPress={onPress}
      activeOpacity={0.7}>
      <View style={styles.headerContent}>
        <View
          style={[styles.iconContainer, {backgroundColor: iconColor + '15'}]}>
          <MaterialCommunityIcons
            name={icon}
            size={FONTSIZE.size_24}
            color={iconColor}
          />
        </View>
        <Text style={styles.headerTitle}>{title}</Text>
      </View>
      <Animated.View style={{transform: [{rotate: arrowRotation}]}}>
        <MaterialCommunityIcons
          name="chevron-down"
          size={FONTSIZE.size_24}
          color={COLORS.Grey}
        />
      </Animated.View>
    </TouchableOpacity>
  );

  // Render loading indicator
  const renderLoading = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="small" color={COLORS.Primary} />
      <Text style={styles.loadingText}>Loading...</Text>
    </View>
  );

  // Add this function to your component
  const renderDocument = () => {
    const fileExtension =
      currentDocumentUrl?.split('.').pop()?.toLowerCase() || '';
    const isPdf = fileExtension === 'pdf';
    const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(
      fileExtension,
    );

    if (isPdf) {
      // Use Google Docs viewer for PDFs
      return (
        <WebView
          source={{
            uri: `https://docs.google.com/viewer?url=${encodeURIComponent(
              currentDocumentUrl,
            )}&embedded=true`,
          }}
          startInLoadingState={true}
          renderLoading={() => (
            <View style={styles.webViewLoading}>
              <ActivityIndicator color={COLORS.Primary} size="large" />
            </View>
          )}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          onError={syntheticEvent => {
            const {nativeEvent} = syntheticEvent;
            console.error('WebView error: ', nativeEvent);
          }}
        />
      );
    } else if (isImage) {
      // For images, use direct HTML embedding for better display
      return (
        <WebView
          source={{
            html: `
            <!DOCTYPE html>
            <html>
              <head>
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <style>
                  body, html { 
                    margin: 0; 
                    padding: 0; 
                    height: 100%; 
                    display: flex; 
                    justify-content: center; 
                    align-items: center; 
                    background-color: #f5f5f5; 
                  }
                  img { 
                    max-width: 100%; 
                    max-height: 100%; 
                    object-fit: contain; 
                  }
                </style>
              </head>
              <body>
                <img src="${currentDocumentUrl}" alt="Document" />
              </body>
            </html>
          `,
          }}
          originWhitelist={['*']}
          javaScriptEnabled={true}
          startInLoadingState={true}
          renderLoading={() => (
            <View style={styles.webViewLoading}>
              <ActivityIndicator color={COLORS.Primary} size="large" />
            </View>
          )}
        />
      );
    } else {
      // For other file types, try direct loading
      return (
        <WebView
          source={{uri: currentDocumentUrl}}
          startInLoadingState={true}
          renderLoading={() => (
            <View style={styles.webViewLoading}>
              <ActivityIndicator color={COLORS.Primary} size="large" />
            </View>
          )}
          originWhitelist={['*']}
          javaScriptEnabled={true}
          domStorageEnabled={true}
        />
      );
    }
  };

  // Modern document card component
  const DocumentCard = ({document}: {document: DocumentItem}) => (
    <TouchableOpacity
      style={styles.documentCard}
      onPress={() => openDocument(document)}
      activeOpacity={0.8}>
      <View style={styles.documentIconContainer}>
        <MaterialCommunityIcons
          name={
            document.type === 'prescription'
              ? 'file-document-outline'
              : 'file-chart-outline'
          }
          size={24}
          color={COLORS.White}
        />
      </View>
      <View style={styles.documentInfo}>
        <Text style={styles.documentTitle} numberOfLines={1}>
          {document.reportName}
        </Text>
        <Text style={styles.documentDate}>
          {new Date(document.updatedAt).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </Text>
      </View>
      <View style={styles.viewButtonContainer}>
        <TouchableOpacity
          style={styles.viewButton}
          onPress={() => openDocument(document)}>
          <Text style={styles.viewButtonText}>View</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Past Appointments Section */}
      <View style={styles.section}>
        {renderSectionHeader(
          'Past Appointments',
          expandedAppointments,
          arrowRotationAppointments,
          'calendar-clock',
          COLORS.Primary,
          toggleExpandAppointments,
        )}

        <Animated.View
          style={[
            styles.contentContainer,
            {height: contentHeightAppointments},
          ]}>
          {isLoadingAppointments ? (
            renderLoading()
          ) : (
            <FlatList
              data={pastAppointments}
              keyExtractor={item => item._id || item.id}
              renderItem={({item}) => (
                <PastAppointmentCard appointment={item} />
              )}
              ListEmptyComponent={() => (
                <EmptyListContainer message="No past appointments available" />
              )}
              contentContainerStyle={styles.flatlistContent}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
            />
          )}
        </Animated.View>
      </View>

      {/* Lab Reports Section */}
      <View style={styles.section}>
        {renderSectionHeader(
          'Lab Reports',
          expandedLabReports,
          arrowRotationLabReports,
          'test-tube',
          COLORS.Green,
          toggleExpandLabReports,
        )}

        <Animated.View
          style={[styles.contentContainer, {height: contentHeightLabReports}]}>
          {isLoadingLabReports ? (
            renderLoading()
          ) : (
            <FlatList
              data={previousLabReports}
              keyExtractor={item => item._id}
              renderItem={({item}) => (
                <DocumentCard document={{...item, type: 'lab'}} />
              )}
              ListEmptyComponent={() => (
                <EmptyListContainer message="No previous lab reports available" />
              )}
              contentContainerStyle={styles.flatlistContent}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
            />
          )}
        </Animated.View>
      </View>

      {/* Prescriptions Section */}
      <View style={styles.section}>
        {renderSectionHeader(
          'Prescriptions',
          expandedPrescriptions,
          arrowRotationPrescriptions,
          'file-document-outline',
          COLORS.Blue,
          toggleExpandPrescriptions,
        )}

        <Animated.View
          style={[
            styles.contentContainer,
            {height: contentHeightPrescriptions},
          ]}>
          {isLoadingPrescriptions ? (
            renderLoading()
          ) : (
            <FlatList
              data={previousPrescriptions}
              keyExtractor={item => item._id}
              renderItem={({item}) => (
                <DocumentCard document={{...item, type: 'prescription'}} />
              )}
              ListEmptyComponent={() => (
                <EmptyListContainer message="No previous prescriptions available" />
              )}
              contentContainerStyle={styles.flatlistContent}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
            />
          )}
        </Animated.View>
      </View>

      {/* Document Viewer Modal */}
      <Modal
        animationType="slide"
        transparent={false}
        visible={documentModalVisible}
        onRequestClose={() => setDocumentModalVisible(false)}>
        <SafeAreaView style={styles.modalContainer}>
          <StatusBar barStyle="dark-content" />
          <View style={styles.modalHeader}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => setDocumentModalVisible(false)}>
              <MaterialCommunityIcons
                name="arrow-left"
                size={24}
                color={COLORS.Black}
              />
            </TouchableOpacity>
            <Text style={styles.modalTitle} numberOfLines={1}>
              {currentDocumentTitle}
            </Text>
            <View style={styles.spacer} />
          </View>
          <View style={styles.webViewContainer}>
            {currentDocumentUrl ? (
              renderDocument()
            ) : (
              <View style={styles.errorContainer}>
                <MaterialCommunityIcons
                  name="alert-circle-outline"
                  size={48}
                  color={COLORS.Red}
                />
                <Text style={styles.errorText}>Unable to load document</Text>
              </View>
            )}
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
};

const {width} = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SPACING.space_16,
    paddingVertical: SPACING.space_12,
  },
  section: {
    marginBottom: SPACING.space_16,
    backgroundColor: COLORS.White,
    borderRadius: BORDERRADIUS.radius_15,
    shadowColor: COLORS.Black,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.space_16,
    paddingVertical: SPACING.space_18,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  activeHeader: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.LightGrey || '#F5F5F5',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.space_12,
  },
  headerTitle: {
    fontFamily: FONTFAMILY.poppins_semibold,
    fontSize: FONTSIZE.size_16,
    color: COLORS.Black,
  },
  contentContainer: {
    overflow: 'hidden',
  },
  flatlistContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING ? SPACING.space_12 : 12,
    paddingVertical: SPACING ? SPACING.space_12 : 12,
  },
  loadingContainer: {
    padding: SPACING ? SPACING.space_20 : 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  loadingText: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
    color: COLORS.Grey,
    marginLeft: SPACING ? SPACING.space_8 : 8,
  },
  documentCard: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: COLORS.Black,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
    alignItems: 'center',
  },
  documentIconContainer: {
    width: 42,
    height: 42,
    borderRadius: 8,
    backgroundColor: COLORS.Primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  documentInfo: {
    flex: 1,
  },
  documentTitle: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
    color: COLORS.Black,
    marginBottom: 4,
  },
  documentDate: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_12,
    color: COLORS.Grey,
  },
  viewButtonContainer: {
    marginLeft: 10,
  },
  viewButton: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    backgroundColor: '#F0F7FF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2EFFF',
  },
  viewButtonText: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_12,
    color: COLORS.Primary || '#0066FF',
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    backgroundColor: '#FFFFFF',
    zIndex: 10,
  },
  backButton: {
    padding: 8,
  },
  modalTitle: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_18,
    color: COLORS.Black,
    marginLeft: 16,
    flex: 1,
  },
  spacer: {
    width: 40,
  },
  webViewContainer: {
    flex: 1,
  },
  webViewLoading: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_16,
    color: COLORS.Grey,
    marginTop: 16,
  },
});

export default ExpandableItems;
