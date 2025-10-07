// app/register.tsx
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Modal,
    SafeAreaView,
    ScrollView,
    StatusBar,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuth } from '../Auth/authcontext'; // Import useAuth hook
import { registerUser } from '../src/api'; // Assuming this handles backend registration
import registerStyles from './styles/registerStyles'; // Import separated styles

// Define UserProfile interface for consistency
interface UserProfile {
    fullName: string;
    weight: string; // in kg
    height: string; // in cm
    age: string;
    gender: 'Male' | 'Female';
    goalWeight: string; // in kg
    bmrFormula?: 'Mifflin-St Jeor' | 'Revised Harris-Benedict' | 'Katch-McArdle';
    bodyFatPercentage?: string;
    activityLevel?: 'sedentary' | 'lightly active' | 'moderately active' | 'very active' | 'super active';
    username: string;
    email: string;
    studentNo: string;
    contactNumber: string;
    yearLevel: string;
    totalCaloriesConsumed?: number;
}

const genderOptions = [
    { label: 'Male', value: 'Male', icon: 'man-outline' },
    { label: 'Female', value: 'Female', icon: 'woman-outline' },
];

const yearLevelOptions = [
    { label: 'Grade 1', value: 'Grade 1', icon: 'school-outline' },
    { label: 'Grade 2', value: 'Grade 2', icon: 'school-outline' },
    { label: 'Grade 3', value: 'Grade 3', icon: 'school-outline' },
    { label: 'Grade 4', value: 'Grade 4', icon: 'school-outline' },
    { label: 'Grade 5', value: 'Grade 5', icon: 'school-outline' },
    { label: 'Grade 6', value: 'Grade 6', icon: 'school-outline' },
    { label: 'Grade 7', value: 'Grade 7', icon: 'school-outline' },
    { label: 'Grade 8', value: 'Grade 8', icon: 'school-outline' },
    { label: 'Grade 9', value: 'Grade 9', icon: 'school-outline' },
    { label: 'Grade 10', value: 'Grade 10', icon: 'school-outline' },
    { label: 'Grade 11', value: 'Grade 11', icon: 'school-outline' },
    { label: 'Grade 12', value: 'Grade 12', icon: 'school-outline' },
    { label: '1st Year', value: '1st Year', icon: 'school-outline' },
    { label: '2nd Year', value: '2nd Year', icon: 'school-outline' },
    { label: '3rd Year', value: '3rd Year', icon: 'school-outline' },
    { label: '4th Year', value: '4th Year', icon: 'school-outline' },
];

