import axios from 'axios';
import { useRouter } from 'expo-router';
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

// ✅ Base URL for your backend (Android Emulator uses 10.0.2.2)
const API_URL = "http://10.0.2.2:8000";

const ForgotPasswordScreen = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const router = useRouter();

    const handlePasswordReset = async () => {
        if (!email) {
            Alert.alert('Error', 'Please enter your email address.');
            return;
        }

        setLoading(true);
        setMessage('');

        try {
            const res = await axios.post(`${API_URL}/api/auth/forgot-password`, { email });

            if (res.data.success) {
                setMessage(res.data.message);
                Alert.alert('Success', res.data.message);

                // 👉 Navigate to verify-code screen with email param
                router.push({ pathname: "./verify-code", params: { email } });
            } else {
                setMessage(res.data.message || 'Failed to send code.');
                Alert.alert('Error', res.data.message || 'Failed to send code.');
            }
        } catch (err: any) {
            console.error('Password Reset Error:', err);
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
            <Text style={styles.title}>Forgot Password</Text>
            <Text style={styles.instructions}>
                Enter your account email and we'll send you a 6-digit verification code.
            </Text>

            <TextInput
                placeholder="Email Address"
                value={email}
                onChangeText={setEmail}
                style={styles.input}
                autoCapitalize="none"
                keyboardType="email-address"
                editable={!loading}
            />

            <Button
                title={loading ? "Sending..." : "Send Code"}
                onPress={handlePasswordReset}
                disabled={loading}
            />

            {message ? <Text style={styles.message}>{message}</Text> : null}

            <TouchableOpacity onPress={() => router.back()}>
                <Text style={styles.backToLogin}>Back to Login</Text>
            </TouchableOpacity>
        </View>
    );
};

export default ForgotPasswordScreen;

const styles = StyleSheet.create({
    container: {
        padding: 24,
        flex: 1,
        justifyContent: 'center',
        backgroundColor: '#fff',
    },
    title: {
        fontSize: 24,
        marginBottom: 24,
        textAlign: 'center',
        fontWeight: 'bold',
    },
    instructions: {
        textAlign: 'center',
        marginBottom: 20,
        color: '#555',
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        padding: 12,
        marginBottom: 16,
        borderRadius: 8,
        backgroundColor: '#f9f9f9',
    },
    message: {
        marginTop: 16,
        textAlign: 'center',
        color: 'green',
    },
    backToLogin: {
        marginTop: 20,
        color: '#007AFF',
        textAlign: 'center',
        textDecorationLine: 'underline',
    },
});
