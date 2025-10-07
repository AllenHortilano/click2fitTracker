import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    ScrollView,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { AnimatedCircularProgress } from 'react-native-circular-progress';
import { useAuth } from '../Auth/authcontext';
import { useTheme } from '../Auth/ThemeContext';
import NavigationBar from '../navbar/NavigationBar';
import { dynamicStyles } from './styles/homescreen'; // Import the styles from the new file


const { width, height } = Dimensions.get('window');

interface UserProfile {
    fullName: string;
    weight: string;
    height: string;
    age: string;
    gender: 'Male' | 'Female';
    goalWeight: string;
    bmrFormula?: 'Mifflin-St Jeor' | 'Revised Harris-Benedict' | 'Katch-McArdle';
    bodyFatPercentage?: string;
    activityLevel?: 'sedentary' | 'lightly active' | 'moderately active' | 'very active' | 'super active';
    username: string;
    email: string;
    studentNo: string;
    yearLevel: string;
    contactNumber: string;
}

interface MealEntry {
    id: string;
    name: string;
    calories: number;
    type: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';
    timestamp: string;
}

interface AppNotification {
    id: string;
    type: 'payment' | 'calorie_update' | 'general';
    message: string;
    date: string;
    read: boolean;
    mealType?: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';
    orderId?: string;
    totalCaloriesConsumed?: number;
    cartItems?: ApprovedCartItem[];
}

interface ApprovedCartItem {
    _id: string;
    name: string;
    calories: number;
    quantity: number;
    price: number;
    imageUrl?: string;
    category?: string;
}

interface PendingCalorieUpdate {
    orderId: string;
    totalCaloriesConsumed: number;
    mealType: MealEntry['type'];
    cartItems: ApprovedCartItem[];
    transactionDate: string;
}

const activityMultipliers: { [key: string]: number } = {
    'sedentary': 1.2,
    'lightly active': 1.375,
    'moderately active': 1.55,
    'very active': 1.725,
    'super active': 1.9,
};

const ADMIN_WEB_API_BASE_URL = 'http://10.0.2.2:8000';
const POLLING_INTERVAL_MS = 10000;

