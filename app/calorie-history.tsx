import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    RefreshControl,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { useAuth } from '../Auth/authcontext';
import { useTheme } from '../Auth/ThemeContext';
import { chartConfig, styles } from './styles/caloriehistory';

const screenWidth = Dimensions.get('window').width;

interface MealEntry {
    id: string;
    name: string;
    calories: number;
    type: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';
    timestamp: string;
    quantity: number;
    totalCalories: number;
}

interface WeightEntry {
    date: string;
    weight: number;
}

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

const activityMultipliers: { [key: string]: number } = {
    'sedentary': 1.2,
    'lightly active': 1.375,
    'moderately active': 1.55,
    'very active': 1.725,
    'super active': 1.9,
};

const getMealIcon = (type: string) => {
    switch (type) {
        case 'Breakfast': return 'sunny-outline';
        case 'Lunch': return 'partly-sunny-outline';
        case 'Dinner': return 'moon-outline';
        case 'Snacks': return 'fast-food-outline';
        default: return 'nutrition-outline';
    }
};

const getMealIconColor = (type: string, isDarkMode: boolean) => {
    const lightColors = {
        'Breakfast': '#f59e0b',
        'Lunch': '#10b981',
        'Dinner': '#8b5cf6',
        'Snacks': '#ef4444',
    };
    const darkColors = {
        'Breakfast': '#fbbf24',
        'Lunch': '#34d399',
        'Dinner': '#a78bfa',
        'Snacks': '#f87171',
    };
    return isDarkMode ? darkColors[type as keyof typeof darkColors] : lightColors[type as keyof typeof lightColors];
};

