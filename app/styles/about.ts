import { Dimensions, StyleSheet } from 'react-native';
import { EdgeInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export const styles = (
  isDarkMode: boolean,
  screenWidth: number,
  screenHeight: number,
  insets: EdgeInsets
) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDarkMode ? '#0F172A' : '#F8FAFC',
      paddingTop: insets.top,
    },
    scrollView: {
      flex: 1,
    },
    // Header
    headerContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    backButton: {
      marginRight: 12,
    },
    headerTitle: {
      fontSize: 22,
      fontWeight: '700',
      color: isDarkMode ? '#F1F5F9' : '#1E293B',
    },

    // Section
    section: {
      paddingHorizontal: 10,
      marginBottom: 28,
    },
    sectionTitle: {
      fontSize: 23,
      fontWeight: '700',
      marginBottom: 12,
      color: isDarkMode ? '#F8FAFC' : '#1E293B',
    },
    sectionSubtitle: {
      fontSize: 17,
      fontWeight: '500',
      marginBottom: 18,
      color: isDarkMode ? '#CBD5E1' : '#475569',
    },
    card: {
      backgroundColor: isDarkMode ? '#1E293B' : '#FFF',
      borderRadius: 5,
      padding: 5,
      shadowColor: '#000',
      shadowOpacity: 0.08,
      shadowOffset: { width: 0, height: 2 },
      shadowRadius: 6,
      elevation: 3,
    },
    cardDescription: {
      fontSize: 20,
      lineHeight: 24,
      color: isDarkMode ? '#E2E8F0' : '#334155',
    },

    // Features
    featureSlide: {
      width: width * 0.90,
      marginRight: 16,
      borderRadius: 20,
      overflow: 'hidden',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 6,
      elevation: 4,
    },
    featureGradient: {
      height: 180,
      padding: 20,
      justifyContent: 'center',
    },
    featureContent: {
      flex: 1,
      justifyContent: 'center',
    },
    featureIconContainer: {
      backgroundColor: 'rgba(255,255,255,0.25)',
      borderRadius: 40,
      padding: 12,
      marginBottom: 14,
      alignSelf: 'flex-start',
    },
    featureTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: '#FFF',
      marginBottom: 10,
    },
    featureDescription: {
      fontSize: 18,
      lineHeight: 26,
      color: '#F8FAFC',
    },
    dotsContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginTop: 12,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: '#CBD5E1',
      marginHorizontal: 4,
    },
    activeDot: {
      backgroundColor: '#2563EB',
      width: 12,
    },

    // Team Members
    teamMemberCard: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      backgroundColor: isDarkMode ? '#1E293B' : '#FFF',
      borderRadius: 40,
      padding: 16,
      marginBottom: 18,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 6,
      elevation: 4,
    },
    avatarWrapper: {
      marginRight: 14,
    },
    avatarImage: {
      width: 100,
      height: 100,
      borderRadius: 35,
      borderWidth: 3,
      borderColor: '#4ECDC4',
      top: 50,
    },
    avatarPlaceholder: {
      width: 100,
      height: 100,
      borderRadius: 35,
      backgroundColor: '#94A3B8',
      justifyContent: 'center',
      alignItems: 'center',
    },
    avatarText: {
      fontSize: 24,
      fontWeight: '700',
      color: '#FFF',
    },
    memberInfo: {
      flex: 1,
    },
    memberName: {
      fontSize: 22,
      fontWeight: '700',
      color: isDarkMode ? '#F8FAFC' : '#1E293B',
      marginBottom: 2,
      textAlign: 'center',
    },
    memberRole: {
      fontSize: 20,
      fontWeight: '500',
      color: isDarkMode ? '#38BDF8' : '#2563EB',
      marginBottom: 6,
      textAlign: 'center',
    },
    memberBio: {
      fontSize: 18,
      lineHeight: 20,
      color: isDarkMode ? '#CBD5E1' : '#475569',
      marginBottom: 8,
      textAlign: 'center',
    },
    expertiseContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      justifyContent: 'center',
    },
    expertiseChip: {
      backgroundColor: isDarkMode ? '#334155' : '#E2E8F0',
      borderRadius: 12,
      paddingVertical: 4,
      paddingHorizontal: 10,
    },
    expertiseText: {
      fontSize: 16,
      fontWeight: '500',
      color: isDarkMode ? '#E2E8F0' : '#1E293B',
    },

    // Footer
    footer: {
      paddingVertical: 20,
      alignItems: 'center',
    },
    copyrightText: {
      fontSize: 12,
      marginBottom: 15,
      color: isDarkMode ? '#64748B' : '#94A3B8',
    },
  });
