import { Ionicons } from '@expo/vector-icons';
import * as Application from 'expo-application';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Linking,
    Platform,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
    useColorScheme
} from 'react-native';
import { useAuth } from '../Auth/authcontext';
import { useTheme } from '../Auth/ThemeContext';
import NavigationBar from '../navbar/NavigationBar';

const SettingsScreen = () => {
    const router = useRouter();
    const { logout } = useAuth();
    const { isDarkMode, toggleTheme, isLoadingTheme } = useTheme();
    const systemColorScheme = useColorScheme();

    const [appVersion, setAppVersion] = useState<string>('Loading...');

    useEffect(() => {
        const loadAppInfo = async () => {
            try {
                const version = Application.nativeApplicationVersion || 'Unknown';
                setAppVersion(version);
            } catch (error) {
                console.error('Failed to load app info:', error);
                Alert.alert('Error', 'Could not load app information.');
            }
        };
        loadAppInfo();
    }, []);

    const handleToggleDarkMode = () => {
        toggleTheme();
    };

    const handleAboutUs = () => {
        router.push('/about');
    };

    const handlePrivacyPolicy = () => {
        const url = 'https://www.example.com/privacy-policy';
        Linking.openURL(url).catch(() => Alert.alert('Error', 'Could not open privacy policy URL.'));
    };

    const handleTermsOfService = () => {
        const url = 'https://www.example.com/terms-of-service';
        Linking.openURL(url).catch(() => Alert.alert('Error', 'Could not open terms of service URL.'));
    };

    const handleCalorieNotification = () => {
        router.push('/notification');
    };

    const handleChat = () => {
        router.push('/chat');
    };

    const handleCalorieHistory = () => {
        router.push('./calorie-history');
    };

    // New function to navigate to change password
    const handleChangePassword = () => {
        router.push('/changepassword');
    };

    const handleLogout = async () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to log out?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    onPress: async () => {
                        try {
                            await logout();
                            router.replace('/login');
                        } catch (error) {
                            console.error('Logout error:', error);
                        }
                    },
                },
            ],
            { cancelable: true }
        );
    };

    const dynamicStyles = StyleSheet.create({
        fullScreen: {
            flex: 1,
            backgroundColor: isDarkMode ? '#1a202c' : '#f0f2f5',
        },
        container: {
            paddingTop: Platform.OS === 'android' ? 50 : 60,
            paddingHorizontal: 20,
            paddingBottom: 100,
        },
        header: {
            fontSize: 32,
            fontWeight: 'bold',
            color: isDarkMode ? '#e2e8f0' : '#2c3e50',
            marginBottom: 35,
            textAlign: 'center',
        },
        section: {
            backgroundColor: isDarkMode ? '#2d3748' : '#ffffff',
            borderRadius: 15,
            marginBottom: 25,
            ...Platform.select({
                ios: {
                    shadowColor: isDarkMode ? '#000' : '#000',
                    shadowOffset: { width: 0, height: 5 },
                    shadowOpacity: isDarkMode ? 0.3 : 0.08,
                    shadowRadius: 10,
                },
                android: {
                    elevation: 8,
                },
            }),
        },
        sectionHeader: {
            fontSize: 18,
            fontWeight: '700',
            color: isDarkMode ? '#90cdf4' : '#4f8ef7',
            padding: 18,
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderBottomColor: isDarkMode ? '#4a5568' : '#f0f0f0',
        },
        settingItem: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 18,
            paddingHorizontal: 18,
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderBottomColor: isDarkMode ? '#4a5568' : '#f8f8f8',
            justifyContent: 'space-between',
        },
        settingItemContent: {
            flexDirection: 'row',
            alignItems: 'center',
            flex: 1,
        },
        settingIcon: {
            marginRight: 18,
            width: 24,
            textAlign: 'center',
            color: isDarkMode ? '#90cdf4' : '#4f8ef7',
        },
        settingLabel: {
            flex: 1,
            fontSize: 17,
            color: isDarkMode ? '#e2e8f0' : '#333',
            fontWeight: '500',
        },
        settingValue: {
            fontSize: 16,
            color: isDarkMode ? '#a0aec0' : '#7f8c8d',
            marginRight: 10,
        },
        logoutButton: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: isDarkMode ? '#4a2626' : '#ffe6e6',
            borderRadius: 15,
            paddingVertical: 15,
            marginTop: 0,
            ...Platform.select({
                ios: {
                    shadowColor: isDarkMode ? '#dc3545' : '#dc3545',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: isDarkMode ? 0.3 : 0.15,
                    shadowRadius: 8,
                },
                android: {
                    elevation: 8,
                },
            }),
        },
        logoutIcon: {
            marginRight: 12,
            color: isDarkMode ? '#ff6b6b' : '#dc3545',
        },
        logoutButtonText: {
            fontSize: 19,
            fontWeight: 'bold',
            color: isDarkMode ? '#ff6b6b' : '#dc3545',
        },
    });

    const SettingItem: React.FC<SettingItemProps> = ({ icon, label, value, onPress, showChevron }) => (
        <TouchableOpacity
            style={dynamicStyles.settingItem}
            onPress={onPress}
            disabled={!onPress}
            activeOpacity={onPress ? 0.7 : 1}
        >
            <View style={dynamicStyles.settingItemContent}>
                <Ionicons name={icon} size={22} color={dynamicStyles.settingIcon.color} style={dynamicStyles.settingIcon} />
                <Text style={dynamicStyles.settingLabel}>{label}</Text>
            </View>
            {typeof value === 'string' && <Text style={dynamicStyles.settingValue}>{value}</Text>}
            {showChevron && <Ionicons name="chevron-forward-outline" size={20} color={dynamicStyles.settingValue.color} />}
        </TouchableOpacity>
    );

    const SettingToggle: React.FC<SettingToggleProps> = ({ icon, label, value, onToggle }) => (
        <View style={dynamicStyles.settingItem}>
            <View style={dynamicStyles.settingItemContent}>
                <Ionicons name={icon} size={22} color={dynamicStyles.settingIcon.color} style={dynamicStyles.settingIcon} />
                <Text style={dynamicStyles.settingLabel}>{label}</Text>
            </View>
            <Switch
                onValueChange={onToggle}
                value={value}
                trackColor={{ false: isDarkMode ? '#718096' : '#ccc', true: isDarkMode ? '#63b3ed' : '#81b0ff' }}
                thumbColor={value ? (isDarkMode ? '#3182ce' : '#4f8ef7') : (isDarkMode ? '#a0aec0' : '#f4f3f4')}
                ios_backgroundColor={isDarkMode ? '#4a5568' : '#eee'}
            />
        </View>
    );

    interface SettingItemProps {
        icon: React.ComponentProps<typeof Ionicons>['name'];
        label: string;
        value?: string;
        onPress?: () => void;
        showChevron?: boolean;
    }

    interface SettingToggleProps {
        icon: React.ComponentProps<typeof Ionicons>['name'];
        label: string;
        value: boolean;
        onToggle: () => void;
    }

    return (
        <View style={dynamicStyles.fullScreen}>
            <ScrollView contentContainerStyle={dynamicStyles.container}>
                <Text style={dynamicStyles.header}>Settings</Text>

                <View style={dynamicStyles.section}>
                    <Text style={dynamicStyles.sectionHeader}>Account</Text>
                    <SettingItem
                        icon="person-circle-outline"
                        label="View Profile"
                        onPress={() => router.push('/profile')}
                        showChevron
                    />
                    <SettingItem
                        icon="key-outline"
                        label="Change Password"
                        onPress={handleChangePassword}
                        showChevron
                    />
                </View>

                <View style={dynamicStyles.section}>
                    <Text style={dynamicStyles.sectionHeader}>App Preferences</Text>
                    <SettingItem
                        icon="stats-chart-outline"
                        label="Calorie History"
                        onPress={handleCalorieHistory}
                        showChevron
                    />
                    <SettingItem
                        icon="notifications-outline"
                        label=" Calorie & Payment Notification"
                        onPress={handleCalorieNotification}
                        showChevron
                    />
                    <SettingToggle
                        icon="moon-outline"
                        label="Dark Mode"
                        value={isDarkMode}
                        onToggle={toggleTheme}
                    />
                </View>

                <View style={dynamicStyles.section}>
                    <Text style={dynamicStyles.sectionHeader}>About & Support</Text>
                    <SettingItem
                        icon="information-circle-outline"
                        label="About Us"
                        onPress={handleAboutUs}
                        showChevron
                    />
                    <SettingItem
                        icon="chatbubbles-outline"
                        label="Live Chat with Admin"
                        onPress={handleChat}
                        showChevron
                    />
                    <SettingItem
                        icon="shield-checkmark-outline"
                        label="Privacy Policy"
                        onPress={handlePrivacyPolicy}
                        showChevron
                    />
                    <SettingItem
                        icon="document-text-outline"
                        label="Terms of Service"
                        onPress={handleTermsOfService}
                        showChevron
                    />
                    <SettingItem
                        icon="git-branch-outline"
                        label="App Version"
                        value={appVersion}
                    />
                </View>

                <TouchableOpacity style={dynamicStyles.logoutButton} onPress={handleLogout} activeOpacity={0.7}>
                    <Ionicons name="log-out-outline" size={24} color={dynamicStyles.logoutIcon.color} style={dynamicStyles.logoutIcon} />
                    <Text style={dynamicStyles.logoutButtonText}>Log Out</Text>
                </TouchableOpacity>
            </ScrollView>
            <NavigationBar />
        </View>
    );
};

export default SettingsScreen;