const HomeScreen = () => {
    const { userId, isLoggedIn, isLoadingAuth } = useAuth();
    const { isDarkMode } = useTheme();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [calorieGoal, setCalorieGoal] = useState<number>(0);
    const [caloriesConsumed, setCaloriesConsumed] = useState<number>(0);
    const [mealEntries, setMealEntries] = useState<MealEntry[]>([]);
    const [isLoadingData, setIsLoadingData] = useState(true);

    const pollingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const calculateCalorieGoal = useCallback((user: UserProfile) => {
        const weight = parseFloat(user.weight);
        const height = parseFloat(user.height);
        const age = parseInt(user.age, 10);
        const gender = user.gender;
        const goalWeight = parseFloat(user.goalWeight);

        const bmrFormula = user.bmrFormula || 'Mifflin-St Jeor';
        const bodyFatPercentage = user.bodyFatPercentage ? parseFloat(user.bodyFatPercentage) / 100 : 0;
        const activityLevel = user.activityLevel || 'sedentary';

        if (isNaN(weight) || isNaN(height) || isNaN(age) || !gender) return 0;

        if (bmrFormula === 'Katch-McArdle' && (isNaN(bodyFatPercentage) || bodyFatPercentage < 0 || bodyFatPercentage >= 1)) {
            console.warn("Invalid Body Fat Percentage for Katch-McArdle. Falling back to Mifflin-St Jeor.");
            return calculateCalorieGoal({ ...user, bmrFormula: 'Mifflin-St Jeor' });
        }

        let bmr = 0;
        switch (bmrFormula) {
            case 'Mifflin-St Jeor':
                bmr = (gender === 'Male') ?
                    (10 * weight + 6.25 * height - 5 * age + 5) :
                    (10 * weight + 6.25 * height - 5 * age - 161);
                break;
            case 'Revised Harris-Benedict':
                bmr = (gender === 'Male') ?
                    (13.397 * weight + 4.799 * height - 5.677 * age + 88.362) :
                    (9.247 * weight + 3.098 * height - 4.330 * age + 447.593);
                break;
            case 'Katch-McArdle':
                const lbm = weight * (1 - bodyFatPercentage);
                bmr = 370 + 21.6 * lbm;
                break;
            default:
                console.warn("Unknown BMR formula. Falling back to Mifflin-St Jeor.");
                bmr = (gender === 'Male') ?
                    (10 * weight + 6.25 * height - 5 * age + 5) :
                    (10 * weight + 6.25 * height - 5 * age - 161);
                break;
        }

        const multiplier = activityMultipliers[activityLevel] || 1.2;
        const tdee = bmr * multiplier;

        if (goalWeight > weight) return Math.round(tdee + 300);
        if (goalWeight < weight) return Math.round(tdee - 500);
        return Math.round(tdee);
    }, []);

    const loadData = useCallback(async () => {
        if (!userId) {
            console.log('No userId available. Cannot load profile data.');
            setIsLoadingData(false);
            return;
        }

        setIsLoadingData(true);
        try {
            const userProfileKey = `profileData_${userId}`;
            const storedProfile = await AsyncStorage.getItem(userProfileKey);

            if (storedProfile) {
                const parsedProfile: UserProfile = JSON.parse(storedProfile);
                setProfile(parsedProfile);
                const goal = calculateCalorieGoal(parsedProfile);
                setCalorieGoal(goal);

                const userMealEntriesKey = `mealEntries_${userId}`;
                const storedMealEntries = await AsyncStorage.getItem(userMealEntriesKey);

                const today = new Date().toISOString().split('T')[0];
                let currentDailyCalories = 0;
                let allEntries: MealEntry[] = [];

                if (storedMealEntries) {
                    allEntries = JSON.parse(storedMealEntries);
                    const dailyEntries = allEntries.filter(entry =>
                        entry.timestamp.startsWith(today)
                    );
                    currentDailyCalories = dailyEntries.reduce((sum, entry) => sum + entry.calories, 0);
                    setMealEntries(dailyEntries.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()));
                } else {
                    setMealEntries([]);
                }
                setCaloriesConsumed(Math.round(currentDailyCalories));

            } else {
                Alert.alert('Profile Missing', 'Please complete your registration or update your profile in the profile screen.');
                setCalorieGoal(0);
                setCaloriesConsumed(0);
                setMealEntries([]);
            }
        } catch (error) {
            console.error('Failed to load data:', error);
            Alert.alert('Error', 'Failed to load your data. Please try again.');
        } finally {
            setIsLoadingData(false);
        }
    }, [calculateCalorieGoal, userId]);

    const fetchPendingCalorieUpdates = useCallback(async () => {
        if (!userId) {
            console.log('No userId for fetching pending calorie updates.');
            return;
        }

        try {
            console.log(`[Frontend] Attempting to fetch pending calorie updates for user: ${userId}`);
            const response = await fetch(`${ADMIN_WEB_API_BASE_URL}/api/order/pending-calorie-sync/${userId}`);

            console.log(`[Frontend] Response status for pending updates: ${response.status}`);
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to fetch pending calorie updates from admin web.');
            }

            const data: { message: string; updates: PendingCalorieUpdate[] } = await response.json();
            console.log('[Frontend] Raw data received from pending calorie sync:', JSON.stringify(data, null, 2));

            if (data.updates && data.updates.length > 0) {
                console.log(`[Frontend] Received ${data.updates.length} pending calorie updates.`);

                const userMealEntriesKey = `mealEntries_${userId}`;
                const storedMealEntries = await AsyncStorage.getItem(userMealEntriesKey);
                let allUserEntries: MealEntry[] = storedMealEntries ? JSON.parse(storedMealEntries) : [];

                const notificationsKey = `${userId}_notifications`;
                const storedNotifications = await AsyncStorage.getItem(notificationsKey);
                let notifications: AppNotification[] = storedNotifications ? JSON.parse(storedNotifications) : [];

                let newCaloriesFromApprovedOrders = 0;

                for (const update of data.updates) {
                    console.log('[Frontend] Processing update for orderId:', update.orderId);
                    console.log('[Frontend] Update cartItems:', update.cartItems);
                    update.cartItems.forEach((item: ApprovedCartItem) => {
                        for (let i = 0; i < item.quantity; i++) {
                            const newMealEntry: MealEntry = {
                                id: `${Date.now()}_${update.orderId}_${item._id}_${i}`,
                                name: item.name,
                                calories: Math.round(item.calories),
                                type: update.mealType,
                                timestamp: new Date().toISOString(),
                            };
                            allUserEntries.unshift(newMealEntry);
                            console.log('[Frontend] Added new meal entry:', newMealEntry);
                        }
                    });
                    newCaloriesFromApprovedOrders += Math.round(update.totalCaloriesConsumed);
                    console.log('[Frontend] Total calories added from this order:', update.totalCaloriesConsumed);

                    const newNotification: AppNotification = {
                        id: Date.now().toString(),
                        type: 'calorie_update',
                        message: `Your order (ID: ${update.orderId.substring(0, 8)}...) has been approved! ${Math.round(update.totalCaloriesConsumed)} kcal added.`,
                        date: new Date().toISOString(),
                        read: false,
                        mealType: update.mealType,
                        orderId: update.orderId,
                        totalCaloriesConsumed: Math.round(update.totalCaloriesConsumed),
                        cartItems: update.cartItems,
                    };
                    notifications.unshift(newNotification);
                    console.log('[Frontend] Added new notification:', newNotification);
                }

                await AsyncStorage.setItem(userMealEntriesKey, JSON.stringify(allUserEntries));
                await AsyncStorage.setItem(notificationsKey, JSON.stringify(notifications));

                console.log(`[Frontend] Successfully applied ${newCaloriesFromApprovedOrders} kcal from approved orders.`);

                const today = new Date().toISOString().split('T')[0];
                const updatedDailyEntries = allUserEntries.filter(entry =>
                    entry.timestamp.startsWith(today)
                );
                const updatedConsumedCalories = updatedDailyEntries.reduce((sum, entry) => sum + entry.calories, 0);

                setMealEntries(updatedDailyEntries.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()));
                setCaloriesConsumed(Math.round(updatedConsumedCalories));
                console.log('[Frontend] Updated mealEntries state:', updatedDailyEntries);
                console.log('[Frontend] Updated caloriesConsumed state:', updatedConsumedCalories);

            } else {
                console.log('[Frontend] No new pending calorie updates found.');
            }
        } catch (error: any) {
            console.error('[Frontend] Error fetching/applying pending calorie updates:', error.message);
        }
    }, [userId]);

    useFocusEffect(
        useCallback(() => {
            if (isLoadingAuth) {
                return;
            }

            loadData();

            if (userId) {
                if (pollingIntervalRef.current) {
                    clearInterval(pollingIntervalRef.current);
                }
                fetchPendingCalorieUpdates();
                pollingIntervalRef.current = setInterval(fetchPendingCalorieUpdates, POLLING_INTERVAL_MS);
                console.log('Started polling for calorie updates.');
            }

            return () => {
                if (pollingIntervalRef.current) {
                    clearInterval(pollingIntervalRef.current);
                    console.log('Stopped polling for calorie updates.');
                }
            };
        }, [loadData, fetchPendingCalorieUpdates, userId, isLoadingAuth])
    );

    const removeMealEntry = async (id: string, caloriesToRemove: number) => {
        if (!profile?.username || !userId) {
            Alert.alert('Error', 'User not logged in or profile not loaded. Cannot remove meal entry.');
            return;
        }

        Alert.alert(
            "Remove Entry",
            "Are you sure you want to remove this meal entry?",
            [
                {
                    text: "Cancel",
                    style: "cancel"
                },
                {
                    text: "Remove",
                    onPress: async () => {
                        const userMealEntriesKey = `mealEntries_${userId}`;
                        const storedAllEntries = await AsyncStorage.getItem(userMealEntriesKey);
                        let allUserEntries: MealEntry[] = storedAllEntries ? JSON.parse(storedAllEntries) : [];

                        const updatedAllEntries = allUserEntries.filter(entry => entry.id !== id);

                        await AsyncStorage.setItem(userMealEntriesKey, JSON.stringify(updatedAllEntries));

                        loadData();
                    },
                    style: "destructive"
                }
            ]
        );
    };

    const getFilteredMeals = (type: MealEntry['type']) => {
        const today = new Date().toISOString().split('T')[0];
        return mealEntries.filter(entry => entry.type === type && entry.timestamp.startsWith(today));
    };

    const progressPercent = calorieGoal > 0 ? Math.min(caloriesConsumed / calorieGoal, 1) * 100 : 0;

    const handleNotificationPress = () => {
        router.push({ pathname: '../notification', params: { userId: userId } });
    };

    if (isLoadingAuth || isLoadingData) {
        return (
            <View style={dynamicStyles(isDarkMode).loadingContainer}>
                <View style={dynamicStyles(isDarkMode).loadingContent}>
                    <ActivityIndicator size="large" color={dynamicStyles(isDarkMode).statValue.color} />
                    <Text style={dynamicStyles(isDarkMode).loadingText}>
                        {isLoadingAuth ? 'Checking user session...' : 'Loading your nutritional data...'}
                    </Text>
                </View>
            </View>
        );
    }

    if (!isLoggedIn) {
        return (
            <View style={dynamicStyles(isDarkMode).notLoggedInContainer}>
                <Ionicons name="person-circle-outline" size={80} color={dynamicStyles(isDarkMode).notLoggedInText.color} />
                <Text style={dynamicStyles(isDarkMode).notLoggedInText}>Please log in to track your nutrition.</Text>
                <TouchableOpacity
                    style={dynamicStyles(isDarkMode).goToLoginButton}
                    onPress={() => router.replace('/login')}
                >
                    <Text style={dynamicStyles(isDarkMode).goToLoginButtonText}>Go to Login</Text>
                </TouchableOpacity>
                <NavigationBar />
            </View>
        );
    }

    return (
        <View style={dynamicStyles(isDarkMode).mainContainer}>
            <ScrollView
                contentContainerStyle={dynamicStyles(isDarkMode).container}
                showsVerticalScrollIndicator={false}
                bounces={true}
            >
                <View style={dynamicStyles(isDarkMode).headerContainer}>
                    <View style={dynamicStyles(isDarkMode).headerGradient}>
                        <View style={dynamicStyles(isDarkMode).header}>
                            <View style={dynamicStyles(isDarkMode).headerContent}>
                                <Text style={dynamicStyles(isDarkMode).greeting}>Welcome back, {profile?.fullName || 'User'}!</Text>
                                <Text style={dynamicStyles(isDarkMode).date}>Today, {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</Text>
                            </View>
                            <TouchableOpacity style={dynamicStyles(isDarkMode).notificationIcon} onPress={handleNotificationPress}>
                                <View style={dynamicStyles(isDarkMode).notificationBadge}>
                                    <Ionicons name="notifications" size={24} color="#fff" />
                                    <View style={dynamicStyles(isDarkMode).notificationDot} />
                                </View>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                <View style={dynamicStyles(isDarkMode).circularProgressCard}>
                    <View style={dynamicStyles(isDarkMode).progressHeader}>
                        <Text style={dynamicStyles(isDarkMode).progressTitle}>Daily Calorie Goal</Text>
                        <View style={dynamicStyles(isDarkMode).progressStats}>
                            <View style={dynamicStyles(isDarkMode).statItem}>
                                <Text style={dynamicStyles(isDarkMode).statValue}>{Math.round(progressPercent)}%</Text>
                                <Text style={dynamicStyles(isDarkMode).statLabel}>Complete</Text>
                            </View>
                        </View>
                    </View>

                    <View style={dynamicStyles(isDarkMode).progressWrapper}>
                        <AnimatedCircularProgress
                            size={200}
                            width={12}
                            fill={progressPercent}
                            tintColor={progressPercent >= 100 ? "#10b981" : dynamicStyles(isDarkMode).statValue.color}
                            backgroundColor={isDarkMode ? '#4a5568' : '#e5e7eb'}
                            lineCap="round"
                            rotation={0}
                            backgroundWidth={8}
                        >
                            {
                                (fill: number) => (
                                    <View style={dynamicStyles(isDarkMode).progressTextContainer}>
                                        <Text style={dynamicStyles(isDarkMode).progressConsumedText}>
                                            <Text style={dynamicStyles(isDarkMode).progressConsumedValue}>{Math.round(caloriesConsumed)}</Text>
                                            <Text style={dynamicStyles(isDarkMode).progressTotalText}> / {calorieGoal}</Text>
                                        </Text>
                                        <Text style={dynamicStyles(isDarkMode).progressUnit}>kcal</Text>
                                        <Text style={dynamicStyles(isDarkMode).progressRemainingText}>
                                            {Math.round(Math.max(0, calorieGoal - caloriesConsumed))} remaining</Text>
                                    </View>
                                )
                            }
                        </AnimatedCircularProgress>
                    </View>

                    {calorieGoal > 0 && caloriesConsumed >= calorieGoal && (
                        <View style={dynamicStyles(isDarkMode).statusBadge}>
                            <Ionicons name="checkmark-circle" size={20} color={dynamicStyles(isDarkMode).goalStatusText.color} />
                            <Text style={dynamicStyles(isDarkMode).goalStatusText}>Goal Achieved! 🎉</Text>
                        </View>
                    )}
                    {calorieGoal > 0 && caloriesConsumed > calorieGoal * 1.1 && (
                        <View style={[dynamicStyles(isDarkMode).statusBadge, dynamicStyles(isDarkMode).warningBadge]}>
                            <Ionicons name="warning" size={20} color={dynamicStyles(isDarkMode).overGoalWarning.color} />
                            <Text style={dynamicStyles(isDarkMode).overGoalWarning}>Over daily goal</Text>
                        </View>
                    )}
                    {calorieGoal > 0 && caloriesConsumed < calorieGoal * 0.5 && (
                        <View style={[dynamicStyles(isDarkMode).statusBadge, dynamicStyles(isDarkMode).infoBadge]}>
                            <Ionicons name="information-circle" size={20} color={dynamicStyles(isDarkMode).underGoalTip.color} />
                            <Text style={dynamicStyles(isDarkMode).underGoalTip}>Keep it up!</Text>
                        </View>
                    )}
                </View>

                {profile && (
                    <View style={dynamicStyles(isDarkMode).mealSection}>
                        <View style={dynamicStyles(isDarkMode).sectionHeader}>
                            <Ionicons name="fast-food" size={24} color={isDarkMode ? '#e2e8f0' : '#333'} />
                            <Text style={dynamicStyles(isDarkMode).sectionTitle}>Today's Meals</Text>
                        </View>
                        {['Breakfast', 'Lunch', 'Dinner', 'Snacks'].map(mealType => {
                            const meals = getFilteredMeals(mealType as MealEntry['type']);
                            return (
                                <View key={mealType} style={dynamicStyles(isDarkMode).mealCategory}>
                                    <View style={dynamicStyles(isDarkMode).mealCategoryHeader}>
                                        <View style={dynamicStyles(isDarkMode).mealCategoryTitleContainer}>
                                            <View style={dynamicStyles(isDarkMode).mealTypeIcon}>
                                                <Ionicons name={mealType === 'Breakfast' ? 'sunny' : mealType === 'Lunch' ? 'restaurant' : mealType === 'Dinner' ? 'moon' : 'nutrition'} size={18} color={isDarkMode ? '#fff' : '#4338ca'} />
                                            </View>
                                            <Text style={dynamicStyles(isDarkMode).mealCategoryTitle}>{mealType}</Text>
                                        </View>
                                        <Text style={dynamicStyles(isDarkMode).mealCategoryCount}>{Math.round(meals.reduce((sum, entry) => sum + entry.calories, 0))} kcal</Text>
                                    </View>
                                    <View style={dynamicStyles(isDarkMode).mealItemsContainer}>
                                        {meals.length > 0 ? (
                                            meals.map(item => (
                                                <View key={item.id} style={dynamicStyles(isDarkMode).mealItem}>
                                                    <View style={dynamicStyles(isDarkMode).mealItemContent}>
                                                        <View style={dynamicStyles(isDarkMode).mealItemDetails}>
                                                            <Text style={dynamicStyles(isDarkMode).mealItemName}>{item.name}</Text>
                                                            <View style={dynamicStyles(isDarkMode).mealItemCalorieContainer}>
                                                                <Ionicons name="flame" size={14} color={dynamicStyles(isDarkMode).mealItemCalories.color} />
                                                                <Text style={dynamicStyles(isDarkMode).mealItemCalories}>{Math.round(item.calories)} kcal</Text>
                                                            </View>
                                                        </View>
                                                    </View>
                                                    <TouchableOpacity
                                                        style={dynamicStyles(isDarkMode).removeButton}
                                                        onPress={() => removeMealEntry(item.id, item.calories)}
                                                    >
                                                        <Ionicons name="trash" size={18} color={dynamicStyles(isDarkMode).removeButtonIconColor.color} />
                                                    </TouchableOpacity>
                                                </View>
                                            ))
                                        ) : (
                                            <View style={dynamicStyles(isDarkMode).emptyMealContainer}>
                                                <Ionicons name="add-circle-outline" size={30} color={isDarkMode ? '#6b7280' : '#d1d5db'} />
                                                <Text style={dynamicStyles(isDarkMode).emptyMealText}>No {mealType.toLowerCase()} entries yet</Text>
                                            </View>
                                        )}
                                    </View>
                                </View>
                            );
                        })}
                    </View>
                )}
            </ScrollView>
            <NavigationBar />
        </View>
    );
};

export default HomeScreen;
