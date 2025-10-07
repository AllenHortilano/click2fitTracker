// app/payment.tsx
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    SafeAreaView,
    ScrollView,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

// Import useAuth hook from your AuthContext
import { useAuth } from '../Auth/authcontext';
// Import the separated styles
import { paymentStyles } from './styles/payment';

// Corrected: Use _id to match your Meal type from MealsScreen
interface CartItem {
    _id: string; // Changed from 'id' to '_id'
    name: string;
    calories: number;
    price: number;
    imageUrl?: string; 
    category?: string; 
    quantity: number;
}
interface AppNotification {
    id: string;
    // UPDATED: Now includes 'order_cancellation'
    type: 'payment' | 'calorie_update' | 'general' | 'order_cancellation';
    message: string;
    date: string;
    read: boolean;
    mealType?: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks'; // Added mealType as optional
}
interface MealEntry {
    id: string;
    name: string;
    calories: number;
    type: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks'; 
    timestamp: string; //
}

// Base key for cart storage (should match MealsScreen)
const BASE_CART_STORAGE_KEY = 'user_canteen_cart';
const DELIVERY_FEE = 15.00; // Define your delivery fee
const ADMIN_WEB_PAYMENT_API_URL = 'http://10.0.2.2:8000/api/order/process-payment';
const API_BASE = 'http://10.0.2.2:8000'; // Added API base URL to load images

