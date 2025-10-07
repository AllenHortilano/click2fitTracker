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

// ✅ Base URL for backend (Android Emulator uses 10.0.2.2)
const API_URL = "http://10.0.2.2:8000";

const VerifyCodeScreen = () => {
    const { email } = useLocalSearchParams<{ email: string }>();
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const router = useRouter();

    const handleVerifyCode = async () => {
        if (!code) {
            Alert.alert('Error', 'Please enter the verification code.');
            return;
        }

        setLoading(true);
        setMessage('');

        try {
            const res = await axios.post(`${API_URL}/api/auth/verify-code`, { email, code });

            if (res.data.success) {
                setMessage(res.data.message);
                Alert.alert('Success', res.data.message);

                // 👉 go to reset password screen
                router.push({ pathname: "./reset-password", params: { email } });
            } else {
                setMessage(res.data.message || 'Invalid code.');
                Alert.alert('Error', res.data.message || 'Invalid code.');
            }
        } catch (err: any) {
            console.error('Verify Code Error:', err);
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
            <Text style={styles.title}>Verify Code</Text>
            <Text style={styles.instructions}>
                Enter the 6-digit code we sent to {email}.
            </Text>

            <TextInput
                placeholder="Verification Code"
                value={code}
                onChangeText={setCode}
                style={styles.input}
                autoCapitalize="none"
                keyboardType="numeric"
                editable={!loading}
            />

            <Button
                title={loading ? "Verifying..." : "Verify Code"}
                onPress={handleVerifyCode}
                disabled={loading}
            />

            {message ? <Text style={styles.message}>{message}</Text> : null}

            <TouchableOpacity onPress={() => router.back()}>
                <Text style={styles.backToForgot}>Back</Text>
            </TouchableOpacity>
        </View>
    );
};

export default VerifyCodeScreen;

const styles = StyleSheet.create({
    container: { padding: 24, flex: 1, justifyContent: 'center', backgroundColor: '#fff' },
    title: { fontSize: 24, marginBottom: 24, textAlign: 'center', fontWeight: 'bold' },
    instructions: { textAlign: 'center', marginBottom: 20, color: '#555' },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        padding: 12,
        marginBottom: 16,
        borderRadius: 8,
        backgroundColor: '#f9f9f9',
    },
    message: { marginTop: 16, textAlign: 'center', color: 'green' },
    backToForgot: { marginTop: 20, color: '#007AFF', textAlign: 'center', textDecorationLine: 'underline' },
});
