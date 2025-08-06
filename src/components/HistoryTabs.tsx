import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {useState} from 'react';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../theme/theme';
import {Card, Icon} from '@rneui/themed';

const HistoryTabs = ({priorDisease, priorMedication, allergies}: any) => {
  // Patient history tabs
  const [activeHistoryTab, setActiveHistoryTab] = useState('medical');
  //TODO:
  // Parse medications from priorMedication string
  const parseMedications = () => {
    if (!priorMedication) return [];

    // This is a simple parsing example - adjust based on your actual data format
    try {
      // Assuming priorMedication is a JSON string
      return JSON.parse(priorMedication);
    } catch (e) {
      // If not JSON, you could implement custom parsing logic here
      // For now, return an empty array if parsing fails
      return [];
    }
  };

  const medications = parseMedications();

  return (
    <Card containerStyle={styles.cardContainer}>
      <Card.Title style={styles.cardTitle}>Patient History</Card.Title>
      <Card.Divider />
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeHistoryTab === 'medical' && styles.activeTab,
          ]}
          onPress={() => setActiveHistoryTab('medical')}>
          <Text
            style={[
              styles.tabText,
              activeHistoryTab === 'medical' && styles.activeTabText,
            ]}>
            Medical
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeHistoryTab === 'medications' && styles.activeTab,
          ]}
          onPress={() => setActiveHistoryTab('medications')}>
          <Text
            style={[
              styles.tabText,
              activeHistoryTab === 'medications' && styles.activeTabText,
            ]}>
            Medications
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeHistoryTab === 'allergies' && styles.activeTab,
          ]}
          onPress={() => setActiveHistoryTab('allergies')}>
          <Text
            style={[
              styles.tabText,
              activeHistoryTab === 'allergies' && styles.activeTabText,
            ]}>
            Allergies
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabContentContainer}>
        {activeHistoryTab === 'medical' && (
          <>
            {priorDisease ? (
              <Text style={styles.historyText}>{priorDisease}</Text>
            ) : (
              <View style={styles.emptyStateContainer}>
                <Icon
                  name="file-document-outline"
                  type="material-community"
                  size={24}
                  color={COLORS.Grey}
                />
                <Text style={styles.emptyStateText}>
                  No medical history available
                </Text>
              </View>
            )}
          </>
        )}
        {activeHistoryTab === 'medications' && (
          <>
            {medications && medications.length > 0 ? (
              <View style={styles.medicationsContainer}>
                {medications.map((med: any, index: any) => (
                  <View key={index} style={styles.medicationItem}>
                    <View style={styles.medicationHeader}>
                      <Icon
                        name="pill"
                        type="material-community"
                        size={18}
                        color={COLORS.Primary}
                      />
                      <Text style={styles.medicationName}>{med.name}</Text>
                    </View>
                    <Text style={styles.medicationDetails}>
                      Dosage: {med.dosage}
                    </Text>
                    <Text style={styles.medicationDetails}>
                      Frequency: {med.frequency}
                    </Text>
                    <Text style={styles.medicationDetails}>
                      Duration: {med.duration}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.emptyStateContainer}>
                <Icon
                  name="pill"
                  type="material-community"
                  size={24}
                  color={COLORS.Grey}
                />
                <Text style={styles.emptyStateText}>
                  No medications on record
                </Text>
              </View>
            )}
          </>
        )}
        {activeHistoryTab === 'allergies' && (
          <>
            {allergies && allergies.length > 0 ? (
              <View style={styles.allergyContainer}>
                {allergies.map((allergy: string, index: any) => (
                  <View key={index} style={styles.allergyItem}>
                    <Icon
                      name="alert-circle-outline"
                      type="material-community"
                      size={18}
                      color={COLORS.Primary}
                    />
                    <Text style={styles.allergyText}>{allergy}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.emptyStateContainer}>
                <Icon
                  name="shield-check-outline"
                  type="material-community"
                  size={24}
                  color={COLORS.Grey}
                />
                <Text style={styles.emptyStateText}>No allergies reported</Text>
              </View>
            )}
          </>
        )}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: BORDERRADIUS.radius_10,
    marginHorizontal: SPACING.space_16,
    marginVertical: 40,
    padding: SPACING.space_12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardTitle: {
    fontSize: FONTSIZE.size_16,
    fontFamily: FONTFAMILY.poppins_semibold,
    color: COLORS.Primary,
    textAlign: 'left',
  },
  tabsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.space_10,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.space_10,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: COLORS.LightGrey,
  },
  activeTab: {
    borderBottomColor: COLORS.Primary,
  },
  tabText: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
    color: COLORS.Grey,
  },
  activeTabText: {
    fontFamily: FONTFAMILY.poppins_medium,
    color: COLORS.Primary,
  },
  tabContentContainer: {
    padding: SPACING.space_10,
    backgroundColor: '#F8F9FA',
    borderRadius: BORDERRADIUS.radius_8,
    minHeight: 100,
  },
  historyText: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
    lineHeight: 22,
    color: COLORS.Black,
  },
  medicationsContainer: {
    gap: SPACING.space_12,
  },
  medicationItem: {
    backgroundColor: COLORS.White,
    padding: SPACING.space_12,
    borderRadius: BORDERRADIUS.radius_8,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.Primary,
  },
  medicationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.space_4,
  },
  medicationName: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_16,
    color: COLORS.Black,
    marginLeft: SPACING.space_8,
  },
  medicationDetails: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
    color: COLORS.Grey,
    marginLeft: SPACING.space_24,
    marginTop: SPACING.space_2,
  },
  allergyContainer: {
    gap: SPACING.space_8,
  },
  allergyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.White,
    padding: SPACING.space_10,
    borderRadius: BORDERRADIUS.radius_8,
  },
  allergyText: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
    color: COLORS.Black,
    marginLeft: SPACING.space_8,
  },
  emptyStateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.space_20,
  },
  emptyStateText: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
    color: COLORS.Grey,
    marginTop: SPACING.space_8,
    textAlign: 'center',
  },
});

export default HistoryTabs;
