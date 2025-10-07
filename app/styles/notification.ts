// styles/notification.ts
import { StyleSheet } from 'react-native';

export const notificationStyles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#f9fafc',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f9fafc',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#7f8c8d',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 30,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        backgroundColor: '#fff',
        elevation: 2,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#2c3e50',
        top: 15,
    },
    deleteAllButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderRadius: 8,
        backgroundColor: '#fdebeb',
        top: 20,
    },
    deleteAllButtonText: {
        color: '#e74c3c',
        marginLeft: 5,
        fontWeight: '600',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        paddingBottom: 100, // Account for navbar
    },
    emptyText: {
        fontSize: 18,
        color: '#7f8c8d',
        marginTop: 15,
        textAlign: 'center',
    },
    notificationList: {
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 100, // Adjust for NavigationBar height
    },
    notificationCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 15,
        marginBottom: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 2,
        borderWidth: 1,
    },
    notificationCardUnread: {
        borderColor: '#4f8ef7', // Highlight unread notifications
        backgroundColor: '#eaf4ff',
    },
    notificationCardRead: {
        borderColor: '#e0e0e0',
        backgroundColor: '#f0f0f0',
    },
    notificationIcon: {
        marginRight: 15,
    },
    notificationContent: {
        flex: 1,
    },
    notificationMessage: {
        fontSize: 15,
        color: '#34495e',
        fontWeight: '500',
        marginBottom: 5,
    },
    notificationDate: {
        fontSize: 12,
        color: '#7f8c8d',
    },
    unreadDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#4f8ef7',
        marginLeft: 10,
    },
    // NEW styles for calorie update details
    calorieUpdateDetails: {
        marginTop: 5,
        paddingLeft: 5,
        borderLeftWidth: 2,
        borderLeftColor: '#a78bfa', // A nice purple color
        marginBottom: 5,
    },
    detailText: {
        fontSize: 13,
        color: '#555',
        marginBottom: 2,
    },
});