const RegisterScreen = () => {
    const router = useRouter();
    const { login } = useAuth();

    const [form, setForm] = useState({
        username: '',
        fullName: '',
        studentNo: '',
        password: '',
        email: '',
        height: '',
        weight: '',
        age: '',
        gender: '',
        yearLevel: '',
        contactNumber: '',
        goalWeight: '',
    });

    const [genderModalVisible, setGenderModalVisible] = useState(false);
    const [yearModalVisible, setYearModalVisible] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleRegister = async () => {
        const {
            username, fullName, studentNo, password, email,
            height, weight, age, gender, yearLevel, contactNumber, goalWeight,
        } = form;

        if (
            !username || !fullName || !studentNo || !password || !email ||
            !height || !weight || !age || !gender || !yearLevel || !contactNumber || !goalWeight
        ) {
            return Alert.alert('Missing Information', 'Please fill in all required fields.');
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return Alert.alert('Invalid Email', 'Please enter a valid email address.');
        }

        if (password.length < 6) {
            return Alert.alert('Password Too Short', 'Password must be at least 6 characters long.');
        }

        setLoading(true);

        try {
            const payload = {
                username, fullName, studentNo, password, email,
                height: Number(height), weight: Number(weight), age: Number(age),
                gender, yearLevel, contactNumber, goalWeight: Number(goalWeight),
            };

            const response = await registerUser(payload);

            if (response.success) {
                Alert.alert('Success', 'Account created successfully! Please log in.');
                router.replace('/login');
            } else {
                const errorMessage = response.message || 'Registration failed. Please try again.';
                Alert.alert('', errorMessage);
            }
        } catch (error: any) {
            console.error("Registration error:", error);
            let errorMessage = 'An unexpected error occurred during registration.';
            if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            } else if (error.message) {
                errorMessage = error.message;
            }
            Alert.alert('Registration Error', errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const renderInput = (placeholder: string, key: keyof typeof form, iconName: any, secure = false, keyboardType: 'default' | 'numeric' | 'email-address' | 'phone-pad' = 'default') => (
        <View style={registerStyles.inputContainer}>
            <Ionicons name={iconName} size={20} color="#666" style={registerStyles.inputIcon} />
            <TextInput
                style={registerStyles.input}
                placeholder={placeholder}
                placeholderTextColor="#999"
                secureTextEntry={secure && !showPassword}
                onChangeText={(val) => setForm({ ...form, [key]: val })}
                value={form[key]}
                keyboardType={keyboardType}
                editable={!loading}
            />
            {secure && (
                <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={registerStyles.eyeIcon}
                    disabled={loading}
                >
                    <Ionicons
                        name={showPassword ? 'eye-off' : 'eye'}
                        size={20}
                        color="#666"
                    />
                </TouchableOpacity>
            )}
        </View>
    );

    const renderDropdown = (placeholder: string, value: string, onPress: () => void, iconName: any) => (
        <TouchableOpacity onPress={onPress} style={registerStyles.dropdownContainer} disabled={loading}>
            <Ionicons name={iconName} size={20} color="#666" style={registerStyles.inputIcon} />
            <Text style={[registerStyles.dropdownText, !value && registerStyles.placeholderText]}>
                {value || placeholder}
            </Text>
            <Ionicons name="chevron-down" size={20} color="#666" />
        </TouchableOpacity>
    );

    const renderOptionModal = (
        visible: boolean,
        onClose: () => void,
        options: { label: string; value: string; icon?: any }[],
        title: string,
        onSelect: (value: string) => void,
        selectedValue: string
    ) => (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={registerStyles.modalOverlay}>
                <View style={registerStyles.modalContainer}>
                    <View style={registerStyles.modalHeader}>
                        <Text style={registerStyles.modalTitle}>{title}</Text>
                        <TouchableOpacity onPress={onClose} style={registerStyles.closeButton}>
                            <Ionicons name="close" size={24} color="#666" />
                        </TouchableOpacity>
                    </View>
                    <ScrollView style={registerStyles.modalContent}>
                        {options.map((option) => (
                            <TouchableOpacity
                                key={option.value}
                                style={registerStyles.modalItem}
                                onPress={() => {
                                    onSelect(option.value);
                                    onClose();
                                }}
                            >
                                {option.icon && <Ionicons name={option.icon as any} size={20} color="#3498db" style={registerStyles.modalItemIcon} />}
                                <Text style={registerStyles.modalItemText}>{option.label}</Text>
                                {selectedValue === option.value && (
                                    <Ionicons name="checkmark" size={20} color="#3498db" />
                                )}
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );

    return (
        <SafeAreaView style={registerStyles.safeArea}>
            <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
            <ScrollView contentContainerStyle={registerStyles.container} showsVerticalScrollIndicator={false}>
                <View style={registerStyles.header}>
                    <Ionicons name="person-add" size={40} color="#3498db" style={registerStyles.headerIcon} />
                    <Text style={registerStyles.title}>Student Registration</Text>
                    <Text style={registerStyles.subtitle}>Create your account to get started</Text>
                </View>

                <View style={registerStyles.form}>
                    {renderInput('Username', 'username', 'person-outline')}
                    {renderInput('Full Name', 'fullName', 'person')}
                    {renderInput('Student Number', 'studentNo', 'id-card-outline', false, 'numeric')}
                    {renderInput('Email Address', 'email', 'mail-outline', false, 'email-address')}
                    {renderInput('Password', 'password', 'lock-closed-outline', true)}

                    <View style={registerStyles.row}>
                        <View style={registerStyles.halfWidth}>
                            {renderInput('Height (cm)', 'height', 'resize-outline', false, 'numeric')}
                        </View>
                        <View style={registerStyles.halfWidth}>
                            {renderInput('Weight (kg)', 'weight', 'fitness-outline', false, 'numeric')}
                        </View>
                    </View>

                    <View style={registerStyles.row}>
                        <View style={registerStyles.halfWidth}>
                            {renderInput('Age', 'age', 'calendar-outline', false, 'numeric')}
                        </View>
                        <View style={registerStyles.halfWidth}>
                            {renderInput('Goal Weight (kg)', 'goalWeight', 'trophy-outline', false, 'numeric')}
                        </View>
                    </View>

                    {renderDropdown('Select Gender', form.gender, () => setGenderModalVisible(true), 'transgender-outline')}
                    {renderDropdown('Select Year Level', form.yearLevel, () => setYearModalVisible(true), 'school-outline')}
                    {renderInput('Contact Number', 'contactNumber', 'call-outline', false, 'phone-pad')}

                    <TouchableOpacity
                        style={registerStyles.button}
                        onPress={handleRegister}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <>
                                <Ionicons name="person-add" size={20} color="#fff" style={registerStyles.buttonIcon} />
                                <Text style={registerStyles.buttonText}>Create Account</Text>
                            </>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={registerStyles.linkButton}
                        onPress={() => router.push('/login')}
                        disabled={loading}
                    >
                        <Text style={registerStyles.linkText}>Already have an account? </Text>
                        <Text style={registerStyles.linkTextBold}>Sign In</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            {renderOptionModal(
                genderModalVisible,
                () => setGenderModalVisible(false),
                genderOptions,
                'Select Gender',
                (value) => setForm({ ...form, gender: value }),
                form.gender
            )}
            {renderOptionModal(
                yearModalVisible,
                () => setYearModalVisible(false),
                yearLevelOptions,
                'Select Year Level',
                (value) => setForm({ ...form, yearLevel: value }),
                form.yearLevel
            )}
        </SafeAreaView>
    );
};

export default RegisterScreen;
