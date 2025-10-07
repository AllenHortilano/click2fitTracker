import { StyleSheet } from 'react-native';

// --- Light Theme ---
// The light theme uses soft, inviting colors with subtle shadows for a clean, modern feel.
const lightTheme = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#f5f5f5', // A slightly softer off-white background
    },
    container: {
        paddingHorizontal: 20, // Increased horizontal padding for more space
        paddingBottom: 25,
    },
    loaderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
    },
    loadingText: {
        marginTop: 15, // Increased margin for better separation
        fontSize: 16,
        color: '#555', // A darker, more readable gray
    },
    loginButton: {
        marginTop: 25, // Increased margin
        backgroundColor: '#007AFF',
        paddingVertical: 14, // Slightly larger button
        paddingHorizontal: 30,
        borderRadius: 12, // More rounded corners
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 5,
    },
    loginButtonText: {
        color: '#fff',
        fontSize: 17,
        fontWeight: 'bold',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        paddingTop: 40, // Ensure header is below the status bar
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    headerTitle: {
        fontSize: 26, // Slightly larger title
        fontWeight: 'bold',
        color: '#333',
    },
    headerIcons: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    chatIconContainer: {
        marginRight: 20, // Increased space between icons
    },
    cartIconContainer: {
        position: 'relative',
    },
    cartIcon: {
        fontSize: 30, // Larger icon
        marginRight: 0,
    },
    cartBadge: {
        backgroundColor: 'red',
        borderRadius: 10,
        width: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        position: 'absolute',
        top: -5,
        right: -5,
    },
    cartBadgeText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    searchContainer: {
        padding: 20,
        backgroundColor: '#fff',
        // Combined with header for a seamless look
    },
    searchInput: {
        height: 50, // Taller search bar
        borderColor: '#ddd',
        borderWidth: 1,
        borderRadius: 25,
        paddingHorizontal: 20,
        fontSize: 16,
        backgroundColor: '#f9f9f9', // Lighter input background
        color: '#333',
    },
    messageContainer: {
        backgroundColor: '#e6f4ea', // Lighter green for message
        padding: 12,
        marginHorizontal: 20,
        borderRadius: 10,
        marginTop: 25,
        alignItems: 'center',
    },
    messageText: {
        color: '#2d6a4f', // Darker green for text
        fontSize: 15,
        fontWeight: 'bold',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    errorText: {
        fontSize: 16,
        color: '#e53e3e',
        textAlign: 'center',
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16, // More rounded card corners
        marginVertical: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 }, // More pronounced shadow
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 8,
        overflow: 'hidden',
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 18,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    name: {
        fontSize: 19,
        fontWeight: 'bold',
        color: '#333',
        flexShrink: 1,
        marginRight: 10,
    },
    calories: {
        fontSize: 17,
        color: '#666',
        fontWeight: '500',
    },
    mealImage: {
        width: '100%',
        height: 200, // Taller image
    },
    description: {
        fontSize: 15,
        color: '#555',
        padding: 18,
        lineHeight: 22,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 18,
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
    },
    price: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#007AFF',
    },
    addMealButton: {
        backgroundColor: '#28a745',
        paddingVertical: 10,
        paddingHorizontal: 25,
        borderRadius: 25,
    },
    addMealButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    emptyListContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 50,
    },
    emptyListText: {
        fontSize: 16,
        color: '#666',
    },
    centeredView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.6)', // Darker overlay
    },
    modalView: {
        margin: 20,
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 35,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 }, // More pronounced modal shadow
        shadowOpacity: 0.2,
        shadowRadius: 12,
        elevation: 10,
        width: '90%',
        maxHeight: '80%',
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 15,
        color: '#333',
    },
    modalMealImage: {
        width: '100%',
        height: 180, // Taller modal image
        borderRadius: 12,
        marginBottom: 15,
    },
    modalText: {
        marginBottom: 10,
        fontSize: 16,
        textAlign: 'center',
        color: '#555',
    },
    modalLabel: {
        fontWeight: 'bold',
        color: '#333',
    },
    modalButtonContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        marginTop: 20,
        width: '100%',
    },
    button: {
        borderRadius: 25, // More rounded buttons
        padding: 14,
        elevation: 2,
        marginHorizontal: 8,
        marginBottom: 10,
        minWidth: 130,
        alignItems: 'center',
    },
    buttonAdd: {
        backgroundColor: '#28a745',
    },
    buttonProceed: {
        backgroundColor: '#007AFF',
    },
    buttonCancel: {
        backgroundColor: '#dc3545',
    },
    textStyle: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
        fontSize: 16,
    },
    cartItemsScroll: {
        maxHeight: 200,
        width: '100%',
        marginBottom: 15,
    },
    cartItemRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        paddingHorizontal: 5,
    },
    cartItemName: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#333',
        flexShrink: 1,
        marginRight: 10,
    },
    cartItemDetails: {
        fontSize: 15,
        color: '#666',
    },
    quantityButton: {
        backgroundColor: '#007AFF',
        width: 26,
        height: 26,
        borderRadius: 13,
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: 5,
    },
    quantityButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        lineHeight: 20,
    },
    cartSummaryTotals: {
        width: '100%',
        alignItems: 'flex-end',
        marginTop: 15,
        borderTopWidth: 1,
        borderTopColor: '#eee',
        paddingTop: 10,
    },
    cartSummaryText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 5,
    },
    closeButton: {
        marginTop: 20,
    },
    cartItemImage: {
        width: 60,
        height: 60,
        borderRadius: 8,
        marginRight: 10,
    },
});

