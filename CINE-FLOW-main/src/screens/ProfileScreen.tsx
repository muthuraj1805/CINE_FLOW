import { Ionicons } from '@expo/vector-icons';
import { doc, onSnapshot } from 'firebase/firestore';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Modal, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { auth, db } from '../services/firebase';
import { getProjectsByUser, getTasksByAssignedUser } from '../services/firestore';
import { createConversation, findExistingDirectConversation } from '../services/messengerService';

const ProfileScreen: React.FC<{ navigation: any, route: any }> = ({ navigation, route }) => {
    const [activeTab, setActiveTab] = useState('Projects');
    const [userData, setUserData] = useState<any>(null);
    const [projects, setProjects] = useState<any[]>([]);
    const [tasks, setTasks] = useState<any[]>([]);
    const [isSettingsVisible, setIsSettingsVisible] = useState(false);
    const currentUser = auth.currentUser;
    const targetUserId = route?.params?.userId || currentUser?.uid;
    const isCurrentUser = targetUserId === currentUser?.uid;

    useEffect(() => {
        if (!targetUserId) return;

        const userDocRef = doc(db, 'users', targetUserId);
        const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
            if (docSnap.exists()) {
                setUserData(docSnap.data());
            } else {
                setUserData({
                    username: 'User',
                    role: 'Member',
                    avatar: null,
                    createdProjects: 0,
                    joinedProjects: 0,
                    successRate: 0
                });
            }
        }, (error) => {
            console.error("Profile Fetch Error:", error);
        });

        return () => unsubscribe();
    }, [targetUserId]);

    // Refetch projects & tasks every time the screen comes into focus
    useFocusEffect(
        useCallback(() => {
            const loadSecondaryData = async () => {
                try {
                    const userProjects = await getProjectsByUser(targetUserId);
                    const userTasks = await getTasksByAssignedUser(targetUserId);
                    setProjects(userProjects);
                    setTasks(userTasks);
                } catch (err) {
                    console.error('Secondary Data Error:', err);
                }
            };
            loadSecondaryData();
        }, [targetUserId])
    );

    const handleLogout = () => {
        Alert.alert(
            "Logout",
            "Are you sure you want to logout?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Logout",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            setIsSettingsVisible(false);
                            await auth.signOut();
                        } catch (error) {
                            console.error("Logout Error:", error);
                            Alert.alert("Error", "Failed to logout. Please try again.");
                        }
                    }
                }
            ]
        );
    };

    const handleMessage = async () => {
        if (!currentUser?.uid || !targetUserId) return;

        const existing = await findExistingDirectConversation([currentUser.uid, targetUserId]);
        if (existing) {
            navigation.navigate('Chat', { conversationId: existing.id, title: userData?.username || 'Chat' });
            return;
        }
        const id = await createConversation({
            type: 'direct',
            members: [currentUser.uid, targetUserId],
            title: userData?.username || 'Chat',
        });
        navigation.navigate('Chat', { conversationId: id, title: userData?.username || 'Chat' });
    };

    if (!userData) {
        return (
            <View style={styles.loaderContainer}>
                <ActivityIndicator color="#8b5cf6" size="large" />
            </View>
        );
    }

    const successRate = userData.successRate || (tasks.length > 0 ? Math.round((tasks.filter(t => t.status === 'Approved').length / tasks.length) * 100) : 0);

    const renderTabContent = () => {
        if (activeTab === 'Achievements') {
            return (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>No achievements unlocked yet.</Text>
                </View>
            );
        }

        if (activeTab === 'Projects') {
            const created = projects.filter(p => p.directorId === currentUser?.uid);
            const joined = projects.filter(p => p.members?.includes(currentUser?.uid) && p.directorId !== currentUser?.uid);

            return (
                <View style={styles.tabList}>
                    {created.length > 0 && (
                        <View style={styles.sectionHeader}>
                            <Ionicons name="rocket-outline" size={16} color="#8b5cf6" />
                            <Text style={styles.sectionLabel}>CREATED PRODUCTIONS</Text>
                        </View>
                    )}
                    {created.map((item: any) => (
                        <TouchableOpacity
                            key={item.id}
                            style={styles.itemCard}
                            onPress={() => navigation.navigate('ProjectDetails', { projectId: item.id })}
                            activeOpacity={0.7}
                        >
                            <View>
                                <Text style={styles.itemTitle}>{item.title}</Text>
                                <View style={styles.badgeRow}>
                                    <View style={styles.roleBadge}>
                                        <Text style={styles.roleBadgeText}>DIRECTOR</Text>
                                    </View>
                                    <Text style={styles.metadataText}>{item.members?.length || 1} members</Text>
                                </View>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color="#333" />
                        </TouchableOpacity>
                    ))}

                    {joined.length > 0 && (
                        <View style={[styles.sectionHeader, { marginTop: 24 }]}>
                            <Ionicons name="people-outline" size={16} color="#8b5cf6" />
                            <Text style={styles.sectionLabel}>ASSIGNED ROLES</Text>
                        </View>
                    )}
                    {joined.map((item: any) => (
                        <TouchableOpacity
                            key={item.id}
                            style={styles.itemCard}
                            onPress={() => navigation.navigate('ProjectDetails', { projectId: item.id })}
                            activeOpacity={0.7}
                        >
                            <View>
                                <Text style={styles.itemTitle}>{item.title}</Text>
                                <View style={styles.badgeRow}>
                                    <View style={[styles.roleBadge, { backgroundColor: 'rgba(59, 130, 246, 0.1)' }]}>
                                        <Text style={[styles.roleBadgeText, { color: '#3b82f6' }]}>TEAM MEMBER</Text>
                                    </View>
                                    <Text style={styles.metadataText}>Joined {new Date(item.createdAt?.seconds * 1000).toLocaleDateString()}</Text>
                                </View>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color="#333" />
                        </TouchableOpacity>
                    ))}

                    {projects.length === 0 && (
                        <View style={styles.emptyContainer}>
                            <Ionicons name="film-outline" size={64} color="#111" />
                            <Text style={styles.emptyText}>No projects found. Launch your first production!</Text>
                        </View>
                    )}
                </View>
            );
        }

        return (
            <View style={styles.tabList}>
                {tasks.map((item: any) => (
                    <View key={item.id} style={styles.itemCard}>
                        <Text style={styles.itemTitle}>{item.title}</Text>
                        <Text style={{ color: '#8b5cf6', fontWeight: 'bold', fontSize: 12, marginTop: 4, textTransform: 'uppercase' }}>{item.status || 'Active'}</Text>
                    </View>
                ))}
                {tasks.length === 0 && (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No active tasks assigned to you.</Text>
                    </View>
                )}
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Profile</Text>
                {isCurrentUser && (
                    <TouchableOpacity style={styles.settingsBtn} onPress={() => setIsSettingsVisible(true)}>
                        <Ionicons name="settings-sharp" size={24} color="#fff" />
                    </TouchableOpacity>
                )}
            </View>

            <Modal
                animationType="fade"
                transparent={true}
                visible={isSettingsVisible}
                onRequestClose={() => setIsSettingsVisible(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setIsSettingsVisible(false)}
                >
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Settings</Text>
                            <TouchableOpacity onPress={() => setIsSettingsVisible(false)}>
                                <Ionicons name="close" size={24} color="#fff" />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity style={styles.modalOption} onPress={handleLogout}>
                            <Ionicons name="log-out-outline" size={20} color="#ef4444" />
                            <Text style={[styles.modalOptionText, { color: '#ef4444' }]}>Logout</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Profile Top Section */}
                <View style={styles.topSection}>
                    <View style={styles.avatarWrapper}>
                        <Image
                            source={userData.avatar ? { uri: userData.avatar } : { uri: 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png' }}
                            style={styles.avatar}
                        />
                        <View style={styles.onlineDot} />
                    </View>

                    <View style={styles.nameContainer}>
                        <Text style={styles.username}>@{userData.username || currentUser?.email?.split('@')[0]}</Text>
                        <Text style={styles.role}>{userData.role || 'MEMBER'}</Text>
                    </View>
                </View>

                {/* Actions */}
                <View style={[styles.actionContainer, !isCurrentUser && { flexDirection: 'row', gap: 12 }]}>
                    {isCurrentUser ? (
                        <TouchableOpacity style={styles.editBtn} onPress={() => navigation.navigate('EditProfile', { userData })}>
                            <Text style={styles.editBtnText}>Edit Profile</Text>
                        </TouchableOpacity>
                    ) : (
                        <>
                            <TouchableOpacity style={[styles.editBtn, { flex: 1, backgroundColor: '#8b5cf6', borderColor: '#8b5cf6' }]} onPress={handleMessage}>
                                <Text style={[styles.editBtnText, { color: '#fff' }]}>Message</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.editBtn, { flex: 1 }]} onPress={() => { }}>
                                <Text style={styles.editBtnText}>Follow</Text>
                            </TouchableOpacity>
                        </>
                    )}
                </View>

                {/* Stats Section */}
                <View style={styles.statsContainer}>
                    <View style={styles.statsCard}>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{projects.filter(p => p.directorId === currentUser?.uid).length}</Text>
                            <Text style={styles.statLabel}>CREATED</Text>
                        </View>
                        <View style={styles.divider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{projects.length}</Text>
                            <Text style={styles.statLabel}>JOINED</Text>
                        </View>
                        <View style={styles.divider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{successRate}%</Text>
                            <Text style={styles.statLabel}>SUCCESS</Text>
                        </View>
                    </View>
                </View>

                {/* Tabs Section */}
                <View style={styles.tabsWrapper}>
                    <View style={styles.tabsHeader}>
                        {['Projects', 'Tasks', 'Achievements'].map((tab) => (
                            <TouchableOpacity
                                key={tab}
                                onPress={() => setActiveTab(tab)}
                                style={[styles.tabButton, activeTab === tab && styles.activeTabButton]}
                            >
                                <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <View style={styles.tabContent}>
                        {renderTabContent()}
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#000',
    },
    loaderContainer: {
        flex: 1,
        backgroundColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 16,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 24,
        fontWeight: '900',
    },
    settingsBtn: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        padding: 8,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    scrollView: {
        flex: 1,
    },
    topSection: {
        alignItems: 'center',
        marginTop: 24,
        paddingHorizontal: 24,
    },
    avatarWrapper: {
        position: 'relative',
    },
    avatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 2,
        borderColor: 'rgba(255, 255, 255, 0.2)',
        backgroundColor: '#111',
    },
    onlineDot: {
        position: 'absolute',
        bottom: 4,
        right: 4,
        width: 18,
        height: 18,
        backgroundColor: '#10b981',
        borderRadius: 9,
        borderWidth: 4,
        borderColor: '#000',
    },
    nameContainer: {
        alignItems: 'center',
        marginTop: 20,
    },
    username: {
        color: '#fff',
        fontSize: 28,
        fontWeight: '900',
    },
    role: {
        color: '#8b5cf6',
        fontWeight: 'bold',
        fontSize: 12,
        letterSpacing: 4,
        marginTop: 4,
        textTransform: 'uppercase',
    },
    actionContainer: {
        paddingHorizontal: 24,
        marginTop: 32,
    },
    editBtn: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        paddingVertical: 14,
        borderRadius: 16,
        alignItems: 'center',
    },
    editBtnText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
    statsContainer: {
        paddingHorizontal: 24,
        marginTop: 32,
    },
    statsCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 24,
        flexDirection: 'row',
        paddingVertical: 24,
        alignItems: 'center',
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    divider: {
        width: 1,
        height: 32,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    statValue: {
        color: '#fff',
        fontSize: 24,
        fontWeight: '900',
    },
    statLabel: {
        color: '#71717a',
        fontSize: 10,
        fontWeight: '900',
        letterSpacing: 2,
        marginTop: 4,
    },
    tabsWrapper: {
        marginTop: 40,
    },
    tabsHeader: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.05)',
        paddingHorizontal: 8,
    },
    tabButton: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 16,
    },
    activeTabButton: {
        borderBottomWidth: 3,
        borderBottomColor: '#8b5cf6',
    },
    tabText: {
        fontWeight: 'bold',
        color: '#71717a',
    },
    activeTabText: {
        color: '#fff',
    },
    tabContent: {
        paddingHorizontal: 24,
    },
    tabList: {
        marginTop: 24,
        paddingBottom: 80,
    },
    sectionLabel: {
        color: '#8b5cf6',
        fontSize: 10,
        fontWeight: '900',
        letterSpacing: 2,
        marginLeft: 8,
        textTransform: 'uppercase',
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    itemTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    itemCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 24,
        padding: 20,
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    badgeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
    },
    roleBadge: {
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        marginRight: 10,
    },
    roleBadgeText: {
        color: '#8b5cf6',
        fontSize: 9,
        fontWeight: '900',
    },
    metadataText: {
        color: '#444',
        fontSize: 11,
        fontWeight: '600',
    },
    emptyContainer: {
        marginTop: 40,
        alignItems: 'center',
    },
    emptyText: {
        color: '#52525b',
        fontStyle: 'italic',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#111',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        padding: 24,
        paddingBottom: 40,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    modalTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
    },
    modalOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    },
    modalOptionText: {
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 12,
    },
});

export default ProfileScreen;
