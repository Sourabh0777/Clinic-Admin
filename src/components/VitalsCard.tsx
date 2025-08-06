import {StyleSheet, Text, View, TouchableOpacity} from 'react-native';
import React, {useState} from 'react';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../theme/theme';
import {Card, Icon} from '@rneui/themed';

interface PatientVitals {
  bloodPressure?: string;
  heartRate?: number;
  temperature?: number;
  spo2?: number;
  weight?: number;
  height?: number;
  bmi?: number;
  bloodSugar?: number;
  lastUpdated?: string;
  [key: string]: string | number | undefined;
}

interface VitalInfo {
  key: keyof PatientVitals;
  label: string;
  icon: string;
  color: string;
  unit: string;
}

interface VitalsCardProps {
  vitals?: PatientVitals;
}

const VitalsCard: React.FC<VitalsCardProps> = ({vitals}) => {
  const [patientVitals, setPatientVitals] = useState<PatientVitals>(
    vitals || {
      lastUpdated: 'No data available',
    },
  );

  const [expanded, setExpanded] = useState(false);

  const toggleExpand = () => {
    setExpanded(!expanded);
  };

  // Format values with appropriate units or show "Not available" if missing
  const formatValue = (
    key: keyof PatientVitals,
    value: string | number | undefined,
  ): string => {
    if (value === undefined || value === null) {
      return 'Not available';
    }

    switch (key) {
      case 'bloodPressure':
        return value as string;
      case 'heartRate':
        return `${value} bpm`;
      case 'temperature':
        return `${value}°F`;
      case 'spo2':
        return `${value}%`;
      case 'weight':
        return `${value} kg`;
      case 'height':
        return `${value} cm`;
      case 'bmi':
        return typeof value === 'number' ? value.toFixed(1) : value.toString();
      case 'bloodSugar':
        return `${value} mg/dL`;
      default:
        return value.toString();
    }
  };

  // Check if a vital is available
  const isVitalAvailable = (key: keyof PatientVitals): boolean => {
    return patientVitals[key] !== undefined && patientVitals[key] !== null;
  };

  // Get style for vital value based on availability
  const getVitalValueStyle = (key: keyof PatientVitals): object => {
    return {
      ...styles.vitalValue,
      color: isVitalAvailable(key) ? COLORS.Black : COLORS.Grey,
      fontFamily: isVitalAvailable(key)
        ? FONTFAMILY.poppins_medium
        : FONTFAMILY.poppins_light,
    };
  };

  // Primary vitals displayed in main view
  const primaryVitals: VitalInfo[] = [
    {
      key: 'bloodPressure',
      label: 'Blood Pressure',
      icon: 'heart',
      color: COLORS.Red,
      unit: '',
    },
    {
      key: 'heartRate',
      label: 'Heart Rate',
      icon: 'heartbeat',
      color: COLORS.Red,
      unit: 'bpm',
    },
    {
      key: 'temperature',
      label: 'Temperature',
      icon: 'thermometer-half',
      color: COLORS.Orange,
      unit: '°F',
    },
    {
      key: 'spo2',
      label: 'O₂ Saturation',
      icon: 'tint',
      color: COLORS.Blue,
      unit: '%',
    },
  ];

  // Secondary vitals displayed when expanded
  const secondaryVitals: VitalInfo[] = [
    {
      key: 'weight',
      label: 'Weight',
      icon: 'balance-scale',
      color: COLORS.Green,
      unit: 'kg',
    },
    {
      key: 'height',
      label: 'Height',
      icon: 'arrows-v',
      color: COLORS.Blue,
      unit: 'cm',
    },
    {
      key: 'bmi',
      label: 'BMI',
      icon: 'calculator',
      color: COLORS.Orange,
      unit: '',
    },
    {
      key: 'bloodSugar',
      label: 'Blood Sugar',
      icon: 'tint',
      color: COLORS.Red,
      unit: 'mg/dL',
    },
  ];

  // Check if there are any available secondary vitals
  const hasSecondaryVitals = secondaryVitals.some(vital =>
    isVitalAvailable(vital.key),
  );

  return (
    <Card containerStyle={styles.cardContainer}>
      <View style={styles.cardHeaderContainer}>
        <Card.Title style={styles.cardTitle}>Patient Vitals</Card.Title>
        <Text style={styles.lastUpdatedText}>
          Last updated: {patientVitals.lastUpdated || 'Not available'}
        </Text>
      </View>
      <Card.Divider />

      {/* Primary Vitals Grid */}
      <View style={styles.vitalsGrid}>
        {primaryVitals.map(vital => (
          <View key={vital.key} style={styles.vitalItem}>
            <Icon
              name={vital.icon}
              type="font-awesome"
              color={isVitalAvailable(vital.key) ? vital.color : COLORS.Grey}
              size={20}
            />
            <Text style={styles.vitalLabel}>{vital.label}</Text>
            <Text style={getVitalValueStyle(vital.key)}>
              {formatValue(vital.key, patientVitals[vital.key])}
            </Text>
          </View>
        ))}
      </View>

      {/* Show expand button only if there are any secondary vitals */}
      {hasSecondaryVitals && (
        <TouchableOpacity
          style={styles.expandButton}
          onPress={toggleExpand}
          activeOpacity={0.7}>
          <Text style={styles.expandButtonText}>
            {expanded ? 'Show Less' : 'Show More'}
          </Text>
          <Icon
            name={expanded ? 'chevron-up' : 'chevron-down'}
            type="font-awesome"
            size={14}
            color={COLORS.Primary}
          />
        </TouchableOpacity>
      )}

      {/* Expandable section */}
      {expanded && hasSecondaryVitals && (
        <View style={styles.expandedSection}>
          <Card.Divider style={styles.expandDivider} />
          <Text style={styles.expandedTitle}>Additional Measurements</Text>
          <View style={styles.vitalsGrid}>
            {secondaryVitals
              .filter(vital => isVitalAvailable(vital.key))
              .map(vital => (
                <View key={vital.key} style={styles.vitalItem}>
                  <Icon
                    name={vital.icon}
                    type="font-awesome"
                    color={vital.color}
                    size={20}
                  />
                  <Text style={styles.vitalLabel}>{vital.label}</Text>
                  <Text style={styles.vitalValue}>
                    {formatValue(vital.key, patientVitals[vital.key])}
                  </Text>
                </View>
              ))}
          </View>
        </View>
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: BORDERRADIUS.radius_10,
    marginHorizontal: SPACING.space_16,
    marginVertical: SPACING.space_20,
    padding: SPACING.space_12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeaderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: FONTSIZE.size_16,
    fontFamily: FONTFAMILY.poppins_semibold,
    color: COLORS.Primary,
    textAlign: 'left',
  },
  lastUpdatedText: {
    fontSize: FONTSIZE.size_12,
    fontFamily: FONTFAMILY.poppins_regular,
    color: COLORS.Grey,
  },
  vitalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: SPACING.space_8,
  },
  vitalItem: {
    width: '48%',
    backgroundColor: '#F8F9FA',
    padding: SPACING.space_12,
    borderRadius: BORDERRADIUS.radius_8,
    marginBottom: SPACING.space_10,
    alignItems: 'center',
  },
  vitalLabel: {
    fontSize: FONTSIZE.size_12,
    fontFamily: FONTFAMILY.poppins_regular,
    color: COLORS.Grey,
    marginTop: SPACING.space_4,
  },
  vitalValue: {
    fontSize: FONTSIZE.size_16,
    fontFamily: FONTFAMILY.poppins_medium,
    color: COLORS.Black,
    marginTop: SPACING.space_2,
  },
  expandedSection: {
    marginTop: SPACING.space_4,
  },
  expandedTitle: {
    fontSize: FONTSIZE.size_14,
    fontFamily: FONTFAMILY.poppins_medium,
    color: COLORS.Primary,
    marginVertical: SPACING.space_8,
    textAlign: 'center',
  },
  expandDivider: {
    marginVertical: SPACING.space_10,
  },
  expandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.space_4,
    paddingVertical: SPACING.space_8,
  },
  expandButtonText: {
    fontSize: FONTSIZE.size_14,
    fontFamily: FONTFAMILY.poppins_medium,
    color: COLORS.Primary,
    marginRight: SPACING.space_4,
  },
});

export default VitalsCard;
