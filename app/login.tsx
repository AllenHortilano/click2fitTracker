import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Button,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuth } from '../Auth/authcontext';
import { loginUser } from '../src/api';

const LoginScreen = () => {
  const [studentNo, setStudentNo] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const router = useRouter();
  const { login, isLoggedIn, isLoadingAuth } = useAuth();

  // Load saved credentials for Remember Me
  useEffect(() => {
    const loadSavedCredentials = async () => {
      const savedStudentNo = await AsyncStorage.getItem('savedStudentNo');
      const savedPassword = await AsyncStorage.getItem('savedPassword');
      if (savedStudentNo && savedPassword) {
        setStudentNo(savedStudentNo);
        setPassword(savedPassword);
        setRememberMe(true);
      }
    };
    loadSavedCredentials();
  }, []);

  // Redirect if already logged in
  useEffect(() => {
    if (!isLoadingAuth && isLoggedIn) {
      router.replace('/homescreen');
    }
  }, [isLoadingAuth, isLoggedIn, router]);

  const handleLogin = async () => {
    if (!studentNo || !password) {
      Alert.alert('Login Error', 'Please enter both student number and password.');
      return;
    }

    setLoading(true);
    setResult('');

    try {
      const res = await loginUser(studentNo, password);
      console.log('✅ Login response:', res);

      if (res.success && res.user && res.token) {
        setResult('Login successful!');

        // Save session in AuthContext
        await login(
          res.user.id || res.user.studentNo.toString(),
          res.user.email,
          res.user.username,
          res.user.studentNo.toString(),
          res.token
        );

        // Remember Me feature
        if (rememberMe) {
          await AsyncStorage.setItem('savedStudentNo', studentNo);
          await AsyncStorage.setItem('savedPassword', password);
        } else {
          await AsyncStorage.removeItem('savedStudentNo');
          await AsyncStorage.removeItem('savedPassword');
        }

        // Save user profile for offline access
        const userProfileKey = `profileData_${res.user.id || res.user.studentNo.toString()}`;
        await AsyncStorage.setItem(userProfileKey, JSON.stringify(res.user));

        // Redirect to home
        router.replace('/homescreen');
      } else {
        setResult(res.message || 'Login failed.');
        Alert.alert('Login Failed', res.message || 'Invalid credentials.');
      }
    } catch (err: any) {
      console.error('Login Error:', err);
      Alert.alert('Server Error', err.message || 'Could not connect to server.');
      setResult('Login failed.');
    } finally {
      setLoading(false);
    }
  };

  if (isLoadingAuth) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Checking session...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>

      <TextInput
        placeholder="Student Number"
        value={studentNo}
        onChangeText={setStudentNo}
        style={styles.input}
        autoCapitalize="none"
        keyboardType="numeric"
        editable={!loading}
      />

      <View style={{ position: 'relative', marginBottom: 16 }}>
        <TextInput
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          style={styles.input}
          editable={!loading}
        />
        <TouchableOpacity
          style={{ position: 'absolute', right: 12, top: 12 }}
          onPress={() => setShowPassword(!showPassword)}
        >
          <Text style={{ color: '#007AFF', fontWeight: 'bold' }}>
            {showPassword ? 'Hide' : 'Show'}
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.rememberMeContainer}
        onPress={() => setRememberMe(!rememberMe)}
      >
        <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
          {rememberMe && <Text style={styles.checkboxTick}>✓</Text>}
        </View>
        <Text style={styles.rememberMeText}>Remember Me</Text>
      </TouchableOpacity>

      <Button
        title={loading ? 'Logging in...' : 'Login'}
        onPress={handleLogin}
        disabled={loading}
      />

      <Text style={styles.result}>{result}</Text>

      <TouchableOpacity onPress={() => router.push('/forgot-password')}>
        <Text style={styles.forgotPassword}>Forgot Password?</Text>
      </TouchableOpacity>

      <Text style={styles.switch} onPress={() => router.push('/register')}>
        Don't have an account? Register
      </Text>
    </View>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: { padding: 24, flex: 1, justifyContent: 'center', backgroundColor: '#fff' },
  title: { fontSize: 24, marginBottom: 24, textAlign: 'center', fontWeight: 'bold' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 12, borderRadius: 8, backgroundColor: '#f9f9f9', marginBottom: 20 },
  result: { marginTop: 16, textAlign: 'center', color: 'green' },
  switch: { marginTop: 20, color: '#007AFF', textAlign: 'center', textDecorationLine: 'underline' },
  forgotPassword: { marginTop: 10, marginBottom: 10, color: '#007AFF', textAlign: 'center', textDecorationLine: 'underline' },
  loadingText: { fontSize: 18, textAlign: 'center', color: '#555', marginTop: 10 },
  rememberMeContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  checkbox: { width: 20, height: 20, borderWidth: 1, borderColor: '#ccc', borderRadius: 4, marginRight: 8, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  checkboxChecked: { backgroundColor: '#007AFF' },
  checkboxTick: { color: '#fff', fontWeight: 'bold' },
  rememberMeText: { fontSize: 16 },
});
