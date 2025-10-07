import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Modal,
    SafeAreaView,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { useAuth } from '../Auth/authcontext';
import { useTheme } from '../Auth/ThemeContext';
import NavigationBar from '../navbar/NavigationBar';
import { updateProfile } from '../src/api'; // Import your updateProfile function
import createProfileStyles from './styles/profile';

interface UserProfile {
    fullName: string;
    weight: string; // in kg
    height: string; // in cm
    age: string;
    gender: 'Male' | 'Female';
    goalWeight: string; // in kg
    bmrFormula: 'Mifflin-St Jeor';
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

const activityLevelOptions = [
    { label: 'Sedentary (little or no exercise)', value: 'sedentary' },
    { label: 'Lightly Active (light exercise/sports 1-3 days/week)', value: 'lightly active' },
    { label: 'Moderately Active (moderate exercise/sports 3-5 days/week)', value: 'moderately active' },
    { label: 'Very Active (hard exercise/sports 6-7 days/week)', value: 'very active' },
    { label: 'Super Active (very hard exercise/sports & physical job or 2x training)', value: 'super active' },
];

const GENDER_MALE_LABEL = 'Male';
const GENDER_FEMALE_LABEL = 'Female';

const genderOptions = [
    { label: GENDER_MALE_LABEL, value: 'Male' },
    { label: GENDER_FEMALE_LABEL, value: 'Female' },
];

const yearLevelOptions = [
    { label: '1st Year', value: '1st Year' },
    { label: '2nd Year', value: '2nd Year' },
    { label: '3rd Year', 'value': '3rd Year' },
    { label: '4th Year', value: '4th Year' },
];

const activityMultipliers: { [key: string]: number } = {
    'sedentary': 1.2,
    'lightly active': 1.375,
    'moderately active': 1.55,
    'very active': 1.725,
    'super active': 1.9,
};

const ProfileScreen = () => {
    const router = useRouter();
    const { userId, isLoggedIn, isLoadingAuth, userEmail, userName, userStudentNo, userToken } = useAuth();
    const { isDarkMode } = useTheme();

    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [imageUri, setImageUri] = useState<string | null>(null);
    const [calorieGoal, setCalorieGoal] = useState<number>(0);
    const [caloriesConsumed, setCaloriesConsumed] = useState<number>(0);
    const [isLoading, setIsLoading] = useState(true);
    const [isEditingBasicInfo, setIsEditingBasicInfo] = useState(false);
    const [isEditingBodyMetrics, setIsEditingBodyMetrics] = useState(false);
    const [isEditingDietActivity, setIsEditingDietActivity] = useState(false);

    const [isActivityLevelModalVisible, setIsActivityLevelModalVisible] = useState(false);
    const [isGenderModalVisible, setIsGenderModalVisible] = useState(false);
    const [isYearLevelModalVisible, setIsYearLevelModalVisible] = useState(false);

    const getUserProfileKey = useCallback((id: string) => `profileData_${id}`, []);
    const getUserImageKey = useCallback((id: string) => `profileImage_${id}`, []);
    const getUserMealEntriesKey = useCallback((id: string) => `mealEntries_${id}`, []);

    const calculateCalorieGoal = useCallback((user: UserProfile) => {
        const weight = parseFloat(user.weight);
        const height = parseFloat(user.height);
        const age = parseInt(user.age, 10);
        const gender = user.gender;
        const goalWeight = parseFloat(user.goalWeight);

        const activityLevel = user.activityLevel || 'sedentary';

        if (isNaN(weight) || isNaN(height) || isNaN(age) || !gender || isNaN(goalWeight)) return 0;

        let bmr = 0;
        bmr = (gender === 'Male') ?
            (10 * weight + 6.25 * height - 5 * age + 5) :
            (10 * weight + 6.25 * height - 5 * age - 161);

        const multiplier = activityMultipliers[activityLevel] || 1.2;
        const tdee = bmr * multiplier;

        if (goalWeight > weight) return Math.round(tdee + 300);
        if (goalWeight < weight) return Math.round(tdee - 500);
        return Math.round(tdee);
    }, []);

    useFocusEffect(
        useCallback(() => {
            const loadProfileAndCalorieData = async () => {
                setIsLoading(true);

                if (isLoadingAuth) {
                    return;
                }

                if (!isLoggedIn || !userId) {
                    Alert.alert('Authentication Required', 'Please log in to view your profile.', [
                        { text: 'OK', onPress: () => router.replace('/login') }
                    ]);
                    setProfile(null);
                    setImageUri(null);
                    setCalorieGoal(0);
                    setCaloriesConsumed(0);
                    setIsLoading(false);
                    return;
                }

                try {
                    const storedProfile = await AsyncStorage.getItem(getUserProfileKey(userId));
                    const storedImage = await AsyncStorage.getItem(getUserImageKey(userId));
                    const storedMealEntries = await AsyncStorage.getItem(getUserMealEntriesKey(userId));

                    if (storedProfile) {
                        const parsedProfile = JSON.parse(storedProfile);
                        setProfile({
                            ...parsedProfile,
                            weight: parsedProfile.weight ? String(parsedProfile.weight) : '',
                            height: parsedProfile.height ? String(parsedProfile.height) : '',
                            age: parsedProfile.age ? String(parsedProfile.age) : '',
                            goalWeight: parsedProfile.goalWeight ? String(parsedProfile.goalWeight) : '',
                            gender: parsedProfile.gender || 'Male',
                            yearLevel: parsedProfile.yearLevel || '',
                            contactNumber: parsedProfile.contactNumber || '',
                            bmrFormula: 'Mifflin-St Jeor',
                            activityLevel: parsedProfile.activityLevel || 'sedentary',
                        });

                        if (storedImage) setImageUri(storedImage);

                        const today = new Date().toISOString().split('T')[0];
                        let currentDailyCalories = 0;
                        if (storedMealEntries) {
                            const allEntries: MealEntry[] = JSON.parse(storedMealEntries);
                            const dailyEntries = allEntries.filter(entry =>
                                entry.timestamp.startsWith(today)
                            );
                            currentDailyCalories = dailyEntries.reduce((sum, entry) => sum + entry.calories, 0);
                        }
                        setCaloriesConsumed(currentDailyCalories);

                        const initialCalorieGoal = calculateCalorieGoal({
                            ...parsedProfile,
                            weight: String(parsedProfile.weight),
                            height: String(parsedProfile.height),
                            age: String(parsedProfile.age),
                            goalWeight: String(parsedProfile.goalWeight),
                            bmrFormula: 'Mifflin-St Jeor',
                            activityLevel: parsedProfile.activityLevel || 'sedentary',
                        });
                        setCalorieGoal(initialCalorieGoal);

                    } else {
                        Alert.alert(
                            'Profile Incomplete',
                            'Your full profile data is missing. Please ensure all details were entered during registration.',
                            [{ text: 'OK' }]
                        );
                        setProfile({
                            fullName: '',
                            weight: '',
                            height: '',
                            age: '',
                            gender: 'Male',
                            goalWeight: '',
                            username: userName || '',
                            email: userEmail || '',
                            studentNo: userStudentNo || '',
                            yearLevel: '',
                            contactNumber: '',
                            bmrFormula: 'Mifflin-St Jeor',
                            activityLevel: 'sedentary',
                        });
                        setImageUri(null);
                        setCalorieGoal(0);
                        setCaloriesConsumed(0);
                    }
                } catch (error) {
                    console.error('Error loading profile data:', error);
                    Alert.alert('Error', 'Failed to load profile. Please try again.');
                    setProfile(null);
                    setImageUri(null);
                    setCalorieGoal(0);
                    setCaloriesConsumed(0);
                } finally {
                    setIsLoading(false);
                }
            };
            loadProfileAndCalorieData();
            return () => {
                // Any cleanup here if needed
            };
        }, [calculateCalorieGoal, userId, isLoggedIn, isLoadingAuth, router, getUserProfileKey, getUserImageKey, getUserMealEntriesKey, userEmail, userName, userStudentNo])
    );

    const pickImage = async () => {
        if (!userId) {
            Alert.alert('Error', 'User not identified. Cannot set profile image.');
            return;
        }

        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission required', 'Please grant media library permissions to change your profile picture.');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });

        if (!result.canceled) {
            const uri = result.assets[0].uri;
            setImageUri(uri);
            await AsyncStorage.setItem(getUserImageKey(userId), uri);
            Alert.alert('Success', 'Profile picture updated successfully!');
        }
    };

    const handleSaveBasicInfo = async () => {
        if (!userId || !userToken || !profile) {
            Alert.alert('Error', 'User not identified or profile data missing. Cannot save profile.');
            return;
        }

        if (
            !profile.fullName ||
            !profile.contactNumber ||
            !profile.gender ||
            !profile.age ||
            !profile.yearLevel
        ) {
            Alert.alert('Missing Information', 'Please fill in all required basic information fields.');
            return;
        }

        if (isNaN(parseInt(profile.age)) || parseInt(profile.age) <= 0) {
            Alert.alert('Invalid Input', 'Age must be a valid positive number.');
            return;
        }

        try {
            await updateProfile(
                {
                    fullName: profile.fullName,
                    contactNumber: profile.contactNumber,
                    gender: profile.gender,
                    age: parseInt(profile.age),
                    yearLevel: profile.yearLevel,
                },
                userToken,
                userId
            );

            await AsyncStorage.setItem(getUserProfileKey(userId), JSON.stringify(profile));
            Alert.alert('Success', 'Basic information updated successfully!');
            setIsEditingBasicInfo(false);
        } catch (error: unknown) {
            console.error('Error saving basic info:', error);
            if (error instanceof Error) {
                Alert.alert('Error', `Failed to save basic information: ${error.message}.`);
            } else {
                Alert.alert('Error', 'Failed to save basic information due to an unknown error.');
            }
        }
    };

    const handleSaveBodyMetrics = async () => {
        if (!userId || !userToken || !profile) {
            Alert.alert('Error', 'User not identified or profile data missing. Cannot save body metrics.');
            return;
        }

        if (
            !profile.weight ||
            !profile.height ||
            !profile.goalWeight
        ) {
            Alert.alert('Missing Information', 'Please fill in all required body metrics fields.');
            return;
        }

        if (isNaN(parseFloat(profile.weight)) || parseFloat(profile.weight) <= 0 ||
            isNaN(parseFloat(profile.height)) || parseFloat(profile.height) <= 0 ||
            isNaN(parseFloat(profile.goalWeight)) || parseFloat(profile.goalWeight) <= 0
        ) {
            Alert.alert('Invalid Input', 'Weight, Height, and Goal Weight must be valid positive numbers.');
            return;
        }

        try {
            await updateProfile(
                {
                    weight: parseFloat(profile.weight),
                    height: parseFloat(profile.height),
                    goalWeight: parseFloat(profile.goalWeight),
                },
                userToken,
                userId
            );

            await AsyncStorage.setItem(getUserProfileKey(userId), JSON.stringify(profile));
            Alert.alert('Success', 'Body metrics updated successfully!');
            if (profile) {
                setCalorieGoal(calculateCalorieGoal(profile));
            }
            setIsEditingBodyMetrics(false);
        } catch (error: unknown) {
            console.error('Error saving body metrics:', error);
            if (error instanceof Error) {
                Alert.alert('Error', `Failed to save body metrics: ${error.message}.`);
            } else {
                Alert.alert('Error', 'Failed to save body metrics due to an unknown error.');
            }
        }
    };

    const handleSaveDietActivitySettings = async () => {
        if (!userId || !userToken || !profile) {
            Alert.alert('Error', 'User not identified or profile data missing. Cannot save settings.');
            return;
        }

        if (!profile.activityLevel) {
            Alert.alert('Missing Information', 'Please select an activity level.');
            return;
        }

        try {
            await updateProfile(
                { activityLevel: profile.activityLevel },
                userToken,
                userId
            );

            await AsyncStorage.setItem(getUserProfileKey(userId), JSON.stringify(profile));
            Alert.alert('Success', 'Diet & Activity Settings updated successfully!');
            if (profile) {
                setCalorieGoal(calculateCalorieGoal(profile));
            }
            setIsEditingDietActivity(false);
        } catch (error: unknown) {
            console.error('Error saving diet/activity settings:', error);
            if (error instanceof Error) {
                Alert.alert('Error', `Failed to save diet & activity settings: ${error.message}.`);
            } else {
                Alert.alert('Error', 'Failed to save diet & activity settings due to an unknown error.');
            }
        }
    };

    const styles = createProfileStyles(isDarkMode);

    const renderInput = (label: string, value: string | undefined, onChangeText: (text: string) => void, keyboardType: 'default' | 'numeric' | 'email-address' | 'phone-pad' = 'default', editable: boolean = true) => (
        <View style={styles.inputGroup} accessibilityLabel={`${label} input group`}>
            <Text style={styles.inputLabel}>{label}</Text>
            <TextInput
                style={[styles.textInput, !editable && styles.readOnlyInput]}
                value={value}
                onChangeText={onChangeText}
                keyboardType={keyboardType}
                editable={editable}
                placeholder={`Enter ${label.toLowerCase()}`}
                placeholderTextColor={styles.placeholderText.color}
                accessibilityLabel={`${label} input`}
            />
        </View>
    );

    const renderDropdown = (label: string, value: string | undefined, onPress: () => void, iconName: any, editable: boolean = true) => (
        <View style={styles.inputGroup} accessibilityLabel={`${label} selection`}>
            <Text style={styles.inputLabel}>{label}</Text>
            <TouchableOpacity
                onPress={onPress}
                style={[styles.dropdownContainer, !editable && styles.readOnlyInput]}
                disabled={!editable}
                accessibilityRole="button"
                accessibilityLabel={`Select ${label}: ${value || 'not selected'}`}
            >
                <Ionicons name={iconName} size={20} color={styles.inputIcon.color} style={styles.inputIcon} /><Text style={[styles.dropdownText, !value && styles.placeholderText]}>
                    {value || `Select ${label.toLowerCase()}`}
                </Text>
                {editable && <Ionicons name="chevron-down" size={20} color={styles.inputIcon.color} />}
            </TouchableOpacity>
        </View>
    );

    const renderOptionModal = (
        visible: boolean,
        onClose: () => void,
        options: { label: string; value: string; }[],
        title: string,
        onSelect: (value: string) => void,
        selectedValue: string | undefined
    ) => (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
            accessibilityViewIsModal={true}
        >
            <TouchableOpacity
                style={styles.modalOverlay}
                activeOpacity={1}
                onPressOut={onClose}
                accessibilityLabel="Close modal"
            >
                <View style={styles.modalContainer} onStartShouldSetResponder={() => true}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>{title}</Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton} accessibilityLabel="Close">
                            <Ionicons name="close" size={24} color={styles.inputIcon.color} />
                        </TouchableOpacity>
                    </View>
                    <ScrollView style={styles.modalContent}>
                        {options.map((option) => (
                            <TouchableOpacity
                                key={option.value}
                                style={styles.modalItem}
                                onPress={() => {
                                    onSelect(option.value);
                                    onClose();
                                }}
                                accessibilityRole="menuitem"
                                accessibilityState={{ selected: selectedValue === option.value }}
                                accessibilityLabel={option.label}
                            >
                                <Text style={styles.modalItemText}>{option.label}</Text>{selectedValue === option.value && (
                                    <Ionicons name="checkmark" size={20} color={styles.button.backgroundColor} accessibilityLabel="Selected" />
                                )}
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            </TouchableOpacity>
        </Modal>
    );

    if (isLoading || isLoadingAuth) {
        return (
            <SafeAreaView style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={styles.button.backgroundColor} accessibilityLabel="Loading profile" />
                <Text style={styles.loadingText}>Loading profile...</Text>
            </SafeAreaView>
        );
    }

    if (!profile) {
        return (
            <SafeAreaView style={styles.errorContainer}>
                <Text style={styles.errorText}>Could not load profile data.</Text>
                <TouchableOpacity style={styles.button} onPress={() => router.replace('/login')} accessibilityRole="button" accessibilityLabel="Go to Login screen">
                    <Text style={styles.buttonText}>Go to Login</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    const progressPercentage = calorieGoal > 0 ? (caloriesConsumed / calorieGoal) * 100 : 0;
    const clampedProgress = Math.min(100, Math.max(0, progressPercentage));

    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView contentContainerStyle={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={pickImage} style={styles.profileImageContainer} accessibilityRole="button" accessibilityLabel="Change profile picture">
                        {imageUri ? (
                            <Image source={{ uri: imageUri }} style={styles.profileImage} accessibilityLabel="Profile picture" />
                        ) : (
                            <View style={styles.profileImagePlaceholder}>
                                <Ionicons name="person-circle-outline" size={80} color={styles.addPhotoText.color} />
                                <Text style={styles.addPhotoText}>Add Photo</Text>
                            </View>
                        )}
                        <View style={styles.cameraIconContainer} accessibilityRole="image" accessibilityLabel="Camera icon">
                            <Ionicons name="camera" size={24} color="#fff" />
                        </View>
                    </TouchableOpacity>
                    <Text style={styles.usernameText} accessibilityLabel={`Username: ${profile.username}`}>{profile.username}</Text>
                    <Text style={styles.emailText} accessibilityLabel={`Email: ${profile.email}`}>{profile.email}</Text>
                </View>

                <View style={styles.profileDetails}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Basic Information</Text>
                        <TouchableOpacity
                            onPress={() => isEditingBasicInfo ? handleSaveBasicInfo() : setIsEditingBasicInfo(true)}
                            style={styles.editSaveButton}
                            accessibilityRole="button"
                            accessibilityLabel={isEditingBasicInfo ? "Save Basic Information" : "Edit Basic Information"}
                        >
                            <Ionicons
                                name={isEditingBasicInfo ? 'save-outline' : 'pencil-outline'}
                                size={20}
                                color={styles.editSaveButtonText.color}
                            />
                            <Text style={styles.editSaveButtonText}>
                                {isEditingBasicInfo ? 'Save' : 'Edit'}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {renderInput('Full Name', profile.fullName, (text) => setProfile(prev => prev ? { ...prev, fullName: text } : null), 'default', isEditingBasicInfo)}
                    {renderInput('Student Number', profile.studentNo, (text) => setProfile(prev => prev ? { ...prev, studentNo: text } : null), 'numeric', false)}
                    {renderInput('Contact Number', profile.contactNumber, (text) => setProfile(prev => prev ? { ...prev, contactNumber: text } : null), 'phone-pad', isEditingBasicInfo)}
                    {renderDropdown('Gender', profile.gender, () => isEditingBasicInfo && setIsGenderModalVisible(true), 'transgender-outline', isEditingBasicInfo)}
                    {renderInput('Age', profile.age, (text) => setProfile(prev => prev ? { ...prev, age: text } : null), 'numeric', isEditingBasicInfo)}
                    {renderDropdown('Year Level', profile.yearLevel, () => isEditingBasicInfo && setIsYearLevelModalVisible(true), 'school-outline', isEditingBasicInfo)}


                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Body Metrics & Goals</Text>
                        <TouchableOpacity
                            onPress={() => isEditingBodyMetrics ? handleSaveBodyMetrics() : setIsEditingBodyMetrics(true)}
                            style={styles.editSaveButton}
                            accessibilityRole="button"
                            accessibilityLabel={isEditingBodyMetrics ? "Save Body Metrics and Goals" : "Edit Body Metrics and Goals"}
                        >
                            <Ionicons
                                name={isEditingBodyMetrics ? 'save-outline' : 'pencil-outline'}
                                size={20}
                                color={styles.editSaveButtonText.color}
                            />
                            <Text style={styles.editSaveButtonText}>
                                {isEditingBodyMetrics ? 'Save' : 'Edit'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                    {renderInput('Weight (kg)', profile.weight, (text) => setProfile(prev => prev ? { ...prev, weight: text } : null), 'numeric', isEditingBodyMetrics)}
                    {renderInput('Height (cm)', profile.height, (text) => setProfile(prev => prev ? { ...prev, height: text } : null), 'numeric', isEditingBodyMetrics)}
                    {renderInput('Goal Weight (kg)', profile.goalWeight, (text) => setProfile(prev => prev ? { ...prev, goalWeight: text } : null), 'numeric', isEditingBodyMetrics)}


                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Diet & Activity Settings</Text>
                        <TouchableOpacity
                            onPress={() => isEditingDietActivity ? handleSaveDietActivitySettings() : setIsEditingDietActivity(true)}
                            style={styles.editSaveButton}
                            accessibilityRole="button"
                            accessibilityLabel={isEditingDietActivity ? "Save Diet & Activity Settings" : "Edit Diet & Activity Settings"}
                        >
                            <Ionicons
                                name={isEditingDietActivity ? 'save-outline' : 'pencil-outline'}
                                size={20}
                                color={styles.editSaveButtonText.color}
                            />
                            <Text style={styles.editSaveButtonText}>
                                {isEditingDietActivity ? 'Save' : 'Edit'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>BMR Formula</Text>
                        <TextInput
                            style={[styles.textInput, styles.readOnlyInput]}
                            value="Mifflin-St Jeor Equation"
                            editable={false}
                            placeholderTextColor={styles.placeholderText.color}
                            accessibilityLabel="BMR Formula: Mifflin-St Jeor Equation"
                        />
                    </View>

                    {renderDropdown('Activity Level', profile.activityLevel, () => isEditingDietActivity && setIsActivityLevelModalVisible(true), 'walk-outline', isEditingDietActivity)}


                    <View style={styles.caloriesSection}>
                        <Text style={styles.caloriesText} accessibilityLabel={`Target Daily Calories: ${calorieGoal} kcal`}>Target Daily Calories: {calorieGoal} kcal</Text>
                        <Text style={styles.caloriesText} accessibilityLabel={`Calories Consumed Today: ${Math.round(caloriesConsumed)} kcal`}>Calories Consumed Today: {Math.round(caloriesConsumed)} kcal</Text>

                        <View style={styles.progressBarBackground}>
                            <View style={[styles.progressBarFill, { width: `${clampedProgress}%` }]} />
                        </View>
                        <Text style={styles.progressText}>
                            {Math.round(progressPercentage)}% of daily goal
                            {progressPercentage > 100 && <Text style={styles.overGoalText}> (Over Goal!)</Text>}
                        </Text>
                    </View>
                </View>
            </ScrollView>

            <NavigationBar />

            {renderOptionModal(
                isActivityLevelModalVisible,
                () => setIsActivityLevelModalVisible(false),
                activityLevelOptions,
                'Select Activity Level',
                (value: string) => {
                    if (profile) {
                        const updatedProfile = { ...profile, activityLevel: value as any };
                        setProfile(updatedProfile);
                    }
                },
                profile.activityLevel
            )}
            {renderOptionModal(
                isGenderModalVisible,
                () => setIsGenderModalVisible(false),
                genderOptions,
                'Select Gender',
                (value: string) => setProfile(prev => prev ? { ...prev, gender: value as 'Male' | 'Female' } : null),
                profile.gender
            )}
            {renderOptionModal(
                isYearLevelModalVisible,
                () => setIsYearLevelModalVisible(false),
                yearLevelOptions,
                'Select Year Level',
                (value: string) => setProfile(prev => prev ? { ...prev, yearLevel: value } : null),
                profile.yearLevel
            )}
        </SafeAreaView>
    );
};

export default ProfileScreen;