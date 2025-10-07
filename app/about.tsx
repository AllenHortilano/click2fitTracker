import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../Auth/ThemeContext';
import { styles } from './styles/about';

const { width, height } = Dimensions.get('window');

// Helper for team images
const getImagePath = (imageName: string) => {
  switch (imageName) {
    case 'mark':
      return require('../assets/images/mark.jpg');
    case 'ej':
      return require('../assets/images/ej.jpg');
    case 'adrian':
      return require('../assets/images/adrian.jpg');
    case 'jhaycel':
      return require('../assets/images/jhaycel.jpg');
    case 'app_logo':
      return require('../assets/images/spork.png');
    default:
      return null;
  }
};

// Team Member Data
interface TeamMember {
  name: string;
  role: string;
  bio: string;
  avatarKey?: string;
  expertise: string[];
}

const teamMembers: TeamMember[] = [
  {
    name: 'Mark Allen Hortilano',
    role: 'Lead Developer',
    bio: 'Full-stack developer specializing in React Native and scalable mobile architectures.',
    avatarKey: 'mark',
    expertise: ['React Native', 'Leadership', 'Health Tech'],
  },
  {
    name: 'EJ Malapajo',
    role: 'Co-Lead Developer',
    bio: 'Full-stack web development. He focuses on building scalable architectures and creating seamless end-to-end solutions.',
    avatarKey: 'ej',
    expertise: ['Full-Stack', 'Architecture', 'Web Dev'],
  },
  {
    name: 'Adrian Sultan',
    role: 'UI/UX Designer',
    bio: 'Creative designer focused on intuitive interfaces and delightful user experiences.',
    avatarKey: 'adrian',
    expertise: ['UI/UX', 'Design Systems', 'User Research'],
  },
  {
    name: 'Jhaycel Cammayo',
    role: 'Quality Assurance',
    bio: 'Detail-oriented QA engineer ensuring seamless performance across all platforms.',
    avatarKey: 'jhaycel',
    expertise: ['QA Testing', 'Documentation', 'Performance'],
  },
];

// Features List
interface FeatureItem {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  gradient: readonly [string, string];
}

const features: FeatureItem[] = [
  {
    icon: 'restaurant-outline',
    title: 'Smart Canteen',
    description: 'Connect with your school canteen for automatic meal tracking.',
    gradient: ['#e44128ff', '#4ECDC4'],
  },
  {
    icon: 'analytics-outline',
    title: 'AI Insights',
    description: 'Personalized health tips based on your eating patterns.',
    gradient: ['#4ECDC4', '#e44128ff'],
  },
  {
    icon: 'fitness-outline',
    title: 'Wellness Tracking',
    description: 'Monitor calories, hydration, and activity in one place.',
    gradient: ['#e44128ff', '#4ECDC4'],
  },
  {
    icon: 'trending-up-outline',
    title: 'Progress',
    description: 'Beautiful charts that make tracking your journey fun.',
    gradient: ['#4ECDC4', '#e44128ff'],
  },
];

const AboutUsScreen = () => {
  const router = useRouter();
  const { isDarkMode } = useTheme();
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new Animated.Value(0)).current;

  const [activeIndex, setActiveIndex] = useState(0);
  const dynamicStyles = styles(isDarkMode, width, height, insets);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  return (
    <View style={dynamicStyles.container}>
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        style={dynamicStyles.scrollView}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >
        {/* Header */}
        <View style={dynamicStyles.headerContainer}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={dynamicStyles.backButton}
          >
            <Ionicons
              name="arrow-back"
              size={22}
              color={isDarkMode ? '#F1F5F9' : '#1E293B'}
            />
          </TouchableOpacity>
          <Text style={dynamicStyles.headerTitle}>About Us</Text>
        </View>

        {/* Mission */}
        <View style={dynamicStyles.section}>
          <Text style={dynamicStyles.sectionTitle}>Our Mission</Text>
          <View style={dynamicStyles.card}>
            <Text style={dynamicStyles.cardDescription}>
              "To empower students to make healthier food choices by providing a real-time calorie 
              tracking system based on their school canteen meals. We aim to promote awareness, 
              encourage balanced nutrition, and simplify the process of monitoring daily caloric 
              intake, helping students build lifelong healthy eating habits."
            </Text>
          </View>
        </View>

        {/* Vision */}
        <View style={dynamicStyles.section}>
          <Text style={dynamicStyles.sectionTitle}>Our Vision</Text>
          <View style={dynamicStyles.card}>
            <Text style={dynamicStyles.cardDescription}>
              To create a future where every student is empowered with the knowledge and tools to make informed,
               healthy food choices, leading to a generation that thrives both academically and physically.
            </Text>
          </View>
        </View>

        {/* Features Section */}
        <View style={dynamicStyles.section}>
          <Text style={dynamicStyles.sectionTitle}>What Makes Us Special</Text>
          <FlatList
            data={features}
            keyExtractor={(_, index) => index.toString()}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const index = Math.round(
                e.nativeEvent.contentOffset.x / (width * 0.85)
              );
              setActiveIndex(index);
            }}
            renderItem={({ item }) => (
              <View style={dynamicStyles.featureSlide}>
                <LinearGradient
                  colors={item.gradient}
                  style={dynamicStyles.featureGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <View style={dynamicStyles.featureContent}>
                    <View style={dynamicStyles.featureIconContainer}>
                      <Ionicons name={item.icon} size={32} color="#FFF" />
                    </View>
                    <Text style={dynamicStyles.featureTitle}>{item.title}</Text>
                    <Text style={dynamicStyles.featureDescription}>
                      {item.description}
                    </Text>
                  </View>
                </LinearGradient>
              </View>
            )}
          />

          {/* Dot Indicators */}
          <View style={dynamicStyles.dotsContainer}>
            {features.map((_, index) => (
              <View
                key={index}
                style={[
                  dynamicStyles.dot,
                  activeIndex === index && dynamicStyles.activeDot,
                ]}
              />
            ))}
          </View>
        </View>

        {/* Team Section */}
        <View style={dynamicStyles.section}>
          <Text style={dynamicStyles.sectionTitle}>Meet Our Team</Text>
          <Text style={dynamicStyles.sectionSubtitle}>
            Passionate individuals dedicated to revolutionizing student wellness
          </Text>

          {teamMembers.map((member, index) => (
            <View key={index} style={dynamicStyles.teamMemberCard}>
              <View style={dynamicStyles.avatarWrapper}>
                {member.avatarKey ? (
                  <Image
                    source={getImagePath(member.avatarKey)}
                    style={dynamicStyles.avatarImage}
                  />
                ) : (
                  <View style={dynamicStyles.avatarPlaceholder}>
                    <Text style={dynamicStyles.avatarText}>
                      {getInitials(member.name)}
                    </Text>
                  </View>
                )}
              </View>

              <View style={dynamicStyles.memberInfo}>
                <Text style={dynamicStyles.memberName}>{member.name}</Text>
                <Text style={dynamicStyles.memberRole}>{member.role}</Text>
                <Text style={dynamicStyles.memberBio}>{member.bio}</Text>

                <View style={dynamicStyles.expertiseContainer}>
                  {member.expertise.map((skill, i) => (
                    <View key={i} style={dynamicStyles.expertiseChip}>
                      <Text style={dynamicStyles.expertiseText}>{skill}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Footer */}
        <View style={dynamicStyles.footer}>
          <Text style={dynamicStyles.copyrightText}>
            © 2025 Click2Fit. All rights reserved.
          </Text>
        </View>
      </Animated.ScrollView>
    </View>
  );
};

export default AboutUsScreen;
