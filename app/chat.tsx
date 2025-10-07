import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Stack, useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    Alert,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import io from 'socket.io-client';
import { useAuth } from '../Auth/authcontext';
import { useTheme } from '../Auth/ThemeContext';
import { API_BASE } from '../src/config';

interface Message {
    _id: string;
    text: string;
    createdAt: Date;
    user: {
        _id: string;
        name: string;
    };
}

const ChatScreen = () => {
    const { userId, userName, userStudentNo } = useAuth();
    const { isDarkMode } = useTheme();
    const router = useRouter();

    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState<string>('');
    const socketRef = useRef<any | null>(null);

    const currentUser = {
        _id: userId || 'guest_user_123',
        name: userName || 'Student',
    };

    // NEW: Function to save the "last read" timestamp
    const saveLastReadTimestamp = useCallback(async () => {
        if (!userId) {
            console.warn('Cannot save timestamp, userId is not available.');
            return;
        }
        try {
            await AsyncStorage.setItem(`lastReadTimestamp_${userId}`, Date.now().toString());
            console.log('Last read timestamp saved.');
        } catch (error) {
            console.error('Failed to save last read timestamp:', error);
        }
    }, [userId]);

    // NEW: useFocusEffect hook to trigger the save action
    useFocusEffect(
        useCallback(() => {
            saveLastReadTimestamp();
        }, [saveLastReadTimestamp])
    );

    useEffect(() => {
        if (!userStudentNo) {
            console.error('No userStudentNo found. Chat cannot be initialized.');
            return;
        }

        const newSocket = io(API_BASE);
        socketRef.current = newSocket;

        newSocket.emit('joinRoom', { studentNo: userStudentNo });

        const fetchMessages = async () => {
            try {
                const response = await axios.get(`${API_BASE}/api/chat/messages/${userStudentNo}`);
                setMessages(response.data);
            } catch (error) {
                console.error('Error fetching messages:', error);
                Alert.alert('Error', 'Could not load chat history. Please ensure the server is running and your IP address is correct.');
            }
        };
        fetchMessages();

        newSocket.on('message', (message: Message) => {
            setMessages((prevMessages) => [...prevMessages, message]);
        });

        newSocket.on('disconnect', () => {
            console.log('Socket disconnected.');
        });

        return () => {
            newSocket.disconnect();
        };
    }, [userStudentNo]);

    const handleSendMessage = () => {
        if (newMessage.trim() === '' || !socketRef.current) return;
        socketRef.current.emit('sendMessage', {
            text: newMessage,
            user: currentUser,
            room: userStudentNo,
        });
        setNewMessage('');
    };

    const dynamicStyles = StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: isDarkMode ? '#1a202c' : '#f0f2f5',
        },
        chatBox: {
            flexGrow: 1,
            justifyContent: 'flex-end',
            paddingHorizontal: 15,
            paddingVertical: 10,
        },
        messageContainer: {
            marginVertical: 5,
        },
        sentMessage: {
            alignSelf: 'flex-end',
            backgroundColor: isDarkMode ? '#4f8ef7' : '#4f8ef7',
            padding: 12,
            borderRadius: 15,
            borderBottomRightRadius: 5,
            maxWidth: '80%',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.15,
            shadowRadius: 1.5,
            elevation: 2,
        },
        receivedMessage: {
            alignSelf: 'flex-start',
            backgroundColor: isDarkMode ? '#2d3748' : '#e5e7eb',
            padding: 12,
            borderRadius: 15,
            borderBottomLeftRadius: 5,
            maxWidth: '80%',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.15,
            shadowRadius: 1.5,
            elevation: 2,
        },
        sentText: {
            color: '#fff',
            fontSize: 16,
        },
        receivedText: {
            color: isDarkMode ? '#e2e8f0' : '#333',
            fontSize: 16,
        },
        sentTimestamp: {
            textAlign: 'right',
            color: 'rgba(255, 255, 255, 0.7)',
            fontSize: 11,
            marginTop: 5,
        },
        receivedTimestamp: {
            textAlign: 'left',
            color: isDarkMode ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.4)',
            fontSize: 11,
            marginTop: 5,
        },
        senderName: {
            fontWeight: 'bold',
            color: isDarkMode ? '#a0aec0' : '#6b7280',
            marginBottom: 2,
            fontSize: 12,
        },
        inputContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            padding: 10,
            marginBottom: Platform.OS === 'ios' ? 0 : 20,
            borderTopWidth: 1,
            borderTopColor: isDarkMode ? '#4a5568' : '#e2e8f0',
            backgroundColor: isDarkMode ? '#2d3748' : '#fff',
        },
        input: {
            flex: 1,
            backgroundColor: isDarkMode ? '#4a5568' : '#f7fafc',
            borderRadius: 25,
            paddingHorizontal: 15,
            paddingVertical: 10,
            fontSize: 16,
            color: isDarkMode ? '#e2e8f0' : '#333',
            marginRight: 10,
            borderWidth: 1,
            borderColor: isDarkMode ? '#4a5568' : '#ccc',
        },
        sendButton: {
            backgroundColor: '#4f8ef7',
            borderRadius: 25,
            width: 45,
            height: 45,
            justifyContent: 'center',
            alignItems: 'center',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 3.84,
            elevation: 5,
        },
    });

    const renderMessage = ({ item }: { item: Message }) => {
        const isMyMessage = item.user._id === currentUser._id;
        const time = new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        return (
            <View style={dynamicStyles.messageContainer}>
                {!isMyMessage && <Text style={dynamicStyles.senderName}>{item.user.name}</Text>}
                <View style={isMyMessage ? dynamicStyles.sentMessage : dynamicStyles.receivedMessage}>
                    <Text style={[isMyMessage ? dynamicStyles.sentText : dynamicStyles.receivedText]}>
                        {item.text}
                    </Text>
                    <Text style={[isMyMessage ? dynamicStyles.sentTimestamp : dynamicStyles.receivedTimestamp]}>
                        {time}
                    </Text>
                </View>
            </View>
        );
    };

    return (
        <KeyboardAvoidingView
            style={dynamicStyles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={100}
        >
            <Stack.Screen
                options={{
                    title: '',
                    headerLargeTitle: false,
                    headerLeft: () => (
                        <TouchableOpacity onPress={() => router.back()} style={{ marginLeft: 5 }}>
                            <Ionicons name="arrow-back" size={30} color={isDarkMode ? '#fff' : '#000'} />
                        </TouchableOpacity>
                    ),
                }}
            />
            <FlatList
                data={messages}
                renderItem={renderMessage}
                keyExtractor={(item) => item._id}
                contentContainerStyle={dynamicStyles.chatBox}
                inverted={false}
            />
            <View style={dynamicStyles.inputContainer}>
                <TextInput
                    style={dynamicStyles.input}
                    value={newMessage}
                    onChangeText={setNewMessage}
                    placeholder="Type your message..."
                    placeholderTextColor={isDarkMode ? '#a0aec0' : '#999'}
                />
                <TouchableOpacity onPress={handleSendMessage} style={dynamicStyles.sendButton} activeOpacity={0.7}>
                    <Ionicons name="send" size={20} color="#fff" />
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
};

export default ChatScreen;