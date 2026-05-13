import { askAI } from "../services/aiService";
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import GlassView from '../components/ui/GlassView';
import { auth } from '../services/firebase';
import { getAIChatHistory, saveAIChatMessage } from '../services/firestore';

const AIChatScreen = () => {
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');
    const [loading, setLoading] = useState(false);
    const flatListRef = useRef(null);

    useEffect(() => {
        const loadHistory = async () => {
            const uid = auth.currentUser?.uid;
            if (uid) {
                const history = await getAIChatHistory(uid);
                if (history.length > 0) {
                    setMessages(history.sort((a, b) => a.createdAt?.toDate() - b.createdAt?.toDate()));
                } else {
                    setMessages([
                        { id: '1', role: 'assistant', content: "Hello! I'm your CineFlow AI filmmaking assistant. How can I help you today?" }
                    ]);
                }
            }
        };
        loadHistory();
    }, []);

    const handleSend = async () => {
        if (!inputText.trim() || loading) return;

        const uid = auth.currentUser?.uid;
        const userMessage = { role: 'user', content: inputText };
        setMessages(prev => [...prev, { ...userMessage, id: Date.now().toString() }]);

        const currentInput = inputText;
        setInputText('');
        setLoading(true);

        try {
            if (uid) await saveAIChatMessage(uid, userMessage);
            console.log("Sending to AI:", currentInput);

const reply = await askAI(currentInput);

console.log("AI reply:", reply);
            const assistantMessage = { role: 'assistant', content: reply };
            if (uid) await saveAIChatMessage(uid, assistantMessage);
            setMessages(prev => [...prev, { ...assistantMessage, id: (Date.now() + 1).toString() }]);
        } catch (error) {
            console.log("AI ERROR:", error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
    }, [messages]);

    const renderMessage = ({ item }) => (
        <View style={[styles.messageWrapper, item.role === 'user' ? styles.userMessageWrapper : styles.assistantMessageWrapper]}>
            {item.role === 'assistant' && <Ionicons name="sparkles" size={18} color="#8b5cf6" style={styles.botIcon} />}
            <GlassView style={[styles.messageBubble, item.role === 'user' ? styles.userBubble : styles.assistantBubble]}>
                <Text style={styles.messageText}>{item.content}</Text>
            </GlassView>
        </View>
    );

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
            keyboardVerticalOffset={100}
        >
            <FlatList
                ref={flatListRef}
                data={messages}
                renderItem={renderMessage}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.messageList}
            />

            <View style={styles.inputContainer}>
                <GlassView style={styles.inputWrapper}>
                    <TextInput
                        value={inputText}
                        onChangeText={setInputText}
                        placeholder="Ask anything about filmmaking..."
                        placeholderTextColor="#666"
                        style={styles.input}
                        multiline
                    />
                    <TouchableOpacity onPress={handleSend} disabled={loading} style={styles.sendButton}>
                        <Ionicons name={loading ? "sync" : "arrow-up"} size={24} color="#8b5cf6" />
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
    messageList: {
        padding: 20,
        paddingBottom: 40,
    },
    messageWrapper: {
        flexDirection: 'row',
        marginBottom: 20,
        maxWidth: '85%',
    },
    userMessageWrapper: {
        alignSelf: 'flex-end',
        flexDirection: 'row-reverse',
    },
    assistantMessageWrapper: {
        alignSelf: 'flex-start',
    },
    botIcon: {
        marginRight: 8,
        marginTop: 10,
    },
    messageBubble: {
        padding: 12,
        borderRadius: 16,
    },
    userBubble: {
        backgroundColor: '#8b5cf6',
        borderBottomRightRadius: 4,
    },
    assistantBubble: {
        backgroundColor: 'rgba(255,255,255,0.08)',
        borderBottomLeftRadius: 4,
    },
    messageText: {
        color: '#fff',
        fontSize: 15,
        lineHeight: 22,
    },
    inputContainer: {
        padding: 20,
        paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 10,
    },
    input: {
        flex: 1,
        color: '#fff',
        fontSize: 16,
        maxHeight: 100,
    },
    sendButton: {
        marginLeft: 10,
        padding: 4,
    },
});

export default AIChatScreen;