const CalorieHistoryScreen = () => {
    const { isDarkMode } = useTheme();
    const { userId } = useAuth();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [historyData, setHistoryData] = useState({
        dailyCalories: {} as Record<string, number>,
        mealEntriesByDate: {} as Record<string, MealEntry[]>,
        profile: null as UserProfile | null,
        weightHistory: [] as WeightEntry[],
    });
    const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month'>('week');

    const calculateCalorieGoal = useCallback((user: UserProfile) => {
        const { weight, height, age, gender, goalWeight, bmrFormula, bodyFatPercentage, activityLevel } = user;
        const parsedWeight = parseFloat(weight);
        const parsedHeight = parseFloat(height);
        const parsedAge = parseInt(age, 10);
        const parsedGoalWeight = parseFloat(goalWeight);

        if (isNaN(parsedWeight) || isNaN(parsedHeight) || isNaN(parsedAge) || !gender) return 0;

        let bmr = 0;
        const multiplier = activityMultipliers[activityLevel || 'sedentary'] || 1.2;

        switch (bmrFormula) {
            case 'Mifflin-St Jeor':
                bmr = (gender === 'Male') ? (10 * parsedWeight + 6.25 * parsedHeight - 5 * parsedAge + 5) : (10 * parsedWeight + 6.25 * parsedHeight - 5 * parsedAge - 161);
                break;
            case 'Revised Harris-Benedict':
                bmr = (gender === 'Male') ? (13.397 * parsedWeight + 4.799 * parsedHeight - 5.677 * parsedAge + 88.362) : (9.247 * parsedWeight + 3.098 * parsedHeight - 4.330 * parsedAge + 447.593);
                break;
            case 'Katch-McArdle':
                const lbm = parsedWeight * (1 - (parseFloat(bodyFatPercentage || '0') / 100));
                bmr = 370 + 21.6 * lbm;
                break;
            default:
                bmr = (gender === 'Male') ? (10 * parsedWeight + 6.25 * parsedHeight - 5 * parsedAge + 5) : (10 * parsedWeight + 6.25 * parsedHeight - 5 * parsedAge - 161);
                break;
        }

        const tdee = bmr * multiplier;

        if (parsedGoalWeight > parsedWeight) return Math.round(tdee + 300);
        if (parsedGoalWeight < parsedWeight) return Math.round(tdee - 500);
        return Math.round(tdee);
    }, []);

    const loadData = useCallback(async () => {
        if (!userId) {
            console.log('No userId available. Cannot load data.');
            setIsLoading(false);
            return;
        }

        try {
            const today = new Date().toISOString().split('T')[0];
            const storedProfile = await AsyncStorage.getItem(`profileData_${userId}`);
            const profile = storedProfile ? JSON.parse(storedProfile) : null;
            if (!profile) {
                Alert.alert('Profile Missing', 'Please complete your registration or update your profile in the profile screen.');
                setHistoryData(prev => ({ ...prev, profile: null }));
                return;
            }

            const storedMealEntries = await AsyncStorage.getItem(`mealEntries_${userId}`);
            let allEntries: MealEntry[] = storedMealEntries ? JSON.parse(storedMealEntries) : [];

            allEntries.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

            const dateRange: string[] = [];
            const dailyCaloriesData: Record<string, number> = {};
            const mealEntriesByDate: Record<string, MealEntry[]> = {};
            
            const daysToShow = selectedPeriod === 'week' ? 7 : 30;

            for (let i = daysToShow - 1; i >= 0; i--) {
                const d = new Date();
                d.setDate(new Date().getDate() - i);
                const dateString = d.toISOString().split('T')[0];
                dateRange.push(dateString);
                dailyCaloriesData[dateString] = 0;
            }

            const combinedEntries: Record<string, { [key: string]: MealEntry & { quantity: number; totalCalories: number } }> = {};
            
            allEntries.forEach(entry => {
                const date = entry.timestamp.split('T')[0];
                if (dateRange.includes(date)) {
                    if (!dailyCaloriesData[date]) {
                        dailyCaloriesData[date] = 0;
                    }
                    // Round the calorie input
                    dailyCaloriesData[date] += Math.round(entry.calories);

                    if (!combinedEntries[date]) {
                        combinedEntries[date] = {};
                    }
                    const key = `${entry.type}-${entry.name}`;
                    if (combinedEntries[date][key]) {
                        combinedEntries[date][key].quantity += 1;
                        // Round the calorie input before adding to total
                        combinedEntries[date][key].totalCalories += Math.round(entry.calories);
                    } else {
                        combinedEntries[date][key] = {
                            ...entry,
                            quantity: 1,
                            totalCalories: Math.round(entry.calories),
                        };
                    }
                }
            });

            // Ensure the current day's progress is accurate
            const todayData = allEntries.filter(entry => entry.timestamp.startsWith(today));
            dailyCaloriesData[today] = todayData.reduce((sum, entry) => sum + Math.round(entry.calories), 0);

            Object.keys(combinedEntries).forEach(date => {
                mealEntriesByDate[date] = Object.values(combinedEntries[date]);
            });

            const storedWeightHistory = await AsyncStorage.getItem(`weightHistory_${userId}`);
            const weightHistory: WeightEntry[] = storedWeightHistory ? JSON.parse(storedWeightHistory) : [];

            setHistoryData({
                dailyCalories: dailyCaloriesData,
                mealEntriesByDate: mealEntriesByDate,
                profile: profile,
                weightHistory: weightHistory,
            });

        } catch (error) {
            console.error('Failed to load calorie history data:', error);
            Alert.alert('Error', 'Failed to load your calorie history. Please try again.');
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    }, [userId, selectedPeriod]);

    useEffect(() => {
        setIsLoading(true);
        loadData();
    }, [loadData]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        loadData();
    }, [loadData]);

    const { dailyCalories, mealEntriesByDate, profile, weightHistory } = historyData;

    const getProgressChartData = () => {
        if (!profile) {
            return {
                labels: [''],
                datasets: [{ data: [0] }]
            };
        }

        const goal = calculateCalorieGoal(profile);
        const goalData: number[] = [];
        let labels: string[] = [];
        let data: number[] = [];
        
        const sortedDates = Object.keys(dailyCalories).sort();
        const dailyData = sortedDates.map(date => dailyCalories[date]);

        if (selectedPeriod === 'week') {
            labels = sortedDates.map(date => new Date(date).toLocaleDateString('en-US', { weekday: 'short' }));
            data = dailyData;
            goalData.push(...data.map(() => goal));
        } else if (selectedPeriod === 'month') {
            const weeklyData: number[] = [];
            const weeklyLabels: string[] = [];
            
            for (let i = 0; i < dailyData.length; i += 7) {
                const weekTotal = dailyData.slice(i, i + 7).reduce((sum, val) => sum + val, 0);
                weeklyData.push(weekTotal);
                weeklyLabels.push(`Week ${Math.floor(i / 7) + 1}`);
            }

            labels = weeklyLabels;
            data = weeklyData;
            goalData.push(...labels.map(() => goal * 7));
        }

        return {
            labels: labels,
            datasets: [
                {
                    data: data,
                    color: (opacity = 1) => `rgba(0, 102, 255, ${opacity})`,
                    strokeWidth: 3,
                    label: 'Consumed',
                },
                {
                    data: goalData,
                    color: (opacity = 1) => `rgba(239, 68, 68, ${opacity})`,
                    strokeWidth: 2,
                    strokeDashArray: [5, 5],
                    label: 'Goal',
                },
            ],
        };
    };

    const progressChartConfig = {
        ...chartConfig(isDarkMode),
        propsForBackgroundLines: {
            strokeDasharray: '',
        },
        propsForDots: {
            r: '4',
        },
    };

    // Calculate daily goal achievement for today
    const today = new Date().toISOString().split('T')[0];
    const todayCalories = dailyCalories[today] || 0;
    const goal = profile ? calculateCalorieGoal(profile) : 0;
    const goalAchievementProgress = goal > 0 ? Math.min(100, (todayCalories / goal) * 100) : 0;
    const goalAchievementText = goal > 0 ? `${todayCalories} / ${goal} kcal` : 'Goal not set';

    const totalCalories = Object.values(dailyCalories).reduce((sum, val) => sum + val, 0);
    const validDays = Object.values(dailyCalories).filter(val => val > 0).length;
    const averageDailyCalories = validDays > 0 ? totalCalories / validDays : 0;
    const totalMealEntries = Object.values(mealEntriesByDate).flat().reduce((sum, entry) => sum + entry.quantity, 0);
    const averageCaloriesPerMeal = totalMealEntries > 0 ? totalCalories / totalMealEntries : 0;
    const hasData = totalMealEntries > 0;

    const getWeightProgressData = () => {
        if (!profile || weightHistory.length < 2) {
            return {
                labels: [''],
                datasets: [{ data: [0], color: () => `rgba(0,0,0,0)` }],
            };
        }

        const labels = weightHistory.map(entry => {
            const date = new Date(entry.date);
            return `${date.getMonth() + 1}/${date.getDate()}`;
        });
        const weightData = weightHistory.map(entry => entry.weight);
        const goalData = weightHistory.map(() => parseFloat(profile.goalWeight));

        return {
            labels,
            datasets: [
                {
                    data: weightData,
                    color: (opacity = 1) => `rgba(102, 126, 234, ${opacity})`,
                },
                {
                    data: goalData,
                    color: (opacity = 1) => `rgba(239, 68, 68, ${opacity})`,
                    strokeDashArray: [5, 5],
                },
            ],
        };
    };

    if (isLoading) {
        return (
            <View style={[styles.mainContainer, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color={isDarkMode ? '#60a5fa' : '#3b82f6'} />
                <Text style={[styles.summaryLabel, { marginTop: 12, fontSize: 14 }]}>
                    Loading your calorie history...
                </Text>
            </View>
        );
    }

    return (
        <View style={[styles.mainContainer, isDarkMode && { backgroundColor: '#0f172a' }]}>
            <ScrollView
                contentContainerStyle={styles.container}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={isDarkMode ? '#60a5fa' : '#3b82f6'}
                        colors={[isDarkMode ? '#60a5fa' : '#3b82f6']}
                    />
                }
            >
                <View style={styles.headerContainer}>
                    <TouchableOpacity onPress={() => router.push('/settings')} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={isDarkMode ? '#e2e8f0' : '#1e293b'} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, isDarkMode && { color: '#e2e8f0' }]}>Calorie History</Text>
                </View>

                <View style={[styles.periodSelector, isDarkMode && { backgroundColor: '#334155' }]}>
                    <TouchableOpacity
                        style={[styles.periodButton, selectedPeriod === 'week' && [styles.periodButtonActive, isDarkMode && styles.periodButtonActiveDark]]}
                        onPress={() => setSelectedPeriod('week')}
                    >
                        <Text style={[styles.periodButtonText, selectedPeriod === 'week' && [styles.periodButtonTextActive, isDarkMode && styles.periodButtonTextActiveDark]]}>
                            Week
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.periodButton, selectedPeriod === 'month' && [styles.periodButtonActive, isDarkMode && styles.periodButtonActiveDark]]}
                        onPress={() => setSelectedPeriod('month')}
                    >
                        <Text style={[styles.periodButtonText, selectedPeriod === 'month' && [styles.periodButtonTextActive, isDarkMode && styles.periodButtonTextActiveDark]]}>
                            Month
                        </Text>
                    </TouchableOpacity>
                </View>

                {profile && (
                    <View style={[styles.sectionCard, isDarkMode && { backgroundColor: '#1e293b' }]}>
                        <Text style={[styles.sectionTitle, isDarkMode && { color: '#e2e8f0' }]}>Weight Progress</Text>
                        <View style={styles.summaryGrid}>
                            <View style={styles.summaryItem}>
                                <Text style={[styles.summaryValue, isDarkMode && { color: '#93c5fd' }]}>{profile.weight} kg</Text>
                                <Text style={[styles.summaryLabel, isDarkMode && { color: '#94a3b8' }]}>Current Weight</Text>
                            </View>
                            <View style={styles.summaryItem}>
                                <Text style={[styles.summaryValue, isDarkMode && { color: '#93c5fd' }]}>{profile.goalWeight} kg</Text>
                                <Text style={[styles.summaryLabel, isDarkMode && { color: '#94a3b8' }]}>Goal Weight</Text>
                            </View>
                        </View>
                        {weightHistory.length > 1 && (
                            <View style={{ marginTop: 16 }}>
                                <LineChart
                                    data={getWeightProgressData()}
                                    width={screenWidth - 64}
                                    height={200}
                                    chartConfig={chartConfig(isDarkMode)}
                                    bezier
                                    style={{ borderRadius: 12 }}
                                />
                            </View>
                        )}
                    </View>
                )}

                {hasData ? (
                    <>
                        <View style={[styles.sectionCard, isDarkMode && { backgroundColor: '#1e293b' }]}>
                            <Text style={[styles.sectionTitle, isDarkMode && { color: '#e2e8f0' }]}>Overview</Text>
                            <View style={styles.summaryGrid}>
                                <View style={styles.summaryItem}>
                                    <Text style={[styles.summaryValue, isDarkMode && { color: '#93c5fd' }]}>{Math.round(averageDailyCalories)}</Text>
                                    <Text style={[styles.summaryLabel, isDarkMode && { color: '#94a3b8' }]}>Daily Average</Text>
                                </View>
                                <View style={styles.summaryItem}>
                                    <Text style={[styles.summaryValue, isDarkMode && { color: '#93c5fd' }]}>{Math.round(averageCaloriesPerMeal)}</Text>
                                    <Text style={[styles.summaryLabel, isDarkMode && { color: '#94a3b8' }]}>Per Meal Average</Text>
                                </View>
                                <View style={styles.summaryItem}>
                                    <Text style={[styles.summaryValue, isDarkMode && { color: '#93c5fd' }]}>{totalMealEntries}</Text>
                                    <Text style={[styles.summaryLabel, isDarkMode && { color: '#94a3b8' }]}>Total Meals</Text>
                                </View>
                                <View style={styles.summaryItem}>
                                    <Text style={[styles.summaryValue, isDarkMode && { color: '#93c5fd' }]}>{Math.round(goalAchievementProgress)}%</Text>
                                    <Text style={[styles.summaryLabel, isDarkMode && { color: '#94a3b8' }]}>Goal Achievement</Text>
                                </View>
                            </View>

                            {profile && (
                                <View style={styles.goalProgress}>
                                    <Text style={[styles.goalProgressText, isDarkMode && { color: '#94a3b8' }]}>
                                        Daily Goal: {goalAchievementText}
                                    </Text>
                                    <View style={[styles.progressBar, isDarkMode && { backgroundColor: '#475569' }]}>
                                        <View
                                            style={[
                                                styles.progressFill,
                                                {
                                                    width: `${Math.min(100, goalAchievementProgress)}%`,
                                                    backgroundColor: todayCalories >= goal
                                                        ? (isDarkMode ? '#22c55e' : '#16a34a')
                                                        : todayCalories >= goal * 0.7
                                                            ? (isDarkMode ? '#fbbf24' : '#f59e0b')
                                                            : (isDarkMode ? '#ef4444' : '#dc2626'),
                                                },
                                            ]}
                                        />
                                    </View>
                                </View>
                            )}
                        </View>

                        {profile && (
                            <View style={[styles.sectionCard, isDarkMode && { backgroundColor: '#1e293b' }]}>
                                <Text style={[styles.sectionTitle, isDarkMode && { color: '#e2e8f0' }]}>Calorie Progress</Text>
                                <LineChart
                                    data={getProgressChartData()}
                                    width={screenWidth - 64}
                                    height={180}
                                    yAxisLabel=""
                                    yAxisSuffix=" kcal"
                                    chartConfig={progressChartConfig}
                                    bezier
                                    style={{ borderRadius: 12 }}
                                />
                            </View>
                        )}

                        <View style={[styles.sectionCard, isDarkMode && { backgroundColor: '#1e293b' }]}>
                            <Text style={[styles.sectionTitle, isDarkMode && { color: '#e2e8f0' }]}>Recent Meals</Text>
                            {Object.keys(mealEntriesByDate)
                                .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
                                .filter(date => mealEntriesByDate[date].length > 0)
                                .map(date => (
                                    <View key={date}>
                                        <Text style={[styles.dateHeader, isDarkMode && { color: '#e2e8f0' }]}>
                                            {new Date(date).toLocaleDateString('en-US', {
                                                weekday: 'short',
                                                month: 'short',
                                                day: 'numeric',
                                            })}
                                        </Text>
                                        {mealEntriesByDate[date].map((entry, index) => (
                                            <View key={`${entry.id}-${index}`} style={[styles.mealItemContainer, isDarkMode && { borderBottomColor: '#334155' }]}>
                                                <View style={styles.mealItemDetails}>
                                                    <View style={[styles.mealItemIcon, isDarkMode && { backgroundColor: '#334155' }]}>
                                                        <Ionicons
                                                            name={getMealIcon(entry.type)}
                                                            size={20}
                                                            color={getMealIconColor(entry.type, isDarkMode)}
                                                        />
                                                    </View>
                                                    <View style={styles.mealItemInfo}>
                                                        <Text style={[styles.mealItemName, isDarkMode && { color: '#e2e8f0' }]} numberOfLines={1}>
                                                            {entry.name}
                                                        </Text>
                                                        <Text style={[styles.mealItemMeta, isDarkMode && { color: '#94a3b8' }]}>
                                                            {entry.type} • {entry.quantity}x
                                                        </Text>
                                                    </View>
                                                </View>
                                                <Text style={[styles.mealItemCalories, isDarkMode && { color: '#93c5fd' }]}>
                                                    {Math.round(entry.totalCalories)} kcal
                                                </Text>
                                            </View>
                                        ))}
                                    </View>
                                ))}
                        </View>
                    </>
                ) : (
                    <View style={[styles.sectionCard, isDarkMode && { backgroundColor: '#1e293b' }]}>
                        <View style={styles.noDataContainer}>
                            <Ionicons name="restaurant-outline" size={48} color={isDarkMode ? '#64748b' : '#94a3b8'} />
                            <Text style={[styles.noDataText, isDarkMode && { color: '#94a3b8' }]}>
                                No meal data found yet. Start logging your meals to see your history!
                            </Text>
                        </View>
                    </View>
                )}
            </ScrollView>
        </View>
    );
};

export default CalorieHistoryScreen;
