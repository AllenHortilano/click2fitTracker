// app/meals.tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    Modal,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
// Import your NavigationBar component
import NavigationBar from '../navbar/NavigationBar';
// Import useAuth hook from your AuthContext
import { useAuth } from '../Auth/authcontext';
// Import useTheme hook for dark mode
import { useTheme } from '../Auth/ThemeContext';
// Import the separated styles
import { getStyles } from './styles/meals';
// --- CORRECT PATH: Import API URLs from the new config file ---
import { API_BASE, API_URL } from '../src/config';

// 🛠️  FIXED: Define the type for a Meal object using 'imageUrl'
type Meal = {
    _id: string;
    name: string;
    calories: number;
    description: string;
    price: number;
    imageUrl?: string; // ⬅️  Changed from 'image_url' to 'imageUrl'
    category?: string;
};

// Define CartItem type which extends Meal and adds quantity
interface CartItem extends Meal {
    quantity: number;
}

// Base key for cart storage (prefixed for user-specific storage)
const BASE_CART_STORAGE_KEY = 'user_canteen_cart';

export default function MealsScreen() {
    const router = useRouter();
    const { userId, isLoggedIn, isLoadingAuth } = useAuth();
    const { isDarkMode } = useTheme();

    const styles = useMemo(() => getStyles(isDarkMode), [isDarkMode]);

    const [meals, setMeals] = useState<Meal[]>([]);
    const [filteredMeals, setFilteredMeals] = useState<Meal[]>([]);
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState<string>('');

    const [selectedMealForConfirmation, setSelectedMealForConfirmation] = useState<Meal | null>(null);
    const [showCartModal, setShowCartModal] = useState<boolean>(false);

    const userCartStorageKey = userId ? `${BASE_CART_STORAGE_KEY}_${userId}` : null;

    /**
     * Helper to show temporary messages to the user.
     */
    const showTemporaryMessage = useCallback((msg: string) => {
        setMessage(msg);
        setTimeout(() => {
            setMessage(null);
        }, 2000);
    }, []);

    /**
     * Fetches meals from the backend API using fetch.
     */
    const fetchMeals = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error(`Failed to fetch meals: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();

            // 🛠️  FIXED: Map the incoming 'image_url' to 'imageUrl' to match the Meal type
            const correctedData: Meal[] = data.map((meal: any) => ({
                ...meal,
                imageUrl: meal.image_url ? `${API_BASE}${meal.image_url}` : undefined,
            }));

            setMeals(correctedData);
            setFilteredMeals(correctedData);
        } catch (err) {
            console.error('MealsScreen: Failed to fetch meals:', err);
            setError('Failed to load meals. Please check your network and ensure the server is running.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    /**
     * Loads cart items from AsyncStorage for the current user.
     */
    const loadCartItems = useCallback(async (key: string | null) => {
        if (!key) {
            setCartItems([]);
            return;
        }
        try {
            const storedCart = await AsyncStorage.getItem(key);
            if (storedCart) {
                const parsedCart: CartItem[] = JSON.parse(storedCart);
                setCartItems(parsedCart);
            } else {
                setCartItems([]);
            }
        } catch (e) {
            console.error('MealsScreen: Failed to load cart from AsyncStorage:', e);
            Alert.alert('Error', 'Failed to load your cart. Some data might be lost.');
            setCartItems([]);
        }
    }, []);

    /**
     * Saves cart items to AsyncStorage for the current user.
     */
    const saveCartItems = useCallback(async (items: CartItem[], key: string | null) => {
        if (!key || !Array.isArray(items)) {
            return;
        }
        try {
            const dataToSave = JSON.stringify(items);
            await AsyncStorage.setItem(key, dataToSave);
        } catch (e) {
            console.error('MealsScreen: Failed to save cart to AsyncStorage:', e);
            Alert.alert('Error', 'Failed to save your cart. Changes might not persist.');
        }
    }, []);

    // Effect to initially load meals (runs once on component mount)
    useEffect(() => {
        fetchMeals();
    }, [fetchMeals]);

    // Effect to handle loading/clearing cart items when userId and auth state are ready.
    useEffect(() => {
        if (!isLoadingAuth) {
            if (userId) {
                loadCartItems(userCartStorageKey);
            } else {
                setCartItems([]);
            }
        }
    }, [userId, isLoadingAuth, userCartStorageKey, loadCartItems]);

    // Effect to save cart items whenever the cartItems state changes.
    useEffect(() => {
        if (userCartStorageKey) {
            saveCartItems(cartItems, userCartStorageKey);
        }
    }, [cartItems, userCartStorageKey, saveCartItems]);

    // useFocusEffect to ensure data is fresh when the screen comes into focus
    useFocusEffect(
        useCallback(() => {
            fetchMeals();
            if (!isLoadingAuth) {
                if (userId) {
                    loadCartItems(userCartStorageKey);
                } else {
                    setCartItems([]);
                }
            }
            setSearchQuery('');
        }, [fetchMeals, loadCartItems, isLoadingAuth, userId, userCartStorageKey])
    );

    // Filter meals based on search query whenever search query or meals list changes
    useEffect(() => {
        if (searchQuery.trim() === '') {
            setFilteredMeals(meals);
        } else {
            const lowercasedQuery = searchQuery.toLowerCase();
            const filtered = meals.filter(meal =>
                meal.name.toLowerCase().includes(lowercasedQuery) ||
                meal.description.toLowerCase().includes(lowercasedQuery)
            );
            setFilteredMeals(filtered);
        }
    }, [searchQuery, meals]);

    // Handle pull-to-refresh
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setSearchQuery('');
        fetchMeals();
        if (userId) {
            loadCartItems(userCartStorageKey);
        } else {
            setCartItems([]);
        }
    }, [fetchMeals, loadCartItems, userId, userCartStorageKey]);

    /**
     * Adds a meal to the cart or increments its quantity if already present.
     */
    const addItemToCart = useCallback((meal: Meal) => {
        if (!userId) {
            Alert.alert("Login Required", "Please log in to add items to your cart.");
            return;
        }

        const existingItem = cartItems.find(item => item._id === meal._id);
        if (existingItem) {
            // If item exists, increment its quantity
            setCartItems(cartItems.map(item =>
                item._id === meal._id ? { ...item, quantity: item.quantity + 1 } : item
            ));
            showTemporaryMessage(`${meal.name} quantity updated!`);
        } else {
            // 🛠️  FIXED: Add the item to cart with the correct 'imageUrl'
            setCartItems([...cartItems, { ...meal, quantity: 1 }]);
            showTemporaryMessage(`${meal.name} added to cart!`);
        }
    }, [userId, showTemporaryMessage, cartItems]);

    // --- ADDED: Correctly implemented `decrementItemQuantity` and `incrementItemQuantity` ---
    const decrementItemQuantity = useCallback((mealId: string) => {
        setCartItems(prevItems => {
            const existingItem = prevItems.find(item => item._id === mealId);
            if (!existingItem) {
                return prevItems;
            }

            if (existingItem.quantity > 1) {
                showTemporaryMessage(`Reduced quantity of ${existingItem.name}`);
                return prevItems.map(item =>
                    item._id === mealId ? { ...item, quantity: item.quantity - 1 } : item
                );
            } else {
                showTemporaryMessage(`Removed ${existingItem.name} from cart`);
                return prevItems.filter(item => item._id !== mealId);
            }
        });
    }, [showTemporaryMessage]);

    const incrementItemQuantity = useCallback((mealId: string) => {
        setCartItems(prevItems => {
            const existingItem = prevItems.find(item => item._id === mealId);
            if (!existingItem) {
                return prevItems;
            }

            showTemporaryMessage(`Increased quantity of ${existingItem.name}`);
            return prevItems.map(item =>
                item._id === mealId ? { ...item, quantity: item.quantity + 1 } : item
            );
        });
    }, [showTemporaryMessage]);
    // --- END ADDED FUNCTIONS ---

    const handleMealPress = (meal: Meal) => {
        if (!userId) {
            Alert.alert("Login Required", "Please log in to add items to your cart.");
            return;
        }
        setSelectedMealForConfirmation(meal);
    };

    const confirmAddToCart = () => {
        if (selectedMealForConfirmation) {
            addItemToCart(selectedMealForConfirmation);
            setSelectedMealForConfirmation(null);
        }
    };

    const cancelConfirmation = () => {
        setSelectedMealForConfirmation(null);
    };

    const handleCartIconPress = () => {
        if (!userId) {
            Alert.alert("Login Required", "Please log in to view your cart.");
            return;
        }
        setShowCartModal(true);
    };

    const closeCartModal = () => {
        setShowCartModal(false);
    };

    const proceedToPayment = useCallback(() => {
        const finalCart = [...cartItems];

        if (finalCart.length === 0) {
            Alert.alert("Empty Cart", "Your cart is empty! Add items before proceeding to payment.");
            return;
        }

        const totalPrice = finalCart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const totalCalories = finalCart.reduce((sum, item) => sum + (item.calories * item.quantity), 0);
        
        setShowCartModal(false);
        setSelectedMealForConfirmation(null);

        // 🛠️  FIXED: Pass the 'finalCart' array directly, which already has the correct 'imageUrl'
        router.push({
            pathname: '/payment',
            params: {
                cartItems: JSON.stringify(finalCart),
                totalPrice: totalPrice.toFixed(2),
                totalCalories: totalCalories.toFixed(0),
            },
        });
    }, [cartItems, router]);

    const renderItem = useCallback(({ item }: { item: Meal }) => (
        <TouchableOpacity
            onPress={() => handleMealPress(item)}
            style={styles.card}
        >
            <View style={styles.headerRow}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.calories}>{item.calories} kcal</Text>
            </View>
            <Image
                // 🛠️  FIXED: Use the correct 'imageUrl' property
                source={{ uri: item.imageUrl || 'https://via.placeholder.com/150' }}
                style={styles.mealImage}
                resizeMode="cover"
            />
            <Text style={styles.description}>{item.description}</Text>
            <View style={styles.cardFooter}>
                <Text style={styles.price}>₱{item.price ? item.price.toFixed(2) : '0.00'}</Text>
                <TouchableOpacity
                    style={styles.addMealButton}
                    onPress={() => addItemToCart(item)}
                >
                    <Text style={styles.addMealButtonText}>Add</Text>
                </TouchableOpacity>
            </View>
        </TouchableOpacity>
    ), [addItemToCart, styles, handleMealPress]);

    if (isLoadingAuth || loading) {
        return (
            <SafeAreaView style={styles.loaderContainer}>
                <ActivityIndicator size="large" color={isDarkMode ? '#90cdf4' : '#007AFF'} />
                <Text style={styles.loadingText}>
                    {isLoadingAuth ? 'Checking user session...' : 'Loading meals...'}
                </Text>
            </SafeAreaView>
        );
    }

    if (!isLoggedIn) {
        return (
            <SafeAreaView style={styles.loaderContainer}>
                <Text style={styles.loadingText}>You need to be logged in to view meals.</Text>
                <TouchableOpacity
                    style={styles.loginButton}
                    onPress={() => router.replace('/login')}
                >
                    <Text style={styles.loginButtonText}>Go to Login</Text>
                </TouchableOpacity>
                <NavigationBar />
            </SafeAreaView>
        );
    }

    const cartTotalPrice = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const cartTotalCalories = cartItems.reduce((sum, item) => sum + (item.calories * item.quantity), 0);

    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Header with all icons */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Today's Menu</Text>
                <View style={styles.headerIcons}>
                    <TouchableOpacity style={styles.chatIconContainer} onPress={() => router.push('/chat')}>
                        <Ionicons name="chatbox-ellipses-outline" size={28} color={isDarkMode ? '#e2e8f0' : '#333'} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.chatIconContainer} onPress={() => router.push('/TransactionHistory')}>
                        <Ionicons name="receipt-outline" size={28} color={isDarkMode ? '#e2e8f0' : '#333'} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.cartIconContainer} onPress={handleCartIconPress}>
                        <Text style={styles.cartIcon}>🛒</Text>
                        {cartItems.length > 0 && (
                            <View style={styles.cartBadge}>
                                <Text style={styles.cartBadgeText}>{cartItems.length}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search meals..."
                    placeholderTextColor={isDarkMode ? '#a0aec0' : '#888'}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
            </View>

            {/* Temporary Message Display */}
            {message && (
                <View style={styles.messageContainer}>
                    <Text style={styles.messageText}>{message}</Text>
                </View>
            )}

            {/* Error Display or Meal List */}
            {error ? (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            ) : (
                <FlatList
                    data={filteredMeals}
                    keyExtractor={(item) => item._id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.container}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor={isDarkMode ? '#90cdf4' : '#007AFF'}
                            colors={[isDarkMode ? '#90cdf4' : '#007AFF']}
                            progressBackgroundColor={isDarkMode ? '#2d3748' : '#fff'}
                        />
                    }
                    ListEmptyComponent={() => (
                        <View style={styles.emptyListContainer}>
                            <Text style={styles.emptyListText}>No meals found matching your search.</Text>
                        </View>
                    )}
                />
            )}

            {/* Meal Confirmation Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={!!selectedMealForConfirmation}
                onRequestClose={cancelConfirmation}
            >
                <View style={styles.centeredView}>
                    <View style={styles.modalView}>
                        {selectedMealForConfirmation && (
                            <>
                                <Text style={styles.modalTitle}>Confirm Order</Text>
                                <Image
                                    // 🛠️  FIXED: Use the correct 'imageUrl' property
                                    source={{ uri: selectedMealForConfirmation.imageUrl || 'https://via.placeholder.com/150' }}
                                    style={styles.modalMealImage}
                                    resizeMode="cover"
                                />
                                <Text style={styles.modalText}>
                                    <Text style={styles.modalLabel}>Item:</Text>
                                    <Text> {selectedMealForConfirmation.name}</Text>
                                </Text>
                                <Text style={styles.modalText}>
                                    <Text style={styles.modalLabel}>Calories:</Text>
                                    <Text> {selectedMealForConfirmation.calories} kcal</Text>
                                </Text>
                                <Text style={styles.modalText}>
                                    <Text style={styles.modalLabel}>Price:</Text>
                                    <Text> ₱{selectedMealForConfirmation.price ? selectedMealForConfirmation.price.toFixed(2) : '0.00'}</Text>
                                </Text>

                                <View style={styles.modalButtonContainer}>
                                    <TouchableOpacity
                                        style={[styles.button, styles.buttonAdd]}
                                        onPress={confirmAddToCart}
                                    >
                                        <Text style={styles.textStyle}>Add to Cart</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.button, styles.buttonProceed]}
                                        onPress={proceedToPayment}
                                    >
                                        <Text style={styles.textStyle}>Proceed to Payment</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.button, styles.buttonCancel]}
                                        onPress={cancelConfirmation}
                                    >
                                        <Text style={styles.textStyle}>Cancel</Text>
                                    </TouchableOpacity>
                                </View>
                            </>
                        )}
                    </View>
                </View>
            </Modal>

            {/* Cart Summary Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={showCartModal}
                onRequestClose={closeCartModal}
            >
                <View style={styles.centeredView}>
                    <View style={styles.modalView}>
                        <Text style={styles.modalTitle}>Your Cart</Text>

                        {cartItems.length === 0 ? (
                            <Text style={styles.modalText}>Your cart is empty.</Text>
                        ) : (
                            <ScrollView style={styles.cartItemsScroll}>
                                {cartItems.map((item) => (
                                    <View key={item._id} style={styles.cartItemRow}>
                                        <Image
                                            // 🛠️  FIXED: Use the correct 'imageUrl' property
                                            source={{ uri: item.imageUrl || 'https://via.placeholder.com/50' }}
                                            style={styles.cartItemImage}
                                            resizeMode="cover"
                                        />
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.cartItemName}>{item.name}</Text>
                                            <Text style={styles.cartItemDetails}>
                                                {item.calories * item.quantity} kcal | ₱{(item.price * item.quantity).toFixed(2)}
                                            </Text>
                                        </View>
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <TouchableOpacity
                                                onPress={() => decrementItemQuantity(item._id)}
                                                style={styles.quantityButton}
                                            >
                                                <Text style={styles.quantityButtonText}>-</Text>
                                            </TouchableOpacity>
                                            <Text style={[styles.cartItemDetails, { marginHorizontal: 10 }]}>
                                                {item.quantity}
                                            </Text>
                                            <TouchableOpacity
                                                onPress={() => incrementItemQuantity(item._id)}
                                                style={styles.quantityButton}
                                            >
                                                <Text style={styles.quantityButtonText}>+</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                ))}
                            </ScrollView>
                        )}

                        {cartItems.length > 0 && (
                            <>
                                <View style={styles.cartSummaryTotals}>
                                    <Text style={styles.cartSummaryText}>Total Calories: {cartTotalCalories.toFixed(0)} kcal</Text>
                                    <Text style={styles.cartSummaryText}>Total Price: ₱{cartTotalPrice.toFixed(2)}</Text>
                                </View>

                                <View style={styles.modalButtonContainer}>
                                    <TouchableOpacity
                                        style={[styles.button, styles.buttonProceed]}
                                        onPress={proceedToPayment}
                                    >
                                        <Text style={styles.textStyle}>Proceed to Payment</Text>
                                    </TouchableOpacity>
                                </View>
                            </>
                        )}

                        <TouchableOpacity
                            style={[styles.button, styles.buttonCancel, styles.closeButton]}
                            onPress={closeCartModal}
                        >
                            <Text style={styles.textStyle}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* Navigation Bar at the bottom */}
            <NavigationBar />
        </SafeAreaView>
    );
}