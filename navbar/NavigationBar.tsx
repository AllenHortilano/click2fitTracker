import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter, type Href } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'; // Ensure Text and View are imported

// Define the type for a navigation item
interface NavItem {
  name: string;
  icon: string;
  route: Href;
}

const NavigationBar = () => {
  const router = useRouter();
  const pathname = usePathname();

  const navItems: NavItem[] = [
    { name: 'Home', icon: 'home-outline', route: '/homescreen' },
    { name: 'Meals', icon: 'restaurant-outline', route: '/meals' },
    { name: 'Profile', icon: 'person-outline', route: '/profile' },
    { name: 'Settings', icon: 'settings-outline', route: '/settings' },
  ];

  return (
    <View style={styles.navbar}>
      {navItems.map((item) => (
        <TouchableOpacity
          key={item.name}
          onPress={() => router.push(item.route)}
          style={styles.navButton}
        >
          {/* WRAP ICON AND TEXT IN A VIEW */}
          <View style={styles.navItemContent}>
            <Ionicons
              name={pathname === item.route ? item.icon.replace('-outline', '') as any : item.icon as any}
              size={26}
              color={pathname === item.route ? '#4CAF50' : '#A0A0A0'}
            />
            <Text
              style={[
                styles.navText,
                pathname === item.route ? styles.navTextActive : null,
              ]}
            >
              {item.name}
            </Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  navbar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#1E1E1E',
    paddingVertical: 15,
    paddingBottom: 30,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 15,
    position: 'absolute',
    bottom: 0,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  navButton: {
    alignItems: 'center',
    flex: 1,
  },
  // Add a new style for the content wrapper inside TouchableOpacity
  navItemContent: {
    alignItems: 'center', // Keep items centered within this new View
  },
  navText: {
    color: '#A0A0A0',
    fontSize: 11,
    marginTop: 4,
    fontWeight: '500',
  },
  navTextActive: {
    color: '#4CAF50',
    fontWeight: '700',
  },
});

export default NavigationBar;