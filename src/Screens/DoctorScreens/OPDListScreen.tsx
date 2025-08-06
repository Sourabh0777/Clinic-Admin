import React, {useEffect, useState, useCallback} from 'react';
import {
  FlatList,
  View,
  StatusBar,
  Text,
  Dimensions,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
} from 'react-native';
import {COLORS, FONTFAMILY, FONTSIZE, SPACING} from '../../theme/theme';
import Header from '../../components/Header';
import AppointmentCard from '../../components/AppointmentCard';
import {API} from '../../api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useIsFocused} from '@react-navigation/native';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import DateTimePicker from '@react-native-community/datetimepicker';

const {width, height} = Dimensions.get('window');

// Define appointment status types
type AppointmentStatus = 'upcoming' | 'completed' | 'cancelled';
type DateFilterOption =
  | 'custom'
  | 'today'
  | 'yesterday'
  | 'thisWeek'
  | 'thisMonth'
  | 'all';

const OPDListScreen = () => {
  const isFocused = useIsFocused();
  const tabBarHeight = useBottomTabBarHeight();

  const [appointments, setAppointments] = useState<any>([]);
  const [activeTab, setActiveTab] = useState<AppointmentStatus>('upcoming');
  const [refresh, setRefresh] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // Pagination state
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);

  // Date filter state
  const [dateFilterVisible, setDateFilterVisible] = useState<boolean>(false);
  const [dateFilterOption, setDateFilterOption] =
    useState<DateFilterOption>('today');
  const [fromDate, setFromDate] = useState<Date>(new Date());
  const [toDate, setToDate] = useState<Date>(new Date());
  const [showFromDatePicker, setShowFromDatePicker] = useState<boolean>(false);
  const [showToDatePicker, setShowToDatePicker] = useState<boolean>(false);

  // Function to get auth cookie
  const getAuthCookie = async () => {
    try {
      const cookie = await AsyncStorage.getItem('cookie');
      return JSON.parse(cookie || '{}');
    } catch (error) {
      console.error('Error getting auth cookie:', error);
      return {};
    }
  };

  // Get Appointments Function with status parameter and pagination
  const getAppointments = async (pageNum = 1, shouldReplace = true) => {
    if (pageNum === 1) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const cookie = await getAuthCookie();

      // Determine which status to fetch based on activeTab
      let statusParam = '';
      switch (activeTab) {
        case 'upcoming':
          statusParam = 'pending';
          break;
        case 'completed':
          statusParam = 'completed';
          break;
        case 'cancelled':
          statusParam = 'cancelled';
          break;
        default:
          statusParam = '';
      }

      // Build query params for the API request
      let params = new URLSearchParams();
      params.append('page', pageNum.toString());
      params.append('limit', limit.toString());

      if (statusParam) {
        params.append('status', statusParam);
      }

      // Add date filter parameters
      if (dateFilterOption === 'custom') {
        params.append('from', fromDate.toISOString().split('T')[0]);
        params.append('to', toDate.toISOString().split('T')[0]);
      } else if (dateFilterOption !== 'all') {
        params.append('dateRange', dateFilterOption);
      }

      // Make API request with parameters
      const response = await API.get(
        `/appointment/getDoctorAppointments?${params.toString()}`,
        {
          headers: {
            Cookie: cookie,
          },
        },
      );

      const newAppointments: any[] = response.data.appointments || [];
      setTotalPages(response.data.pagination?.totalPages || 1);

      // Append or replace based on pagination
      if (shouldReplace) {
        setAppointments(newAppointments);
      } else {
        setAppointments((prev: any) => [...prev, ...newAppointments]);
      }

      setPage(pageNum);
    } catch (error) {
      console.error(`Error fetching ${activeTab} appointments:`, error);
      if (shouldReplace) {
        setAppointments([]);
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const refreshData = () => {
    setRefresh(!refresh);
  };

  const handleTabPress = (tab: AppointmentStatus) => {
    setActiveTab(tab);
    setPage(1);
    setDateFilterOption('all');
  };

  const handleLoadMore = () => {
    if (page < totalPages && !loadingMore && !loading) {
      getAppointments(page + 1, false);
    }
  };

  const handleDateFilterSelect = (option: DateFilterOption) => {
    setDateFilterOption(option);
    setDateFilterVisible(false);
    setPage(1);
  };

  const handleFromDateChange = (event: any, selectedDate?: Date) => {
    setShowFromDatePicker(false);
    if (selectedDate) {
      setFromDate(selectedDate);
    }
  };

  const handleToDateChange = (event: any, selectedDate?: Date) => {
    setShowToDatePicker(false);
    if (selectedDate) {
      setToDate(selectedDate);
    }
  };

  const applyCustomDateFilter = () => {
    setDateFilterVisible(false);
    setPage(1);
  };

  // Get data on screen focus, refresh, or filter change
  useEffect(() => {
    if (isFocused) {
      getAppointments(1, true);
    }
  }, [isFocused, refresh, activeTab, dateFilterOption]);

  // Format date for display
  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  // Tab Button Component
  const TabButton = ({
    title,
    status,
  }: {
    title: string;
    status: AppointmentStatus;
  }) => (
    <TouchableOpacity
      style={[styles.tabButton, activeTab === status && styles.activeTabButton]}
      onPress={() => handleTabPress(status)}>
      <Text
        style={[styles.tabText, activeTab === status && styles.activeTabText]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  // Get active filter text
  const getFilterText = () => {
    switch (dateFilterOption) {
      case 'today':
        return 'Today';
      case 'yesterday':
        return 'Yesterday';
      case 'thisWeek':
        return 'This Week';
      case 'thisMonth':
        return 'This Month';
      case 'custom':
        return `${formatDate(fromDate)} - ${formatDate(toDate)}`;
      default:
        return 'All Dates';
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.Primary} barStyle="light-content" />
      <Header title="Appointments" />

      {/* Tab Buttons */}
      <View style={styles.tabContainer}>
        <TabButton title="Upcoming" status="upcoming" />
        <TabButton title="Completed" status="completed" />
        <TabButton title="Cancelled" status="cancelled" />
      </View>

      {/* Date Filter Button */}
      <TouchableOpacity
        style={styles.filterButton}
        onPress={() => setDateFilterVisible(true)}>
        <Text style={styles.filterText}>📅 {getFilterText()}</Text>
      </TouchableOpacity>

      {loading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={COLORS.Primary} />
        </View>
      ) : (
        <FlatList
          onRefresh={() => getAppointments(1, true)}
          refreshing={loading}
          data={appointments}
          renderItem={({item}) => (
            <AppointmentCard refreshData={refreshData} appointment={item} />
          )}
          keyExtractor={item => item._id}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No {activeTab} appointments</Text>
            </View>
          )}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={() =>
            loadingMore ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={COLORS.Primary} />
              </View>
            ) : null
          }
        />
      )}

      {/* Date Filter Modal */}
      <Modal
        visible={dateFilterVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setDateFilterVisible(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Filter by Date</Text>

            <ScrollView>
              <TouchableOpacity
                style={[
                  styles.filterOption,
                  dateFilterOption === 'all' && styles.selectedFilterOption,
                ]}
                onPress={() => handleDateFilterSelect('all')}>
                <Text style={styles.filterOptionText}>All Dates</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.filterOption,
                  dateFilterOption === 'today' && styles.selectedFilterOption,
                ]}
                onPress={() => handleDateFilterSelect('today')}>
                <Text style={styles.filterOptionText}>Today</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.filterOption,
                  dateFilterOption === 'yesterday' &&
                    styles.selectedFilterOption,
                ]}
                onPress={() => handleDateFilterSelect('yesterday')}>
                <Text style={styles.filterOptionText}>Yesterday</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.filterOption,
                  dateFilterOption === 'thisWeek' &&
                    styles.selectedFilterOption,
                ]}
                onPress={() => handleDateFilterSelect('thisWeek')}>
                <Text style={styles.filterOptionText}>This Week</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.filterOption,
                  dateFilterOption === 'thisMonth' &&
                    styles.selectedFilterOption,
                ]}
                onPress={() => handleDateFilterSelect('thisMonth')}>
                <Text style={styles.filterOptionText}>This Month</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.filterOption,
                  dateFilterOption === 'custom' && styles.selectedFilterOption,
                ]}
                onPress={() => setDateFilterOption('custom')}>
                <Text style={styles.filterOptionText}>Custom Range</Text>
              </TouchableOpacity>

              {dateFilterOption === 'custom' && (
                <View style={styles.customDateContainer}>
                  <View style={styles.datePickerRow}>
                    <Text style={styles.dateLabel}>From:</Text>
                    <TouchableOpacity
                      style={styles.datePickerButton}
                      onPress={() => setShowFromDatePicker(true)}>
                      <Text style={styles.datePickerButtonText}>
                        {formatDate(fromDate)}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.datePickerRow}>
                    <Text style={styles.dateLabel}>To:</Text>
                    <TouchableOpacity
                      style={styles.datePickerButton}
                      onPress={() => setShowToDatePicker(true)}>
                      <Text style={styles.datePickerButtonText}>
                        {formatDate(toDate)}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    style={styles.applyButton}
                    onPress={applyCustomDateFilter}>
                    <Text style={styles.applyButtonText}>Apply</Text>
                  </TouchableOpacity>
                </View>
              )}
            </ScrollView>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setDateFilterVisible(false)}>
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Date Pickers */}
      {showFromDatePicker && (
        <DateTimePicker
          value={fromDate}
          mode="date"
          display="default"
          onChange={handleFromDateChange}
        />
      )}

      {showToDatePicker && (
        <DateTimePicker
          value={toDate}
          mode="date"
          display="default"
          onChange={handleToDateChange}
          minimumDate={fromDate}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.White,
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: SPACING.space_20,
    marginTop: SPACING.space_15,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: COLORS.LightGrey,
  },
  tabButton: {
    flex: 1,
    paddingVertical: SPACING.space_12,
    alignItems: 'center',
  },
  activeTabButton: {
    backgroundColor: COLORS.Primary,
  },
  tabText: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
    color: COLORS.Black,
  },
  activeTabText: {
    color: COLORS.White,
  },
  filterButton: {
    marginHorizontal: SPACING.space_20,
    marginTop: SPACING.space_10,
    padding: SPACING.space_10,
    backgroundColor: COLORS.LightGrey,
    borderRadius: 8,
    alignItems: 'center',
  },
  filterText: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
    color: COLORS.Black,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    marginHorizontal: SPACING.space_20,
    marginTop: SPACING.space_15,
    paddingBottom: 120, // Adjust based on tab bar height
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: height * 0.3,
  },
  emptyText: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_16,
    color: COLORS.Black,
  },
  footerLoader: {
    paddingVertical: SPACING.space_15,
    alignItems: 'center',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: width * 0.85,
    backgroundColor: COLORS.White,
    borderRadius: 15,
    padding: SPACING.space_20,
    maxHeight: height * 0.7,
  },
  modalTitle: {
    fontFamily: FONTFAMILY.poppins_semibold,
    fontSize: FONTSIZE.size_18,
    color: COLORS.Black,
    marginBottom: SPACING.space_15,
    textAlign: 'center',
  },
  filterOption: {
    paddingVertical: SPACING.space_12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.LightGrey,
  },
  selectedFilterOption: {
    backgroundColor: COLORS.Secondary,
  },
  filterOptionText: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_16,
    color: COLORS.Black,
  },
  customDateContainer: {
    marginTop: SPACING.space_10,
    padding: SPACING.space_10,
    backgroundColor: COLORS.LightGrey,
    borderRadius: 8,
  },
  datePickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.space_10,
  },
  dateLabel: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
    color: COLORS.Black,
    width: 60,
  },
  datePickerButton: {
    flex: 1,
    padding: SPACING.space_10,
    backgroundColor: COLORS.White,
    borderRadius: 5,
  },
  datePickerButtonText: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_14,
    color: COLORS.Black,
  },
  applyButton: {
    backgroundColor: COLORS.Primary,
    padding: SPACING.space_10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: SPACING.space_10,
  },
  applyButtonText: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
    color: COLORS.White,
  },
  closeButton: {
    backgroundColor: COLORS.Grey,
    padding: SPACING.space_10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: SPACING.space_15,
  },
  closeButtonText: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
    color: COLORS.White,
  },
});

export default OPDListScreen;
