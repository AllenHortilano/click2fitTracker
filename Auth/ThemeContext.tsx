// Auth/ThemeContext.tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { useAuth } from './authcontext'; // Assuming AuthContext is in the same directory

interface ThemeContextType {
    isDarkMode: boolean;
    toggleTheme: () => void;
    currentTheme: 'light' | 'dark';
    isLoadingTheme: boolean; // To indicate if theme is still loading from storage
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
    children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
    const { userId, isLoadingAuth } = useAuth(); // Get userId from AuthContext
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [isLoadingTheme, setIsLoadingTheme] = useState(true);

    const THEME_STORAGE_KEY_PREFIX = 'userTheme_'; // Prefix for user-specific theme storage

    useEffect(() => {
        const loadTheme = async () => {
            if (isLoadingAuth) {
                // Wait for authentication to complete before loading user-specific theme
                return;
            }

            setIsLoadingTheme(true);
            try {
                if (userId) {
                    const themeKey = `${THEME_STORAGE_KEY_PREFIX}${userId}`;
                    const storedTheme = await AsyncStorage.getItem(themeKey);
                    if (storedTheme !== null) {
                        setIsDarkMode(JSON.parse(storedTheme));
                    } else {
                        // Default to light mode if no setting found for user
                        setIsDarkMode(false);
                    }
                } else {
                    // If no user is logged in, default to light mode
                    setIsDarkMode(false);
                }
            } catch (error) {
                console.error('Failed to load theme from AsyncStorage:', error);
                // Fallback to default if loading fails
                setIsDarkMode(false);
            } finally {
                setIsLoadingTheme(false);
            }
        };

        loadTheme();
    }, [userId, isLoadingAuth]); // Re-run when userId or auth loading state changes

    const toggleTheme = async () => {
        if (!userId) {
            console.warn('Cannot toggle theme: No user ID available.');
            return;
        }
        const newMode = !isDarkMode;
        setIsDarkMode(newMode);
        try {
            const themeKey = `${THEME_STORAGE_KEY_PREFIX}${userId}`;
            await AsyncStorage.setItem(themeKey, JSON.stringify(newMode));
        } catch (error) {
            console.error('Failed to save theme to AsyncStorage:', error);
        }
    };

    return (
        <ThemeContext.Provider value={{ isDarkMode, toggleTheme, currentTheme: isDarkMode ? 'dark' : 'light', isLoadingTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};