const PaymentScreen = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { userId, userName, isLoadingAuth } = useAuth();

    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [totalPrice, setTotalPrice] = useState<string>('0.00');
    const [totalCalories, setTotalCalories] = useState<string>('0');
    const [selectedMealType, setSelectedMealType] = useState<AppNotification['mealType'] | null>(null);
    const [roomNumber, setRoomNumber] = useState<string>('');
    const [isDelivery, setIsDelivery] = useState<boolean>(false);
    const [isProcessingPayment, setIsProcessingPayment] = useState<boolean>(false); // New state for loading indicator
    const [estimatedDeliveryTime, setEstimatedDeliveryTime] = useState<string | null>(null);

    const mealTypes: AppNotification['mealType'][] = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

    useEffect(() => {
        const {
            cartItems: rawCartItems,
            totalPrice: rawTotalPrice,
            totalCalories: rawTotalCalories,
        } = params;

        let newCartItems: CartItem[] = [];
        let newTotalPrice: string = '0.00';
        let newTotalCalories: string = '0';

        if (rawCartItems && typeof rawCartItems === 'string') {
            try {
                // Correctly parse the JSON string of cart items
                newCartItems = JSON.parse(rawCartItems);
                
                // IMPORTANT FIX: No need to prepend API_BASE here.
                // The MealsScreen already passed a complete URL.
                // We just ensure a placeholder is used if the URL is empty.
                newCartItems = newCartItems.map(item => {
                    const fullImageUrl = item.imageUrl || 'https://via.placeholder.com/50';
                    console.log('Final Image URL:', fullImageUrl); 
                    return {
                        ...item,
                        imageUrl: fullImageUrl,
                    };
                });
            } catch (error) {
                console.error('Failed to parse cart items:', error);
                Alert.alert('Error', 'Failed to load order details. Please try again.');
            }
        }

        if (rawTotalPrice && typeof rawTotalPrice === 'string') {
            newTotalPrice = rawTotalPrice;
        }

        if (rawTotalCalories && typeof rawTotalCalories === 'string') {
            newTotalCalories = rawTotalCalories;
        }

        if (JSON.stringify(newCartItems) !== JSON.stringify(cartItems)) {
            setCartItems(newCartItems);
        }
        if (newTotalPrice !== totalPrice) {
            setTotalPrice(newTotalPrice);
        }
        if (newTotalCalories !== totalCalories) {
            setTotalCalories(newTotalCalories);
        }
    }, [params, cartItems, totalPrice, totalCalories]);

    // Calculate final total amount including delivery fee if applicable
    const calculateFinalTotal = () => {
        let finalAmount = parseFloat(totalPrice);
        if (isDelivery) {
            finalAmount += DELIVERY_FEE;
        }
        return finalAmount.toFixed(2);
    };

    // UPDATED: Get estimated delivery time as display string (for UI preview only)
    const getEstimatedDeliveryTimeDisplay = () => {
        const now = new Date();
        // Backend calculates 30 minutes from order time
        const deliveryMinutes = 30; 
        const deliveryTime = new Date(now.getTime() + deliveryMinutes * 60000);
        
        const hours = deliveryTime.getHours();
        const minutes = deliveryTime.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const formattedHours = hours % 12 === 0 ? 12 : hours % 12;
        const formattedMinutes = minutes < 10 ? '0' + minutes : minutes;

        return `${formattedHours}:${formattedMinutes} ${ampm}`;
    };

    // Update estimated delivery time whenever delivery option changes
    useEffect(() => {
        if (isDelivery) {
            setEstimatedDeliveryTime(getEstimatedDeliveryTimeDisplay());
        } else {
            setEstimatedDeliveryTime(null);
        }
    }, [isDelivery]);

    const handlePaymentConfirmation = async () => {
        if (!userId) {
            Alert.alert('Login Required', 'Please log in to complete your purchase.');
            router.replace('/login');
            return;
        }

        if (isDelivery && !roomNumber.trim()) {
            Alert.alert('Room Number Required', 'Please enter your room number for delivery.');
            return;
        }

        if (parseFloat(totalCalories) > 0 && !selectedMealType) {
            Alert.alert(
                'Meal Type Required',
                'Please select a meal type (Breakfast, Lunch, Dinner, or Snacks) for your calorie intake.'
            );
            return;
        }

        const numericTotalCalories = parseFloat(totalCalories);
        const finalTotalAmount = calculateFinalTotal();

        // Construct the alert message
        const deliveryMessage = estimatedDeliveryTime && isDelivery
            ? `\n\nYour order will be delivered to Room ${roomNumber.trim()} by approximately ${estimatedDeliveryTime}.`
            : '';

        Alert.alert(
            'Confirm Payment',
            `You are about to pay ₱${finalTotalAmount}. Confirm purchase?` + deliveryMessage,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Confirm',
                    onPress: async () => {
                        setIsProcessingPayment(true); // Show loading indicator

                        try {
                            // Prepare data to send to the admin web API
                            const paymentData = {
                                userId: userId,
                                userName: userName,
                                cartItems: cartItems.map(item => ({
                                    _id: item._id, // Ensure _id is passed for cart items
                                    name: item.name,
                                    price: item.price,
                                    quantity: item.quantity,
                                    imageUrl: item.imageUrl, // Include imageUrl if needed on backend
                                    category: item.category, // Include category if needed on backend
                                    // FIX: Add the calories field here to match backend schema
                                    calories: item.calories,
                                })),
                                subtotal: parseFloat(totalPrice).toFixed(2),
                                additionalFee: isDelivery ? DELIVERY_FEE.toFixed(2) : '0.00',
                                totalAmount: finalTotalAmount,
                                totalCaloriesConsumed: numericTotalCalories,
                                mealType: selectedMealType,
                                isDelivery: isDelivery,
                                roomNumber: isDelivery ? roomNumber.trim() : null,
                                // REMOVED: Don't send estimatedDeliveryTime - let backend calculate it
                                // estimatedDeliveryTime: estimatedTime,
                            };

                            console.log('Sending payment data to admin web:', paymentData);

                            // --- Send request to admin web API ---
                            const response = await fetch(ADMIN_WEB_PAYMENT_API_URL, {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    // Add any authentication headers if your API requires them (e.g., 'Authorization': `Bearer ${userToken}`)
                                },
                                body: JSON.stringify(paymentData),
                            });

                            if (!response.ok) {
                                // If the server responds with an error status (e.g., 400, 500)
                                const errorData = await response.json();
                                throw new Error(errorData.message || 'Payment processing failed on server.');
                            }

                            // Assuming the admin web API responds with a successful order ID
                            const responseData = await response.json();
                            console.log('Admin web payment response:', responseData);

                            // --- IMPORTANT CHANGE: Do NOT update calories here immediately ---
                            // The backend will manage the approval and the HomeScreen will poll for updates.

                            // Clear the cart locally immediately
                            const userCartKey = `${BASE_CART_STORAGE_KEY}_${userId}`;
                            await AsyncStorage.removeItem(userCartKey);
                            console.log('Cart cleared for user:', userId);

                            // Add a pending notification to inform the user
                            const notificationsKey = `${userId}_notifications`;
                            const storedNotifications = await AsyncStorage.getItem(notificationsKey);
                            let notifications: AppNotification[] = storedNotifications
                                ? JSON.parse(storedNotifications)
                                : [];

                            const newNotification: AppNotification = {
                                id: Date.now().toString(),
                                type: 'payment',
                                message: `Your order of ₱${finalTotalAmount} is awaiting admin approval. We'll notify you when it's confirmed!`,
                                date: new Date().toISOString(),
                                read: false,
                                mealType: selectedMealType || undefined,
                            };

                            notifications.unshift(newNotification);
                            await AsyncStorage.setItem(notificationsKey, JSON.stringify(notifications));
                            console.log('Pending payment notification added:', newNotification.message);

                            Alert.alert('Order Placed!', 'Your order has been sent for approval. We will notify you when it\'s confirmed and your calories are updated.');
                            
                            // MODIFICATION: Navigate to the transaction history page
                            router.replace('/TransactionHistory'); 

                        } catch (error: any) { // Use 'any' for error type if you don't have a specific error interface
                            console.error('Payment confirmation error:', error);
                            Alert.alert('Payment Failed', error.message || 'An error occurred during payment.');
                        } finally {
                            setIsProcessingPayment(false); // Hide loading indicator
                        }
                    },
                },
            ]
        );
    };

    // --- CANCELLATION LOGIC IS HANDLED BY THE ADMIN'S SCREEN, NOT HERE ---
    // Example of how an admin-facing component might call the function:
    /*
    const handleAdminCancelOrder = async (orderId: string) => {
        if (!userId) {
            Alert.alert("Error", "User not logged in.");
            return;
        }

        // Call the utility function to create the notification for the student
        await addCancelledOrderNotification(orderId, userId);
        Alert.alert('Success', 'Cancellation notification sent to the student.');
    };
    */

    if (isLoadingAuth || !userId) {
        return (
            <SafeAreaView style={paymentStyles.loadingContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
                <Text style={paymentStyles.loadingText}>Loading user data for payment...</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={paymentStyles.safeArea}>
            <View style={paymentStyles.header}>
                <TouchableOpacity onPress={() => router.back()} style={paymentStyles.backButton}>
                    <Ionicons name="arrow-back" size={28} color="#2c3e50" />
                </TouchableOpacity>
                <Text style={paymentStyles.headerTitle}>Order Confirmation</Text>
            </View>

            <ScrollView contentContainerStyle={paymentStyles.container}>
                <View style={paymentStyles.section}>
                    <Text style={paymentStyles.sectionTitle}>Your Order</Text>
                    {cartItems.length === 0 ? (
                        <Text style={paymentStyles.emptyOrderText}>No items in this order.</Text>
                    ) : (
                        <FlatList
                            data={cartItems}
                            keyExtractor={(item) => item._id}
                            renderItem={({ item }) => (
                                <View style={paymentStyles.orderItem}>
                                    <Image
                                        source={{
                                            uri: item.imageUrl
                                        }}
                                        style={paymentStyles.orderItemImage}
                                        resizeMode="cover"
                                    />
                                    <View style={paymentStyles.orderItemDetails}>
                                        <Text style={paymentStyles.orderItemName}>{item.name}</Text>
                                        <Text style={paymentStyles.orderItemQuantity}>
                                            Quantity: <Text style={{ fontWeight: 'bold' }}>{item.quantity}</Text>
                                        </Text>
                                        <Text style={paymentStyles.orderItemPrice}>
                                            ₱ {(item.price * item.quantity).toFixed(2)}
                                        </Text>
                                    </View>
                                </View>
                            )}
                            ListFooterComponent={() => (
                                <View style={paymentStyles.orderSummary}>
                                    <Text style={paymentStyles.summaryText}>
                                        Total Items:{' '}
                                        <Text style={{ fontWeight: 'bold' }}>
                                            {cartItems.reduce((sum, item) => sum + item.quantity, 0)}
                                        </Text>
                                    </Text>
                                    <Text style={paymentStyles.summaryText}>
                                        Total Calories: <Text style={{ fontWeight: 'bold' }}>{totalCalories}</Text> kcal
                                    </Text>
                                </View>
                            )}
                            scrollEnabled={false}
                        />
                    )}
                </View>

                {/* --- Delivery Option Section --- */}
                <View style={paymentStyles.section}>
                    <Text style={paymentStyles.sectionTitle}>Delivery Options</Text>
                    <View style={paymentStyles.deliveryToggleContainer}>
                        <Text style={paymentStyles.deliveryLabel}>Deliver to Room?</Text>
                        <Switch
                            onValueChange={setIsDelivery}
                            value={isDelivery}
                            trackColor={{ false: '#767577', true: '#81b0ff' }}
                            thumbColor={isDelivery ? '#f5dd4b' : '#f4f3f4'}
                        />
                    </View>

                    {isDelivery && (
                        <View style={paymentStyles.roomNumberInputContainer}>
                            <Text style={paymentStyles.roomNumberLabel}>Room Number:</Text>
                            <TextInput
                                style={paymentStyles.roomNumberInput}
                                placeholder="e.g., A-101"
                                value={roomNumber}
                                onChangeText={setRoomNumber}
                                keyboardType="default"
                                autoCapitalize="characters"
                            />
                        </View>
                    )}
                </View>
                {/* --- End Delivery Option Section --- */}

                {/* --- Meal Type Selection Section --- */}
                {parseFloat(totalCalories) > 0 && (
                    <View style={paymentStyles.section}>
                        <Text style={paymentStyles.sectionTitle}>Select Meal Type</Text>
                        <Text style={paymentStyles.mealTypeInstruction}>
                            Categorize your calorie intake:
                        </Text>
                        <View style={paymentStyles.mealTypeButtonsContainer}>
                            {mealTypes.map((type) => (
                                <TouchableOpacity
                                    key={type}
                                    style={[
                                        paymentStyles.mealTypeButton,
                                        selectedMealType === type && paymentStyles.mealTypeButtonSelected,
                                    ]}
                                    onPress={() => setSelectedMealType(type)}
                                >
                                    <Text style={[
                                        paymentStyles.mealTypeButtonText,
                                        selectedMealType === type && paymentStyles.mealTypeButtonTextSelected,
                                    ]}>
                                        {type}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                )}
                {/* --- End Meal Type Selection --- */}

                <View style={paymentStyles.section}>
                    <Text style={paymentStyles.sectionTitle}>Payment Details</Text>
                    <View style={paymentStyles.paymentDetailRow}>
                        <Text style={paymentStyles.paymentDetailLabel}>Subtotal:</Text>
                        <Text style={paymentStyles.paymentDetailValue}>₱ {parseFloat(totalPrice).toFixed(2)}</Text>
                    </View>
                    {isDelivery && (
                        <View style={paymentStyles.paymentDetailRow}>
                            <Text style={paymentStyles.paymentDetailLabel}>Additional Fee (Delivery):</Text>
                            <Text style={paymentStyles.paymentDetailValue}>₱ {DELIVERY_FEE.toFixed(2)}</Text>
                        </View>
                    )}
                    <View style={paymentStyles.paymentDetailRow}>
                        <Text style={paymentStyles.paymentDetailLabel}>Total Amount:</Text>
                        <Text style={paymentStyles.paymentTotal}>₱ {calculateFinalTotal()}</Text>
                    </View>
                    {isDelivery && estimatedDeliveryTime && (
                        <View style={paymentStyles.deliveryInfoContainer}>
                            <Ionicons name="bicycle-outline" size={20} color="#007bff" />
                            <Text style={paymentStyles.deliveryInfoText}>Estimated Delivery: {estimatedDeliveryTime}</Text>
                        </View>
                    )}
                </View>

                <TouchableOpacity
                    style={paymentStyles.confirmPaymentButton}
                    onPress={handlePaymentConfirmation}
                    disabled={isProcessingPayment} // Disable button while processing
                >
                    {isProcessingPayment ? (
                        <ActivityIndicator color="#fff" size="small" />
                    ) : (
                        <>
                            <Text style={paymentStyles.confirmPaymentButtonText}>Pay Now ₱ {calculateFinalTotal()}</Text>
                            <Ionicons name="card-outline" size={24} color="#fff" style={paymentStyles.payIcon} />
                        </>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
};

export default PaymentScreen;