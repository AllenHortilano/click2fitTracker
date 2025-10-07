// app/index.tsx
import { LinearGradient } from 'expo-linear-gradient';
import { Link, Stack } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function Index() {
  return (
    <LinearGradient
      colors={['#0f172a', '#1e293b']}
      style={styles.container}
    >
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.innerContainer}>
        <View style={styles.logoContainer}>
          <Image
            source={require("../assets/images/spork.png")}
            style={styles.image}
          />
          <View style={styles.logoShadow} />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.titleText}>CLICK2FIT</Text>
          <Text style={styles.subtitle}>Transform your fitness journey</Text>
        </View>

        <TouchableOpacity style={styles.button}>
          <LinearGradient
            colors={['#7c3aed', '#a855f7']}
            style={styles.buttonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            {/* CORRECTED LINE: Remove style from Link, apply only to Text */}
            <Link href="/login">
              <Text style={styles.linkText}>Get Started</Text>
            </Link>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  innerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  logoContainer: {
    position: 'relative',
    marginBottom: 40,
  },
  image: {
    width: 150,
    height: 150,
    zIndex: 2,
  },
  logoShadow: {
    position: 'absolute',
    width: 160,
    height: 160,
    backgroundColor: '#7c3aed',
    borderRadius: 80,
    top: 5,
    opacity: 0.2,
    zIndex: 1,
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },
  titleText: {
    color: '#f8fafc',
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 8,
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: 16,
    fontWeight: '500',
  },
  button: {
    width: '80%',
    height: 50,
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  buttonGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  linkText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});