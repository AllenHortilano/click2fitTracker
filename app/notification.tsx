// app/notifications.tsx
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    SafeAreaView,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useAuth } from '../Auth/authcontext';
import NavigationBar from '../navbar/NavigationBar';
import { notificationStyles } from './styles/notification';

// UserProfile interface (for username)
interface UserProfile {
    username: string;
    // Add other profile fields if needed, but username is crucial for keying AsyncStorage
}

// NEW: Interface for ApprovedCartItem, consistent with homeScreen.tsx
interface ApprovedCartItem {
    _id: string;
    name: string;
    calories: number;
    quantity: number;
    price: number;
    imageUrl?: string;
    category?: string;
}

// Interface for AppNotification (UPDATED to include order details)
interface AppNotification {
    id: string;
    type: 'payment' | 'calorie_update' | 'general'; // Define possible types
    message: string;
    date: string; // ISO string format
    read: boolean;
    // New fields for calorie_update notifications
    orderId?: string; // Optional, only for calorie_update type
    totalCaloriesConsumed?: number; // Optional, only for calorie_update type
    mealType?: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks'; // Optional, only for calorie_update type
    cartItems?: ApprovedCartItem[]; // Optional, only for calorie_update type
}

const NotificationsScreen = () => {
    const router = useRouter();
    const { userId, isLoggedIn, isLoadingAuth } = useAuth(); // Get userId, isLoggedIn, isLoadingAuth from AuthContext
    const [notifications, setNotifications] = useState<AppNotification[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    // currentUsername state is now redundant if userId is directly used, but kept for consistency with existing keys
    const [currentUsername, setCurrentUsername] = useState<string | null>(null);

    // Function to format date strings for display
    const formatNotificationDate = (dateString: string) => {
        const date = new Date(dateString);
        // Using toLocaleString for a user-friendly format, adjust options as needed
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    // Helper function to format cart items for display
    const formatCartItems = (cartItems: ApprovedCartItem[] | undefined) => {
        if (!cartItems || cartItems.length === 0) {
            return 'No items listed.';
        }
        // Limit to first 3 items and sum their quantities
        const displayItems = cartItems.slice(0, 3).map(item => `${item.name} (x${item.quantity})`).join(', ');
        if (cartItems.length > 3) {
            return `${displayItems}, ...`;
        }
        return displayItems;
    };


    const loadNotifications = useCallback(async () => {
        setIsLoading(true);

        // Wait for authentication state to be ready
        if (isLoadingAuth) {
            return;
        }

        if (!isLoggedIn || !userId) {
            setNotifications([]);
            setCurrentUsername(null);
            Alert.alert('Login Required', 'Please log in to view your notifications.', [
                { text: 'OK', onPress: () => router.replace('/login') }
            ]);
            setIsLoading(false); // Ensure loading state is turned off
            return;
        }

        try {
            // Use userId directly from AuthContext for the notification key
            setCurrentUsername(userId); // Set currentUsername to the actual userId
            const notificationsKey = `${userId}_notifications`;
            const storedNotifications = await AsyncStorage.getItem(notificationsKey);

            if (storedNotifications) {
                setNotifications(JSON.parse(storedNotifications).sort((a: AppNotification, b: AppNotification) => new Date(b.date).getTime() - new Date(a.date).getTime()));
            } else {
                setNotifications([]);
            }
        } catch (error) {
            console.error('Failed to load notifications:', error);
            Alert.alert('Error', 'Failed to load notifications. Please try again.');
        } finally {
            setIsLoading(false);
        }
    }, [userId, isLoggedIn, isLoadingAuth, router]); // Added userId, isLoggedIn, isLoadingAuth to dependencies


    useFocusEffect(
        useCallback(() => {
            loadNotifications();
            return () => {
                // Any cleanup here if needed
            };
        }, [loadNotifications])
    );


    const markNotificationAsRead = async (id: string) => {
        if (!currentUsername) return; // Should not happen if notifications are loaded after login

        const updatedNotifications = notifications.map((notif: AppNotification) => // Explicitly type 'notif'
            notif.id === id ? { ...notif, read: true } : notif
        );
        setNotifications(updatedNotifications);
        try {
            await AsyncStorage.setItem(`${currentUsername}_notifications`, JSON.stringify(updatedNotifications));
        } catch (error) {
            console.error('Failed to save read status:', error);
        }
    };

    const deleteNotification = async (id: string) => {
        if (!currentUsername) return;

        Alert.alert(
            "Delete Notification",
            "Are you sure you want to delete this notification?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    onPress: async () => {
                        const updatedNotifications = notifications.filter((notif: AppNotification) => notif.id !== id); // Explicitly type 'notif'
                        setNotifications(updatedNotifications);
                        try {
                            await AsyncStorage.setItem(`${currentUsername}_notifications`, JSON.stringify(updatedNotifications));
                        } catch (error) {
                            console.error('Failed to delete notification:', error);
                            Alert.alert('Error', 'Failed to delete notification.');
                        }
                    },
                    style: "destructive"
                }
            ]
        );
    };

    const deleteAllNotifications = async () => {
        if (!currentUsername) return;

        Alert.alert(
            "Delete All Notifications",
            "Are you sure you want to delete all notifications? This cannot be undone.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete All",
                    onPress: async () => {
                        setNotifications([]); // Clear state immediately
                        try {
                            await AsyncStorage.removeItem(`${currentUsername}_notifications`);
                            Alert.alert('Cleared', 'All notifications have been deleted.');
                        } catch (error) {
                            console.error('Failed to clear all notifications:', error);
                            Alert.alert('Error', 'Failed to clear all notifications.');
                        }
                    },
                    style: "destructive"
                }
            ]
        );
    };


    const renderNotificationItem = ({ item }: { item: AppNotification }) => (
        <TouchableOpacity
            style={[notificationStyles.notificationCard, item.read ? notificationStyles.notificationCardRead : notificationStyles.notificationCardUnread]}
            onPress={() => markNotificationAsRead(item.id)}
            onLongPress={() => deleteNotification(item.id)} // Option to delete on long press
        >
            <Ionicons
                name={
                    item.type === 'payment'
                        ? 'wallet-outline'
                        : item.type === 'calorie_update'
                            ? 'flame-outline'
                            : 'information-circle-outline'
                }
                size={24}
                color={item.read ? '#7f8c8d' : '#4f8ef7'}
                style={notificationStyles.notificationIcon}
            />
            <View style={notificationStyles.notificationContent}>
                <Text style={notificationStyles.notificationMessage}>{item.message}</Text>
                {item.type === 'calorie_update' && item.orderId && item.totalCaloriesConsumed !== undefined && item.mealType && (
                    <View style={notificationStyles.calorieUpdateDetails}>
                        <Text style={notificationStyles.detailText}>Order ID: {item.orderId.substring(0, 8)}...</Text>
                        <Text style={notificationStyles.detailText}>Meal Type: {item.mealType}</Text>
                        <Text style={notificationStyles.detailText}>Calories: {Math.round(item.totalCaloriesConsumed)} kcal</Text>
                        {item.cartItems && item.cartItems.length > 0 && (
                            <Text style={notificationStyles.detailText}>Items: {formatCartItems(item.cartItems)}</Text>
                        )}
                    </View>
                )}
                <Text style={notificationStyles.notificationDate}>{formatNotificationDate(item.date)}</Text>
            </View>
            {!item.read && (
                <View style={notificationStyles.unreadDot} />
            )}
        </TouchableOpacity>
    );

    if (isLoading) {
        return (
            <SafeAreaView style={notificationStyles.loadingContainer}>
                <ActivityIndicator size="large" color="#4f8ef7" />
                <Text style={notificationStyles.loadingText}>Loading notifications...</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={notificationStyles.safeArea}>
            <View style={notificationStyles.header}>
                <Text style={notificationStyles.headerTitle}>Notifications</Text>
                {notifications.length > 0 && (
                    <TouchableOpacity onPress={deleteAllNotifications} style={notificationStyles.deleteAllButton}>
                        <Ionicons name="trash-outline" size={20} color="#e74c3c" />
                        <Text style={notificationStyles.deleteAllButtonText}>Clear All</Text>
                    </TouchableOpacity>
                )}
            </View>

            {notifications.length === 0 ? (
                <View style={notificationStyles.emptyContainer}>
                    <Ionicons name="notifications-off-outline" size={80} color="#bdc3c7" />
                    <Text style={notificationStyles.emptyText}>No new notifications.</Text>
                </View>
            ) : (
                <FlatList
                    data={notifications}
                    renderItem={renderNotificationItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={notificationStyles.notificationList}
                    showsVerticalScrollIndicator={false}
                />
            )}

            <NavigationBar />
        </SafeAreaView>
    );
};

export default NotificationsScreen;