import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../services/firebase';
import { addComment, deleteComment } from '../services/firestore';
import { useAuth } from '../context/AuthContext';
import GlassView from '../components/ui/GlassView';

export default function CommentScreen({ route, navigation }) {
    const { projectId } = route.params;
    const { user } = useAuth();
    const [comments, setComments] = useState([]);
    const [text, setText] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const q = query(
            collection(db, 'comments'),
            where('projectId', '==', projectId)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const commentsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            // client-side sort
            commentsData.sort((a, b) => {
                const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(0);
                const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(0);
                return dateA - dateB;
            });
            setComments(commentsData);
            setLoading(false);
        }, (error) => {
            console.error('Comments Snap Error:', error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [projectId]);

    const handleSend = async () => {
        if (!text.trim()) return;
        try {
            await addComment(projectId, user.uid, text.trim());
            setText('');
        } catch (error) {
            console.error(error);
        }
    };

    const handleDelete = (commentId) => {
        Alert.alert(
            'Delete Comment',
            'Are you sure you want to delete this comment?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteComment(commentId, projectId);
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete comment.');
                            console.error(error);
                        }
                    }
                }
            ]
        );
    };

    const renderComment = ({ item }) => (
        <View style={styles.commentContainer}>
            <View style={styles.commentAvatar}>
                <Ionicons name="person" size={20} color="#8b5cf6" />
            </View>
            <View style={styles.commentContent}>
                <View style={styles.commentHeader}>
                    <Text style={styles.commentUser}>@{item.userId.substring(0, 8)}</Text>
                    {user && item.userId === user.uid && (
                        <TouchableOpacity
                            onPress={() => handleDelete(item.id)}
                            style={styles.deleteButton}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                            <Ionicons name="trash-outline" size={15} color="#ff4d4d" />
                        </TouchableOpacity>
                    )}
                </View>
                <Text style={styles.commentText}>{item.text}</Text>
            </View>
        </View>
    );

    return (
        <KeyboardAvoidingView 
            style={styles.container} 
            behavior={Platform.OS === 'ios' ? 'padding' : null}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Comments</Text>
                <View style={{ width: 24 }} />
            </View>

            {loading ? (
                <View style={styles.loader}>
                    <ActivityIndicator color="#8b5cf6" size="large" />
                </View>
            ) : (
                <FlatList
                    data={comments}
                    renderItem={renderComment}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.listContainer}
                    ListEmptyComponent={() => (
                        <View style={styles.emptyContainer}>
                            <Ionicons name="chatbubble-outline" size={48} color="#333" />
                            <Text style={styles.emptyText}>No comments yet. Be the first!</Text>
                        </View>
                    )}
                />
            )}

            <GlassView style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    placeholder="Add a comment..."
                    placeholderTextColor="#666"
                    value={text}
                    onChangeText={setText}
                    multiline
                />
                <TouchableOpacity 
                    style={[styles.sendButton, !text.trim() && styles.sendButtonDisabled]} 
                    onPress={handleSend}
                    disabled={!text.trim()}
                >
                    <Ionicons name="send" size={20} color={text.trim() ? "#fff" : "#666"} />
                </TouchableOpacity>
            </GlassView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: '#111' },
    backButton: { padding: 4 },
    headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
    loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    listContainer: { padding: 20 },
    commentContainer: { flexDirection: 'row', marginBottom: 20 },
    commentAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(139,92,246,0.2)', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    commentContent: { flex: 1, backgroundColor: '#111', padding: 12, borderRadius: 16, borderTopLeftRadius: 4 },
    commentHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
    commentUser: { color: '#8b5cf6', fontSize: 12, fontWeight: 'bold' },
    deleteButton: { padding: 2 },
    commentText: { color: '#fff', fontSize: 14, lineHeight: 20 },
    emptyContainer: { alignItems: 'center', marginTop: 100 },
    emptyText: { color: '#666', marginTop: 16, fontSize: 14 },
    inputContainer: { flexDirection: 'row', alignItems: 'flex-end', padding: 12, paddingBottom: Platform.OS === 'ios' ? 34 : 12, borderTopWidth: 1, borderTopColor: '#111', backgroundColor: '#0a0a0a' },
    input: { flex: 1, backgroundColor: '#1a1a1a', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, color: '#fff', fontSize: 15, maxHeight: 100, minHeight: 40 },
    sendButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#8b5cf6', alignItems: 'center', justifyContent: 'center', marginLeft: 12, marginBottom: 2 },
    sendButtonDisabled: { backgroundColor: '#222' }
});
