import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import GlassView from '../components/ui/GlassView';
import { auth } from '../services/firebase';
import { getMessagesByChat, sendMessage } from '../services/firestore';

const MessengerScreen = ({ route }) => {
    const { chatId = 'global_chat', chatName = 'Global Production Chat' } = route.params || {};
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');
    const flatListRef = useRef(null);

    useEffect(() => {
        // In a real app, this would be a Firestore listener (onSnapshot)
        const loadMessages = async () => {
            try {
                const data = await getMessagesByChat(chatId);
                // Sort and set
                setMessages(data.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0)));
            } catch (err) {
                console.error("Messenger Load Error:", err);
            }
        };
        loadMessages();
    }, [chatId]);

    const handleSend = async () => {
        if (!inputText.trim()) return;

        const messageData = {
            conversationId: chatId,
            text: inputText,
            senderId: auth.currentUser.uid,
            senderName: auth.currentUser.displayName || 'User',
            timestamp: Date.now(),
        };

        try {
            await sendMessage(messageData);
            setMessages(prev => [...prev, { ...messageData, id: Date.now().toString() }]);
            setInputText('');
            setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
        } catch (error) {
            console.error(error);
        }
    };

    const renderMessage = ({ item }) => {
        const isMe = item.senderId === auth.currentUser.uid;
        return (
            <View style={[styles.messageWrapper, isMe ? styles.myMessageWrapper : styles.theirMessageWrapper]}>
                {!isMe && <View style={styles.senderAvatarContainer} />}
                <View style={[styles.bubbleContainer, isMe ? styles.myBubbleContainer : styles.theirBubbleContainer]}>
                    <GlassView style={[styles.bubble, isMe ? styles.myBubble : styles.theirBubble]}>
                        {!isMe && <Text style={styles.senderName}>{item.senderName}</Text>}
                        <Text style={styles.messageText}>{item.text}</Text>
                    </GlassView>
                    <Text style={styles.timestamp}>
                        {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                </View>
            </View>
        );
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
            keyboardVerticalOffset={90}
        >
            <View style={styles.header}>
                <Text style={styles.chatName}>{chatName}</Text>
            </View>

            <FlatList
                ref={flatListRef}
                data={messages}
                renderItem={renderMessage}
                keyExtractor={item => item.id || item.timestamp.toString()}
                contentContainerStyle={styles.messageList}
                onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            />

            <View style={styles.inputContainer}>
                <GlassView style={styles.inputWrapper}>
                    <TouchableOpacity style={styles.attachButton}>
                        <Ionicons name="add" size={24} color="#ccc" />
                    </TouchableOpacity>
                    <TextInput
                        value={inputText}
                        onChangeText={setInputText}
                        placeholder="Type a message..."
                        placeholderTextColor="#666"
                        style={styles.input}
                    />
                    <TouchableOpacity onPress={handleSend} style={styles.sendButton}>
                        <Ionicons name="send" size={24} color="#8b5cf6" />
                    </TouchableOpacity>
                </GlassView>
            </View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    header: {
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.1)',
        alignItems: 'center',
    },
    chatName: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    messageList: {
        padding: 15,
    },
    messageWrapper: {
        flexDirection: 'row',
        marginBottom: 15,
        maxWidth: '80%',
    },
    myMessageWrapper: {
        alignSelf: 'flex-end',
    },
    theirMessageWrapper: {
        alignSelf: 'flex-start',
    },
    bubbleContainer: {
        flexDirection: 'column',
    },
    myBubbleContainer: {
        alignItems: 'flex-end',
    },
    theirBubbleContainer: {
        alignItems: 'flex-start',
    },
    bubble: {
        padding: 12,
        borderRadius: 20,
    },
    myBubble: {
        backgroundColor: '#8b5cf6',
        borderBottomRightRadius: 4,
    },
    theirBubble: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderBottomLeftRadius: 4,
    },
    senderName: {
        color: '#8b5cf6',
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    messageText: {
        color: '#fff',
        fontSize: 15,
    },
    timestamp: {
        color: '#666',
        fontSize: 10,
        marginTop: 4,
    },
    inputContainer: {
        padding: 15,
        paddingBottom: Platform.OS === 'ios' ? 35 : 15,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 8,
    },
    attachButton: {
        padding: 5,
    },
    input: {
        flex: 1,
        color: '#fff',
        fontSize: 16,
        paddingHorizontal: 10,
    },
    sendButton: {
        padding: 5,
    },
});

export default MessengerScreen;
