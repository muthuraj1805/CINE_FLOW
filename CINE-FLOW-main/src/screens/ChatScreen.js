import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { auth } from '../services/firebase';
import { getMessages, markAsSeen, sendMessage } from '../services/messengerService';

const ChatScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { conversationId, title } = route.params;
    const [messages, setMessages] = useState(
        conversationId?.startsWith('sample') ? [
            { id: 'm1', senderId: 'other-1', text: "Hey! Did you check the latest color grade?", createdAt: { toDate: () => new Date(Date.now() - 86400000) }, seenBy: ['other-1', currentUserId] },
            { id: 'm2', senderId: currentUserId, text: "Just saw it. The highlights look a bit blown out in the beach scene.", createdAt: { toDate: () => new Date(Date.now() - 43200000) }, seenBy: ['other-1', currentUserId] },
            { id: 'm3', senderId: 'other-1', text: "I'll talk to the editor. We can pull those back in post.", createdAt: { toDate: () => new Date() }, seenBy: ['other-1'] },
        ] : []
    );
    const [inputText, setInputText] = useState('');
    const currentUserId = auth.currentUser?.uid;
    const flatListRef = useRef(null);

    useEffect(() => {
        if (!conversationId) return;
        const unsubscribe = getMessages(conversationId, (data) => {
            setMessages(data);
            data.forEach(msg => {
                if (msg.senderId !== currentUserId && !msg.seenBy?.includes(currentUserId)) {
                    markAsSeen(msg.id, currentUserId);
                }
            });
        });
        return () => unsubscribe();
    }, [conversationId]);

    const handleSend = async () => {
        if (!inputText.trim()) return;
        const text = inputText;
        setInputText('');
        try {
            await sendMessage(conversationId, currentUserId, text);
        } catch (error) {
            console.error(error);
        }
    };

    const getValidDate = (timestamp) => {
        if (!timestamp) return new Date();
        if (typeof timestamp.toDate === 'function') return timestamp.toDate();
        return new Date(timestamp);
    };

    const renderMessage = ({ item, index }) => {
        const isMe = item.senderId === currentUserId;
        const prevMsg = messages[index - 1];

        const currentItemDate = getValidDate(item.createdAt);
        const prevItemDate = prevMsg ? getValidDate(prevMsg.createdAt) : null;

        const isNewDay = !prevMsg || (currentItemDate.toDateString() !== prevItemDate.toDateString());

        return (
            <View key={item.id}>
                {isNewDay && (
                    <Text style={styles.daySeparator}>
                        {currentItemDate.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}
                    </Text>
                )}
                <View style={[styles.messageWrapper, isMe ? styles.myMessageWrapper : styles.theirMessageWrapper]}>
                    <View style={[styles.bubbleContainer, isMe ? styles.myBubbleContainer : styles.theirBubbleContainer]}>
                        <View style={[styles.bubble, isMe ? styles.myBubble : styles.theirBubble]}>
                            <Text style={styles.messageText}>{item.text}</Text>
                        </View>
                        <View style={styles.messageFooter}>
                            <Text style={styles.timestamp}>
                                {item.createdAt ? currentItemDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Sending...'}
                            </Text>
                            {isMe && item.seenBy?.length > 1 && (
                                <Text style={styles.seenText}>Seen</Text>
                            )}
                        </View>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.navigate('MessengerList')}>
                    <Ionicons name="chevron-back" size={28} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{title || 'Chat'}</Text>
                <View style={{ width: 28 }} />
            </View>

            <FlatList
                ref={flatListRef}
                data={messages}
                renderItem={renderMessage}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.messageList}
                onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            />

            <View style={styles.inputContainer}>
                <View style={styles.inputWrapper}>
                    <TextInput
                        value={inputText}
                        onChangeText={setInputText}
                        placeholder="Message..."
                        placeholderTextColor="#666"
                        style={styles.input}
                        multiline
                    />
                    <TouchableOpacity onPress={handleSend} style={styles.sendButton}>
                        <Text style={styles.sendButtonText}>Send</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingTop: 60,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.05)',
    },
    headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    messageList: { padding: 15 },
    daySeparator: { color: '#666', fontSize: 12, textAlign: 'center', marginVertical: 20 },
    messageWrapper: { marginBottom: 12, maxWidth: '80%' },
    myMessageWrapper: { alignSelf: 'flex-end' },
    theirMessageWrapper: { alignSelf: 'flex-start' },
    bubbleContainer: { flexDirection: 'column' },
    myBubbleContainer: { alignItems: 'flex-end' },
    theirBubbleContainer: { alignItems: 'flex-start' },
    bubble: { padding: 12, borderRadius: 22 },
    myBubble: { backgroundColor: '#8b5cf6', borderBottomRightRadius: 4 },
    theirBubble: { backgroundColor: '#262626', borderBottomLeftRadius: 4 },
    messageText: { color: '#fff', fontSize: 16 },
    messageFooter: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
    timestamp: { color: '#666', fontSize: 10 },
    seenText: { color: '#666', fontSize: 10, marginLeft: 8 },
    inputContainer: { padding: 15, paddingBottom: Platform.OS === 'ios' ? 35 : 15 },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 25,
        backgroundColor: '#262626',
    },
    input: { flex: 1, color: '#fff', fontSize: 16, maxHeight: 100 },
    sendButton: { marginLeft: 15 },
    sendButtonText: { color: '#8b5cf6', fontWeight: '900', fontSize: 16 },
});

export default ChatScreen;
