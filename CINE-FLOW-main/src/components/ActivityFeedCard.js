import { Ionicons } from '@expo/vector-icons';
import { Image, StyleSheet, Text, TouchableOpacity, View, Share, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { toggleLike, shareProject } from '../services/firestore';
import GlassView from './ui/GlassView';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';

const ActivityFeedCard = ({ item }) => {
    const navigation = useNavigation();
    const { user } = useAuth();
    const [isLiked, setIsLiked] = useState(false);

    // Check if current user already liked this project on mount
    useEffect(() => {
        if (!item.isProject || !user || !item.projectId) return;
        const checkLike = async () => {
            try {
                const q = query(
                    collection(db, 'likes'),
                    where('projectId', '==', item.projectId),
                    where('userId', '==', user.uid)
                );
                const snap = await getDocs(q);
                setIsLiked(!snap.empty);
            } catch (e) {
                console.error('Error checking like:', e);
            }
        };
        checkLike();
    }, [item.projectId, user]);

    const handleLike = async () => {
        if (!item.isProject || !user) return;
        // Optimistic toggle
        setIsLiked(prev => !prev);
        try {
            await toggleLike(item.projectId, user.uid);
        } catch (error) {
            // Revert on failure
            setIsLiked(prev => !prev);
            console.error(error);
        }
    };

    const handleComment = () => {
        if (!item.isProject) {
            Alert.alert("Notice", "Comments are only available on projects.");
            return;
        }
        navigation.navigate('Comment', { projectId: item.projectId });
    };

    const handleShare = async () => {
        if (!item.isProject || !user) return;
        try {
            const message = `CineFlow Project: ${item.title}`;
            const result = await Share.share({ message });
            if (result.action === Share.sharedAction) {
                await shareProject(item.projectId, user.uid);
            }
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <GlassView style={styles.card}>
            <Image source={{ uri: item.image }} style={styles.cardImage} />
            <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardDescription}>{item.description}</Text>

                <View style={styles.userInfo}>
                    <Image source={{ uri: item.avatar }} style={styles.avatar} />
                    <View>
                        <Text style={styles.userName}>{item.user}</Text>
                        <View style={[styles.roleBadge, { backgroundColor: item.role === 'Director' ? '#fbbf24' : '#8b5cf6' }]}>
                            <Text style={styles.roleText}>{item.role}</Text>
                        </View>
                    </View>
                </View>

                <View style={[styles.actions, { marginTop: 10 }]}>
                    <TouchableOpacity style={styles.actionButton} onPress={handleLike}>
                        <Ionicons
                            name={isLiked ? 'heart' : 'heart-outline'}
                            size={20}
                            color={isLiked ? '#ff4d4d' : '#fff'}
                        />
                        <Text style={[styles.actionText, isLiked && { color: '#ff4d4d' }]}>
                            {item.likesCount || 0} Like
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionButton} onPress={handleComment}>
                        <Ionicons name="chatbubble-outline" size={20} color="#fff" />
                        <Text style={styles.actionText}>{item.commentsCount || 0} Comment</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
                        <Ionicons name="share-outline" size={20} color="#fff" />
                        <Text style={styles.actionText}>{item.sharesCount || 0} Share</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </GlassView>
    );
};

const styles = StyleSheet.create({
    card: {
        marginBottom: 20,
        marginHorizontal: 15,
    },
    cardImage: {
        width: '100%',
        height: 220,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
    },
    cardContent: {
        padding: 15,
    },
    cardTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 5,
    },
    cardDescription: {
        fontSize: 14,
        color: '#ccc',
        marginBottom: 15,
        lineHeight: 20,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.05)',
        paddingTop: 15,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 12,
    },
    userName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
    },
    roleBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
        marginTop: 2,
        alignSelf: 'flex-start',
    },
    roleText: {
        fontSize: 10,
        color: '#fff',
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingTop: 10,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    actionText: {
        color: '#fff',
        fontSize: 14,
        marginLeft: 6,
    },
});

export default ActivityFeedCard;
