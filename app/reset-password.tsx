import axios from 'axios';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    Button,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

const API_URL = "http://10.0.2.2:8000";

const ResetPasswordScreen = () => {
    const { email } = useLocalSearchParams<{ email: string }>();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const router = useRouter();

    const handleResetPassword = async () => {
        if (!password || !confirmPassword) {
            Alert.alert('Error', 'Please fill in both fields.');
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert('Error', 'Passwords do not match.');
            return;
        }

        setLoading(true);
        setMessage('');

        try {
            const res = await axios.post(`${API_URL}/api/auth/reset-password`, {
                email,
                newPassword: password
            });

            if (res.data.success) {
                setMessage(res.data.message);
                Alert.alert('Success', res.data.message);
                router.replace('/login');
            } else {
                setMessage(res.data.message || 'Reset failed.');
                Alert.alert('Error', res.data.message || 'Reset failed.');
            }
        } catch (err: any) {
            console.error('Reset Password Error:', err);
            setMessage('Error connecting to server.');
            Alert.alert(
                'Server Error',
                err.response?.data?.message || 'Could not connect to server.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Reset Password</Text>
            <Text style={styles.instructions}>
                Set a new password for {email}.
            </Text>

            {/* New Password */}
            <View style={styles.inputContainer}>
                <TextInput
                    placeholder="New Password"
                    value={password}
                    onChangeText={setPassword}
                    style={styles.input}
                    secureTextEntry={!showPassword}
                    editable={!loading}
                />
                <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.toggleButton}
                >
                    <Text style={styles.toggleText}>
                        {showPassword ? "Hide" : "Show"}
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Confirm Password */}
            <View style={styles.inputContainer}>
                <TextInput
                    placeholder="Confirm Password"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    style={styles.input}
                    secureTextEntry={!showConfirmPassword}
                    editable={!loading}
                />
                <TouchableOpacity
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={styles.toggleButton}
                >
                    <Text style={styles.toggleText}>
                        {showConfirmPassword ? "Hide" : "Show"}
                    </Text>
                </TouchableOpacity>
            </View>

            <Button
                title={loading ? "Resetting..." : "Reset Password"}
                onPress={handleResetPassword}
                disabled={loading}
            />

            {message ? <Text style={styles.message}>{message}</Text> : null}

            <TouchableOpacity onPress={() => router.replace('/login')}>
                <Text style={styles.backToLogin}>Back to Login</Text>
            </TouchableOpacity>
        </View>
    );
};

export default ResetPasswordScreen;

const styles = StyleSheet.create({
    container: { padding: 24, flex: 1, justifyContent: 'center', backgroundColor: '#fff' },
    title: { fontSize: 24, marginBottom: 24, textAlign: 'center', fontWeight: 'bold' },
    instructions: { textAlign: 'center', marginBottom: 20, color: '#555' },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        marginBottom: 16,
        backgroundColor: '#f9f9f9',
        paddingHorizontal: 10,
    },
    input: {
        flex: 1,
        paddingVertical: 12,
        fontSize: 16,
    },
    toggleButton: {
        paddingHorizontal: 10,
        justifyContent: 'center',
    },
    toggleText: {
        color: '#007AFF',
        fontWeight: '500',
    },
    message: { marginTop: 16, textAlign: 'center', color: 'green' },
    backToLogin: { marginTop: 20, color: '#007AFF', textAlign: 'center', textDecorationLine: 'underline' },
});
