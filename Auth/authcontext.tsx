import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from 'react';
import { Alert } from 'react-native';
import { deleteAccount as apiDeleteAccount } from '../src/api'; // <-- import your API function

interface AuthContextType {
    userId: string | null;
    isLoggedIn: boolean;
    isLoadingAuth: boolean;
    userEmail: string | null;
    userName: string | null;
    userStudentNo: string | null;
    userToken: string | null;
    login: (id: string, email: string, username: string, studentNo: string, token?: string) => Promise<void>;
    logout: () => Promise<void>;
    deleteAccount: () => Promise<void>; // <-- NEW
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_ID_KEY = 'user_id';
const USER_TOKEN_KEY = 'user_token';
const USER_EMAIL_KEY = 'user_email';
const USER_USERNAME_KEY = 'user_username';
const USER_STUDENTNO_KEY = 'user_studentno';

interface AuthProviderProps {
    children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [userId, setUserId] = useState<string | null>(null);
    const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
    const [isLoadingAuth, setIsLoadingAuth] = useState<boolean>(true);
    const [userEmail, setUserEmail] = useState<string | null>(null);
    const [userName, setUserName] = useState<string | null>(null);
    const [userStudentNo, setUserStudentNo] = useState<string | null>(null);
    const [userToken, setUserToken] = useState<string | null>(null);

    const loadAuthState = useCallback(async () => {
        try {
            const [storedUserId, storedEmail, storedUsername, storedStudentNo, storedToken] = await AsyncStorage.multiGet([
                USER_ID_KEY,
                USER_EMAIL_KEY,
                USER_USERNAME_KEY,
                USER_STUDENTNO_KEY,
                USER_TOKEN_KEY,
            ]).then(results => results.map(r => r[1]));

            if (storedUserId) {
                setUserId(storedUserId);
                setIsLoggedIn(true);
                setUserEmail(storedEmail);
                setUserName(storedUsername);
                setUserStudentNo(storedStudentNo);
                setUserToken(storedToken);
                console.log('AuthContext: Session restored.', storedUserId);
            } else {
                setUserId(null);
                setIsLoggedIn(false);
                setUserEmail(null);
                setUserName(null);
                setUserStudentNo(null);
                setUserToken(null);
                console.log('AuthContext: No session found.');
            }
        } catch (error) {
            console.error('AuthContext: Failed to load auth state:', error);
            Alert.alert('Authentication Error', 'Could not load your session. Please log in again.');
            setUserId(null);
            setIsLoggedIn(false);
            setUserEmail(null);
            setUserName(null);
            setUserStudentNo(null);
            setUserToken(null);
        } finally {
            setIsLoadingAuth(false);
        }
    }, []);

    useEffect(() => {
        loadAuthState();
    }, [loadAuthState]);

    const login = useCallback(
        async (id: string, email: string, username: string, studentNo: string, token?: string) => {
            try {
                await AsyncStorage.multiSet([
                    [USER_ID_KEY, id],
                    [USER_EMAIL_KEY, email],
                    [USER_USERNAME_KEY, username],
                    [USER_STUDENTNO_KEY, studentNo],
                    token ? [USER_TOKEN_KEY, token] : [],
                ].filter(Boolean) as [string, string][]);

                setUserId(id);
                setIsLoggedIn(true);
                setUserEmail(email);
                setUserName(username);
                setUserStudentNo(studentNo);
                if (token) setUserToken(token);
                Alert.alert('Success', 'You have been logged in!');
                console.log('AuthContext: User logged in, ID saved.', id);
            } catch (error) {
                console.error('AuthContext: Failed to log in:', error);
                Alert.alert('Error', 'Failed to log in. Please try again.');
                setUserId(null);
                setIsLoggedIn(false);
                setUserEmail(null);
                setUserName(null);
                setUserStudentNo(null);
                setUserToken(null);
            }
        },
        []
    );

    const logout = useCallback(async () => {
        try {
            await AsyncStorage.multiRemove([USER_ID_KEY, USER_TOKEN_KEY, USER_EMAIL_KEY, USER_USERNAME_KEY, USER_STUDENTNO_KEY]);
            setUserId(null);
            setIsLoggedIn(false);
            setUserEmail(null);
            setUserName(null);
            setUserStudentNo(null);
            setUserToken(null);
            Alert.alert('Logged Out', 'You have been successfully logged out.');
            console.log('AuthContext: User logged out.');
        } catch (error) {
            console.error('AuthContext: Failed to log out:', error);
            Alert.alert('Error', 'Failed to log out. Please try again.');
        }
    }, []);

    // ----------------------------
    // DELETE ACCOUNT
    // ----------------------------
    const deleteAccount = useCallback(async () => {
        if (!userToken || !userStudentNo) {
            Alert.alert('Error', 'No active session found.');
            return;
        }

        try {
            await apiDeleteAccount(userToken, userStudentNo);
            console.log('AuthContext: Account deleted on backend.');

            // Clear all local session data
            await AsyncStorage.multiRemove([USER_ID_KEY, USER_TOKEN_KEY, USER_EMAIL_KEY, USER_USERNAME_KEY, USER_STUDENTNO_KEY]);
            setUserId(null);
            setIsLoggedIn(false);
            setUserEmail(null);
            setUserName(null);
            setUserStudentNo(null);
            setUserToken(null);
            Alert.alert('Account Deleted', 'Your account has been permanently deleted.');
        } catch (error: any) {
            console.error('AuthContext: Failed to delete account:', error);
            Alert.alert('Error', error.message || 'Failed to delete account.');
        }
    }, [userToken, userStudentNo]);

    const contextValue = useMemo(
        () => ({
            userId,
            isLoggedIn,
            isLoadingAuth,
            userEmail,
            userName,
            userStudentNo,
            userToken,
            login,
            logout,
            deleteAccount,
        }),
        [userId, isLoggedIn, isLoadingAuth, userEmail, userName, userStudentNo, userToken, login, logout, deleteAccount]
    );

    return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
    return context;
};
