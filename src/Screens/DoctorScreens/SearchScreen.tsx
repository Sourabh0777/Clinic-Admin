import {
  Dimensions,
  StatusBar,
  StyleSheet,
  View,
  FlatList,
  ActivityIndicator,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  Animated,
  RefreshControl,
} from 'react-native';
import React, {useState, useRef, useEffect, useCallback} from 'react';
import {
  BORDERRADIUS,
  COLORS,
  FONTFAMILY,
  FONTSIZE,
  SPACING,
} from '../../theme/theme';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {SearchBar} from '@rneui/themed';
import {useAppDispatch, useAppSelector} from '../../redux/hooks';
import {
  resetSearchStates,
  searchUser,
  getAllUsers,
} from '../../redux/actions/doctor/doctorSlice';
import Snackbar from 'react-native-snackbar';
import CreatePatientForm from '../../components/CreatePatientForm';
import SearchedPatientCard from '../../components/SearchedPatientCard';

const {width, height} = Dimensions.get('screen');

const PatientListScreen = () => {
  const dispatch = useAppDispatch();
  const {
    searchedPatientData,
    allPatients,
    isLoading,
    isError,
    isSuccess,
    pagination,
  } = useAppSelector(state => state.doctor);
  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [searchMode, setSearchMode] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const slideAnim = useRef(new Animated.Value(height)).current;

  // Get the right data source based on search mode
  const patients = searchMode
    ? searchedPatientData?.users || []
    : allPatients || [];

  const fetchUsers = (pageNum: number) => {
    dispatch(getAllUsers({page: pageNum, limit: 10}));
  };

  useEffect(() => {
    // Reset success state on initial render
    dispatch(resetSearchStates());
    fetchUsers(1);

    // Clean up function to reset success state when component unmounts
    return () => {
      dispatch(resetSearchStates());
    };
  }, []);

  // Callback for successful patient creation
  const handlePatientCreated = () => {
    closeModal();
    dispatch(resetSearchStates());
    onRefresh();
  };
  // Watch for success state changes
  useEffect(() => {
    if (isSuccess && modalVisible) {
      handlePatientCreated();
    }
  }, [isSuccess]);

  // Pull to refresh
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setPage(1);
    fetchUsers(1);
    setRefreshing(false);
  }, []);

  const handleLoadMore = () => {
    if (!isLoading && pagination && page < pagination.totalPages) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchUsers(nextPage);
    }
  };

  const openModal = () => {
    dispatch(resetSearchStates());
    setModalVisible(true);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };
  //TODO: modal is not closing after patient creation
  const closeModal = () => {
    setModalVisible(false);
    Animated.timing(slideAnim, {
      toValue: height,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  // Toggle search mode
  const toggleSearch = () => {
    setSearchMode(!searchMode);
    if (searchMode) {
      // Reset search and show all patients
      setSearch('');
      dispatch(resetSearchStates());
    }
  };

  // Search User Function
  const searchHandler = () => {
    if (search.length >= 2) {
      dispatch(resetSearchStates());
      const params = {
        name: search,
      };
      dispatch(searchUser(params));
      setSearchMode(true);
    } else {
      Snackbar.show({
        text: 'Enter at least 2 characters',
        textColor: COLORS.White,
        backgroundColor: COLORS.Red,
        duration: Snackbar.LENGTH_SHORT,
      });
    }
  };

  // Reset animation when component unmounts
  useEffect(() => {
    return () => {
      slideAnim.setValue(height);
    };
  }, []);

  // Footer component for FlatList (loading indicator)
  const renderFooter = () => {
    if (!isLoading) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={COLORS.Primary} />
      </View>
    );
  };

  // Render empty list component
  const renderEmpty = () => {
    if (isLoading && page === 1) return null;

    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>
          {searchMode
            ? 'No patients found matching your search'
            : 'No patients found'}
        </Text>
        {searchMode && (
          <TouchableOpacity style={styles.resetButton} onPress={toggleSearch}>
            <Text style={styles.resetButtonText}>Show All Patients</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.Primary} barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Patient List</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity style={styles.headerButton} onPress={toggleSearch}>
            <MaterialCommunityIcons
              name={searchMode ? 'close' : 'magnify'}
              size={24}
              color={COLORS.White}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar (Toggle visibility) */}
      {searchMode && (
        <View style={styles.searchContainer}>
          <SearchBar
            placeholder="Search patient..."
            onChangeText={txt => setSearch(txt)}
            value={search}
            containerStyle={styles.searchContainerStyle}
            placeholderTextColor={COLORS.LightGrey}
            searchIcon={{color: COLORS.Black}}
            inputContainerStyle={styles.searchInputStyle}
            onSubmitEditing={searchHandler}
            autoFocus={true}
          />
        </View>
      )}

      {/* Patient List */}
      {isLoading && page === 1 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.Primary} />
        </View>
      ) : (
        <FlatList
          data={patients}
          keyExtractor={item => item._id}
          renderItem={({item}) => <SearchedPatientCard user={item} />}
          contentContainerStyle={[
            styles.listContainer,
            patients.length === 0 && styles.emptyListContainer,
          ]}
          ListEmptyComponent={renderEmpty}
          ListFooterComponent={renderFooter}
          onEndReached={!searchMode ? handleLoadMore : null}
          onEndReachedThreshold={0.3}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[COLORS.Primary]}
            />
          }
        />
      )}

      {/* Floating Action Button */}
      <TouchableOpacity
        activeOpacity={0.7}
        style={styles.fab}
        onPress={openModal}
        disabled={isLoading}>
        <MaterialCommunityIcons name="plus" size={30} color={COLORS.White} />
      </TouchableOpacity>

      {/* Modal for Patient Creation */}
      <Modal
        animationType="none"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}>
        <View style={styles.modalOverlay}>
          <Animated.View
            style={[styles.modalView, {transform: [{translateY: slideAnim}]}]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create New Patient</Text>
              <TouchableOpacity onPress={closeModal}>
                <MaterialCommunityIcons
                  name="close"
                  size={24}
                  color={COLORS.Black}
                />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.modalContent}>
              <CreatePatientForm />
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.White,
  },
  header: {
    backgroundColor: COLORS.Primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.space_16,
    paddingVertical: SPACING.space_12,
  },
  headerTitle: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_20,
    color: COLORS.White,
  },
  headerButtons: {
    flexDirection: 'row',
  },
  headerButton: {
    marginLeft: SPACING.space_16,
    padding: SPACING.space_4,
  },
  searchContainer: {
    paddingHorizontal: SPACING.space_8,
    paddingVertical: SPACING.space_4,
    backgroundColor: COLORS.White,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  searchContainerStyle: {
    backgroundColor: 'transparent',
    borderColor: COLORS.White,
    borderBottomColor: 'transparent',
    borderTopColor: 'transparent',
    padding: 0,
  },
  searchInputStyle: {
    backgroundColor: COLORS.White,
    borderColor: COLORS.Primary,
    borderWidth: 1,
    borderBottomWidth: 1,
    borderRadius: BORDERRADIUS.radius_4,
    height: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    paddingBottom: SPACING.space_20,
  },
  emptyListContainer: {
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.space_36,
  },
  emptyText: {
    fontFamily: FONTFAMILY.poppins_regular,
    fontSize: FONTSIZE.size_16,
    color: COLORS.Black,
    textAlign: 'center',
    marginBottom: SPACING.space_16,
  },
  resetButton: {
    paddingVertical: SPACING.space_8,
    paddingHorizontal: SPACING.space_16,
    backgroundColor: COLORS.Primary,
    borderRadius: BORDERRADIUS.radius_8,
  },
  resetButtonText: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_14,
    color: COLORS.White,
  },
  footerLoader: {
    paddingVertical: SPACING.space_16,
    alignItems: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: SPACING.space_24,
    right: SPACING.space_24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.Primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    zIndex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalView: {
    backgroundColor: COLORS.White,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.space_16,
    paddingVertical: SPACING.space_16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  modalTitle: {
    fontFamily: FONTFAMILY.poppins_medium,
    fontSize: FONTSIZE.size_18,
    color: COLORS.Black,
  },
  modalContent: {
    paddingBottom: SPACING.space_20,
  },
});

export default PatientListScreen;