// --- Dark Theme ---
// The dark theme uses a deep, rich palette with elevated shadows for a premium feel.
const darkTheme = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#171923', // A darker, more elegant background
    },
    container: {
        paddingHorizontal: 20,
        paddingBottom: 25,
    },
    loaderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#171923',
    },
    loadingText: {
        marginTop: 15,
        fontSize: 16,
        color: '#a0aec0',
    },
    loginButton: {
        marginTop: 25,
        backgroundColor: '#4299e1',
        paddingVertical: 14,
        paddingHorizontal: 30,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 5,
    },
    loginButtonText: {
        color: '#fff',
        fontSize: 17,
        fontWeight: 'bold',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        paddingTop: 40,
        backgroundColor: '#2d3748',
        borderBottomWidth: 1,
        borderBottomColor: '#4a5568',
    },
    headerTitle: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#e2e8f0',
        top: 0,
    },
    headerIcons: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    chatIconContainer: {
        marginRight: 20,
    },
    cartIconContainer: {
        position: 'relative',
        top: 0,
    },
    cartIcon: {
        fontSize: 30,
        marginRight: 0,
    },
    cartBadge: {
        backgroundColor: '#e53e3e',
        borderRadius: 10,
        width: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        position: 'absolute',
        top: -5,
        right: -5,
    },
    cartBadgeText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    searchContainer: {
        padding: 20,
        backgroundColor: '#2d3748',
    },
    searchInput: {
        height: 50,
        borderColor: '#4a5568',
        borderWidth: 1,
        borderRadius: 25,
        paddingHorizontal: 20,
        fontSize: 16,
        backgroundColor: '#4a5568',
        color: '#e2e8f0',
    },
    messageContainer: {
        backgroundColor: '#2f855a',
        padding: 12,
        marginHorizontal: 20,
        borderRadius: 10,
        marginTop: 25,
        alignItems: 'center',
    },
    messageText: {
        color: '#c6f6d5',
        fontSize: 15,
        fontWeight: 'bold',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    errorText: {
        fontSize: 16,
        color: '#fc8181',
        textAlign: 'center',
    },
    card: {
        backgroundColor: '#2d3748',
        borderRadius: 16,
        marginVertical: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 8,
        overflow: 'hidden',
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 18,
        borderBottomWidth: 1,
        borderBottomColor: '#4a5568',
    },
    name: {
        fontSize: 19,
        fontWeight: 'bold',
        color: '#e2e8f0',
        flexShrink: 1,
        marginRight: 10,
    },
    calories: {
        fontSize: 17,
        color: '#a0aec0',
        fontWeight: '500',
    },
    mealImage: {
        width: '100%',
        height: 200,
    },
    description: {
        fontSize: 15,
        color: '#cbd5e0',
        padding: 18,
        lineHeight: 22,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 18,
        borderTopWidth: 1,
        borderTopColor: '#4a5568',
    },
    price: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#63b3ed',
    },
    addMealButton: {
        backgroundColor: '#48bb78',
        paddingVertical: 10,
        paddingHorizontal: 25,
        borderRadius: 25,
    },
    addMealButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    emptyListContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 50,
    },
    emptyListText: {
        fontSize: 16,
        color: '#a0aec0',
    },
    centeredView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
    },
    modalView: {
        margin: 20,
        backgroundColor: '#2d3748',
        borderRadius: 20,
        padding: 35,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 10,
        width: '90%',
        maxHeight: '80%',
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 15,
        color: '#e2e8f0',
    },
    modalMealImage: {
        width: '100%',
        height: 180,
        borderRadius: 12,
        marginBottom: 15,
    },
    modalText: {
        marginBottom: 10,
        fontSize: 16,
        textAlign: 'center',
        color: '#cbd5e0',
    },
    modalLabel: {
        fontWeight: 'bold',
        color: '#e2e8f0',
    },
    modalButtonContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        marginTop: 20,
        width: '100%',
    },
    button: {
        borderRadius: 25,
        padding: 14,
        elevation: 2,
        marginHorizontal: 8,
        marginBottom: 10,
        minWidth: 130,
        alignItems: 'center',
    },
    buttonAdd: {
        backgroundColor: '#48bb78',
    },
    buttonProceed: {
        backgroundColor: '#4299e1',
    },
    buttonCancel: {
        backgroundColor: '#e53e3e',
    },
    textStyle: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
        fontSize: 16,
    },
    cartItemsScroll: {
        maxHeight: 200,
        width: '100%',
        marginBottom: 15,
    },
    cartItemRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#4a5568',
        paddingHorizontal: 5,
    },
    cartItemName: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#e2e8f0',
        flexShrink: 1,
        marginRight: 10,
    },
    cartItemDetails: {
        fontSize: 15,
        color: '#a0aec0',
    },
    quantityButton: {
        backgroundColor: '#4299e1',
        width: 26,
        height: 26,
        borderRadius: 13,
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: 5,
    },
    quantityButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        lineHeight: 20,
    },
    cartSummaryTotals: {
        width: '100%',
        alignItems: 'flex-end',
        marginTop: 15,
        borderTopWidth: 1,
        borderTopColor: '#4a5568',
        paddingTop: 10,
    },
    cartSummaryText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#e2e8f0',
        marginBottom: 5,
    },
    closeButton: {
        marginTop: 20,
    },
    cartItemImage: {
        width: 60,
        height: 60,
        borderRadius: 8,
        marginRight: 10,
    },
});

export const getStyles = (isDarkMode: boolean) => {
    return isDarkMode ? darkTheme : lightTheme;
};
