import {Linking, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React from 'react';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../theme/theme';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
const DocumentDetailsCard = ({document}: any) => {
  const formatedDate = new Date(document.createdAt);

  return (
    <View style={styles.container}>
      <View
        style={{
          borderRightColor: COLORS.LightGrey,
          borderRightWidth: 1,
          marginVertical: SPACING.space_4,
          paddingHorizontal: SPACING.space_20,
          alignItems: 'center',
          justifyContent: 'center',
          height: 50,
        }}>
        <Text
          style={{
            fontFamily: FONTFAMILY.poppins_medium,
            fontSize: FONTSIZE.size_18,
            color: COLORS.Primary,
          }}>
          {formatedDate.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: '2-digit',
          })}
        </Text>
      </View>
      <Text
        style={{
          fontFamily: FONTFAMILY.poppins_medium,
          fontSize: FONTSIZE.size_18,
          color: COLORS.Black,
        }}>
        {document?.reportName}
      </Text>
      <TouchableOpacity
        style={{
          borderLeftColor: COLORS.LightGrey,
          borderLeftWidth: 1,
          marginVertical: SPACING.space_4,
          paddingHorizontal: SPACING.space_20,
          alignItems: 'center',
          justifyContent: 'center',
          height: 60,
        }}
        onPress={() => {
          Linking.openURL(document?.url);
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
export default DocumentDetailsCard;
