import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    RefreshControl,
    SafeAreaView,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuth } from '../Auth/authcontext';

interface Transaction {
  orderId: string;
  userId: string;
  userName: string;
  totalAmount: number | string;
  status: string;
  mealType?: string;
  estimatedDeliveryTime?: string | null;
  cartItems: {
    _id: string;
    name: string;
    price: number;
    quantity: number;
    imageUrl?: string;
    category?: string;
  }[];
  transactionDate: string;
}

const TransactionHistory = () => {
  const { userId, isLoadingAuth } = useAuth();
  const router = useRouter();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [now, setNow] = useState(new Date());

  // Keep "now" updating every minute
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  // Fetch history from backend
  const fetchHistory = async () => {
    if (!userId) return;

    try {
      const response = await fetch(`http://10.0.2.2:8000/api/order`);
      const data: Transaction[] = await response.json();

      const userTransactions = data.filter((t) => t.userId === userId);

      if (userTransactions.length > 0) {
        const sortedTransactions = userTransactions.sort(
          (a, b) =>
            new Date(b.transactionDate).getTime() -
            new Date(a.transactionDate).getTime()
        );
        setTransactions(sortedTransactions);
      } else {
        setTransactions([]);
      }
    } catch (error) {
      console.error('Error fetching transaction history:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [userId]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchHistory();
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
      case 'delivered':
        return '#10B981';
      case 'pending':
      case 'processing':
        return '#F59E0B';
      case 'preparing':
      case 'cooking':
        return '#3B82F6';
      case 'out for delivery':
        return '#8B5CF6';
      case 'cancelled':
        return '#EF4444';
      default:
        return '#6B7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
      case 'delivered':
        return 'checkmark-circle';
      case 'pending':
        return 'time';
      case 'processing':
      case 'preparing':
      case 'cooking':
        return 'restaurant';
      case 'out for delivery':
        return 'bicycle';
      case 'cancelled':
        return 'close-circle';
      default:
        return 'information-circle';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return `Today, ${date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit', 
        hour12: true 
      })}`;
    } else if (date.toDateString() === yesterday.toDateString()) {
      return `Yesterday, ${date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit', 
        hour12: true 
      })}`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    }
  };

  if (isLoadingAuth || loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#1F2937" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Transaction History</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text style={styles.loadingText}>Loading your orders...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order History</Text>
        <View style={styles.headerRight}>
          <Text style={styles.orderCount}>
            {transactions.length} {transactions.length === 1 ? 'order' : 'orders'}
          </Text>
        </View>
      </View>

      {transactions.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIconContainer}>
            <Ionicons name="receipt-outline" size={64} color="#9CA3AF" />
          </View>
          <Text style={styles.emptyTitle}>No orders yet</Text>
          <Text style={styles.emptySubtitle}>
            Your order history will appear here once you make your first purchase
          </Text>
          <TouchableOpacity 
            style={styles.exploreButton}
            onPress={() => router.push('/menu' as any)}
          >
            <Text style={styles.exploreButtonText}>Explore Menu</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={transactions}
          keyExtractor={(item) => item.orderId}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#3B82F6']}
              tintColor="#3B82F6"
            />
          }
          renderItem={({ item, index }) => {
            const total = item.totalAmount ? Number(item.totalAmount) : 0;
            const statusColor = getStatusColor(item.status);
            const statusIcon = getStatusIcon(item.status);

            // Progress Bar Logic - Fixed for ISO datetime
            let progress = 0;
            let isDelivered = false;
            let displayTime = '';

            if (item.estimatedDeliveryTime) {
              // Parse the ISO datetime directly
              const orderTime = new Date(item.transactionDate);
              const eta = new Date(item.estimatedDeliveryTime); // This is already a full datetime
              
              // Format for display
              displayTime = eta.toLocaleTimeString('en-US', { 
                hour: 'numeric', 
                minute: '2-digit', 
                hour12: true 
              });

              const totalMs = eta.getTime() - orderTime.getTime();
              const currentTime = new Date();
              const elapsedMs = currentTime.getTime() - orderTime.getTime();
              
              progress = Math.min(1, Math.max(0, elapsedMs / totalMs));
              isDelivered = progress >= 1 || currentTime.getTime() >= eta.getTime();
            }

            return (
              <View style={[styles.transactionCard, index === 0 && styles.firstCard]}>
                {/* Header */}
                <View style={styles.cardHeader}>
                  <View style={styles.orderInfo}>
                    <Text style={styles.orderId}>Order #{item.orderId.slice(-6)}</Text>
                    <Text style={styles.orderDate}>{formatDate(item.transactionDate)}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: `${statusColor}15` }]}>
                    <Ionicons name={statusIcon as any} size={14} color={statusColor} />
                    <Text style={[styles.statusText, { color: statusColor }]}>
                      {item.status}
                    </Text>
                  </View>
                </View>

                {/* Meal Type */}
                {item.mealType && (
                  <View style={styles.mealTypeContainer}>
                    <Ionicons name="time" size={14} color="#6B7280" />
                    <Text style={styles.mealType}>{item.mealType} Meal</Text>
                  </View>
                )}

                {/* Progress Bar */}
                {item.estimatedDeliveryTime && (
                  <View style={styles.progressContainer}>
                    <View style={styles.progressHeader}>
                      <Text style={styles.progressLabel}>
                        {isDelivered ? 'Delivered' : 'Estimated Delivery'}
                      </Text>
                      <Text style={[styles.progressTime, isDelivered && { color: '#10B981' }]}>
                        {displayTime}
                      </Text>
                    </View>
                    <View style={styles.progressBar}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${progress * 100}%`,
                            backgroundColor: isDelivered ? '#10B981' : '#3B82F6',
                          },
                        ]}
                      />
                    </View>
                  </View>
                )}

                {/* Items */}
                <View style={styles.itemsContainer}>
                  <Text style={styles.itemsHeader}>
                    {item.cartItems.length} {item.cartItems.length === 1 ? 'Item' : 'Items'}
                  </Text>
                  {item.cartItems.slice(0, 3).map((ci, itemIndex) => (
                    <View key={ci._id} style={styles.orderItem}>
                      <View style={styles.itemImageContainer}>
                        {ci.imageUrl ? (
                          <Image
                            source={{ uri: ci.imageUrl }}
                            style={styles.itemImage}
                            resizeMode="cover"
                          />
                        ) : (
                          <View style={styles.placeholderImage}>
                            <Ionicons name="image" size={20} color="#9CA3AF" />
                          </View>
                        )}
                      </View>
                      <View style={styles.itemDetails}>
                        <Text style={styles.itemName} numberOfLines={1}>
                          {ci.name}
                        </Text>
                        <View style={styles.itemMeta}>
                          <Text style={styles.itemQuantity}>Qty {ci.quantity}</Text>
                          <Text style={styles.itemPrice}>
                            ₱{(ci.price * ci.quantity).toFixed(2)}
                          </Text>
                        </View>
                      </View>
                    </View>
                  ))}
                  {item.cartItems.length > 3 && (
                    <Text style={styles.moreItems}>
                      +{item.cartItems.length - 3} more items
                    </Text>
                  )}
                </View>

                {/* Total */}
                <View style={styles.totalContainer}>
                  <Text style={styles.totalLabel}>Total Amount</Text>
                  <Text style={styles.totalAmount}>₱{total.toFixed(2)}</Text>
                </View>

                {/* Action Buttons */}
                <View style={styles.actionButtons}>
                  <TouchableOpacity style={styles.secondaryButton}>
                    <Ionicons name="receipt-outline" size={16} color="#6B7280" />
                    <Text style={styles.secondaryButtonText}>View Receipt</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.primaryButton}>
                    <Ionicons name="refresh" size={16} color="#FFFFFF" />
                    <Text style={styles.primaryButtonText}>Reorder</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
};

const styles = {
  safeArea: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  backButton: {
    padding: 8,
    marginTop: 20,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#1F2937',
    flex: 1,
    textAlign: 'center' as const,
  },
  headerRight: {
    width: 40,
    alignItems: 'flex-end' as const,
  },
  orderCount: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500' as const,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center' as const,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600' as const,
    color: '#1F2937',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center' as const,
    lineHeight: 20,
    marginBottom: 32,
  },
  exploreButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  exploreButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600' as const,
  },
  listContainer: {
    padding: 16,
  },
  transactionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  firstCard: {
    marginTop: 0,
  },
  cardHeader: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'flex-start' as const,
    marginBottom: 16,
  },
  orderInfo: {
    flex: 1,
  },
  orderId: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#1F2937',
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 13,
    color: '#6B7280',
  },
  statusBadge: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 16,
    marginLeft: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600' as const,
    marginLeft: 4,
    textTransform: 'capitalize' as const,
  },
  mealTypeContainer: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    marginBottom: 16,
  },
  mealType: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 6,
  },
  progressContainer: {
    marginBottom: 20,
  },
  progressHeader: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500' as const,
  },
  progressTime: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '600' as const,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    overflow: 'hidden' as const,
  },
  progressFill: {
    height: 6,
    borderRadius: 3,
  },
  itemsContainer: {
    marginBottom: 20,
  },
  itemsHeader: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#1F2937',
    marginBottom: 12,
  },
  orderItem: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    marginBottom: 12,
  },
  itemImageContainer: {
    marginRight: 12,
  },
  itemImage: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },
  placeholderImage: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#1F2937',
    marginBottom: 4,
  },
  itemMeta: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
  },
  itemQuantity: {
    fontSize: 12,
    color: '#6B7280',
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#1F2937',
  },
  moreItems: {
    fontSize: 12,
    color: '#6B7280',
    fontStyle: 'italic' as const,
    textAlign: 'center' as const,
    marginTop: 8,
  },
  totalContainer: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    marginBottom: 20,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '500' as const,
    color: '#1F2937',
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#1F2937',
  },
  actionButtons: {
    flexDirection: 'row' as const,
    gap: 12,
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6B7280',
    marginLeft: 6,
  },
  primaryButton: {
    flex: 1,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#3B82F6',
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#FFFFFF',
    marginLeft: 6,
  },
};

export default TransactionHistory;