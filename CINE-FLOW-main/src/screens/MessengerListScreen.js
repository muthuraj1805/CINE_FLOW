import { Ionicons } from '@expo/vector-icons';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useEffect, useLayoutEffect, useState } from 'react';
import { BackHandler, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { auth } from '../services/firebase';
import { getConversations, getUserProfiles } from '../services/messengerService';

const MessengerListScreen = () => {
    const navigation = useNavigation();
    const isFocused = useIsFocused();
    const currentUserId = auth.currentUser?.uid;

    useLayoutEffect(() => {
        navigation.setOptions({
            headerLeft: () => (
                <TouchableOpacity 
                    onPress={() => navigation.navigate('MainTabs')} 
                    style={{ marginLeft: 16 }}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
            )
        });
    }, [navigation]);

    useEffect(() => {
        const onBackPress = () => {
            navigation.navigate('MainTabs');
            return true;
        };
        BackHandler.addEventListener('hardwareBackPress', onBackPress);
        return () => BackHandler.removeEventListener('hardwareBackPress', onBackPress);
    }, [navigation]);

    const [conversations, setConversations] = useState([
        {
            id: 'sample-1',
            type: 'direct',
            members: [currentUserId, 'other-1'],
            lastMessage: 'The new script looks amazing! When do we start filming?',
            lastMessageAt: { toDate: () => new Date() },
            seenBy: [currentUserId],
        },
        {
            id: 'sample-2',
            type: 'group',
            members: [currentUserId, 'other-1', 'other-2'],
            title: 'Production Team',
            lastMessage: 'VFX shots for Scene 4 are ready for review.',
            lastMessageAt: { toDate: () => new Date(Date.now() - 3600000) },
            seenBy: [],
        }
    ]);
    const [profiles, setProfiles] = useState({
        'other-1': { username: 'Sarah Jenkins', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150' },
        'other-2': { username: 'Mike Ross', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150' }
    });

    useEffect(() => {
        if (!currentUserId || !isFocused) return;
        const unsubscribe = getConversations(currentUserId, async (data) => {
            const sampleConvs = conversations.filter(c => c.id.startsWith('sample'));
            setConversations([...sampleConvs, ...data]);
            const allMemberIds = [...new Set([...data.flatMap(c => c.members), ...sampleConvs.flatMap(c => c.members)])];
            const newProfiles = await getUserProfiles(allMemberIds.filter(id => id !== currentUserId && !profiles[id]));
            setProfiles(prev => ({ ...prev, ...newProfiles }));
        });
        return () => unsubscribe();
    }, [currentUserId, isFocused]);

    const renderAvatar = (item) => {
        if (item.type === 'direct') {
            const otherId = item.members.find(id => id !== currentUserId);
            const profile = profiles[otherId];
            if (profile?.avatar) {
                return <Image source={{ uri: profile.avatar }} style={styles.avatar} />;
            }
            return (
                <View style={styles.avatarPlaceholder}>
                    <Ionicons name="person" size={24} color="#666" />
                </View>
            );
        }
        return (
            <View style={styles.stackedAvatars}>
                <View style={[styles.avatarPlaceholder, styles.stackedAvatarSmall, { top: 0, left: 0 }]} />
                <View style={[styles.avatarPlaceholder, styles.stackedAvatarSmall, { bottom: 0, right: 0 }]} />
            </View>
        );
    };

    const renderConversation = ({ item }) => {
        const isUnread = item.lastMessageAt && item.lastMessage && !item.seenBy?.includes(currentUserId);
        const otherId = item.members.find(id => id !== currentUserId);
        const title = item.type === 'direct' ? (profiles[otherId]?.username || 'User') : (item.title || 'Group');

        return (
            <TouchableOpacity
                style={styles.convItem}
                onPress={() => navigation.navigate('Chat', { conversationId: item.id, title })}
            >
                <View style={styles.avatarContainer}>
                    {renderAvatar(item)}
                    {isUnread && <View style={styles.unreadBadge} />}
                </View>
                <View style={styles.convInfo}>
                    <Text style={styles.convTitle}>{title}</Text>
                    <Text style={[styles.lastMessage, isUnread && styles.unreadText]} numberOfLines={1}>
                        {item.lastMessage || 'No messages yet'}
                    </Text>
                </View>
                <Text style={styles.timestamp}>
                    {item.lastMessageAt ? new Date(item.lastMessageAt.toDate()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                </Text>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Messages</Text>
                <TouchableOpacity onPress={() => navigation.navigate('NewConversation')}>
                    <Ionicons name="create-outline" size={28} color="#fff" />
                </TouchableOpacity>
            </View>
            <FlatList
                data={conversations}
                renderItem={renderConversation}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={<Text style={styles.emptyText}>No conversations yet</Text>}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingTop: 60,
    },
    headerTitle: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
    listContent: { padding: 15 },
    convItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    avatarContainer: { width: 60, height: 60, position: 'relative' },
    avatar: { width: 60, height: 60, borderRadius: 30 },
    avatarPlaceholder: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#1a1a1a',
        justifyContent: 'center',
        alignItems: 'center',
    },
    stackedAvatars: { width: 60, height: 60 },
    stackedAvatarSmall: {
        position: 'absolute',
        width: 35,
        height: 35,
        borderRadius: 17.5,
        borderWidth: 2,
        borderColor: '#000',
    },
    unreadBadge: {
        position: 'absolute',
        right: 0,
        bottom: 0,
        width: 15,
        height: 15,
        borderRadius: 7.5,
        backgroundColor: '#8b5cf6',
        borderWidth: 2,
        borderColor: '#000',
    },
    convInfo: { flex: 1, marginLeft: 15 },
    convTitle: { color: '#fff', fontSize: 16, fontWeight: '600' },
    lastMessage: { color: '#999', fontSize: 14, marginTop: 4 },
    unreadText: { color: '#fff', fontWeight: 'bold' },
    timestamp: { color: '#666', fontSize: 12 },
    emptyText: { color: '#666', textAlign: 'center', marginTop: 50 },
});

export default MessengerListScreen;
