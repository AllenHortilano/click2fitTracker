// app/_layout.tsx
import { DarkTheme, DefaultTheme, ThemeProvider as ReactNavigationThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router'; // 👈 Import Redirect
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import 'react-native-reanimated';
import { AuthProvider, useAuth } from '../Auth/authcontext'; // 👈 Import useAuth hook
import { ThemeProvider, useTheme } from '../Auth/ThemeContext';

export default function RootLayout() {
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  if (!loaded) {
    return null;
  }

  return (
    <AuthProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </AuthProvider>
  );
}

function AppContent() {
  const { isDarkMode, isLoadingTheme } = useTheme();
  const { isLoggedIn, isLoadingAuth } = useAuth(); // 👈 Use the auth hook
  const navigationTheme = isDarkMode ? DarkTheme : DefaultTheme;

  // Show a loading screen while authentication state is being checked
  if (isLoadingTheme || isLoadingAuth) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: isDarkMode ? '#121212' : '#f0f0f0' }]}>
        <ActivityIndicator size="large" color={isDarkMode ? '#4CAF50' : '#4CAF50'} />
      </View>
    );
  }

  if (!isLoggedIn) {
    return (
      <ReactNavigationThemeProvider value={navigationTheme}>
        <Stack screenOptions={{ headerShown: false }}>
          {/* Public routes visible only when not authenticated */}
          <Stack.Screen name="index" /> 
          <Stack.Screen name="login" />
          <Stack.Screen name="register" />
          {/* Index is likely a splash screen or marketing page */}
          
        </Stack>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      </ReactNavigationThemeProvider>
    );
  }

  return (
    <ReactNavigationThemeProvider value={navigationTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        {/*
         
        */}
        <Stack.Screen name="login" redirect={true} />
        <Stack.Screen name="register" redirect={true} />
        
        {/* These are the protected screens */}
        <Stack.Screen name="homescreen" />
        <Stack.Screen name="meals" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="payment" />
        <Stack.Screen name="notification" />
        <Stack.Screen
          name="chat"
          options={{
            headerShown: true,
            title: 'Live Chat',
          }}
        />
      </Stack>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
    </ReactNavigationThemeProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});