import { Ionicons } from '@expo/vector-icons';
import { collection, deleteDoc, doc, getDoc, getDocs, onSnapshot, query, updateDoc, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { auth, db } from '../services/firebase';
import { toggleProjectVisibility } from '../services/firestore';

const ProjectDetailsScreen = ({ route, navigation }) => {
    const { projectId } = route.params || {};
    const [project, setProject] = useState(null);
    const [activeTab, setActiveTab] = useState('Tasks');
    const [activePhase, setActivePhase] = useState('Pre-Production');
    const [loading, setLoading] = useState(true);
    const [toggling, setToggling] = useState(false);
    const [works, setWorks] = useState([]);
    const [members, setMembers] = useState([]);

    const phases = ['Pre-Production', 'Production', 'Post-Production'];

    // Determine visibility — supports both old 'isPrivate' boolean and new 'visibility' string field
    const getVisibility = (p) => {
        if (!p) return 'private';
        if (typeof p.visibility === 'string') return p.visibility;
        // Fallback: convert legacy isPrivate boolean
        return p.isPrivate === false ? 'public' : 'private';
    };

    const isPublic = getVisibility(project) === 'public';
    const isDirector = project?.directorId === auth.currentUser?.uid;

    const handleToggleVisibility = async () => {
        if (toggling) return;
        const newVisibility = isPublic ? 'private' : 'public';
        setToggling(true);
        try {
            await toggleProjectVisibility(projectId, newVisibility);
            setProject(prev => ({ ...prev, visibility: newVisibility, isPrivate: newVisibility === 'private' }));
            Alert.alert(
                newVisibility === 'public' ? '🌐 Now Public!' : '🔒 Now Private!',
                newVisibility === 'public'
                    ? 'Your project is now visible on the home feed.'
                    : 'Your project is now private.'
            );
        } catch (error) {
            console.error('Error toggling visibility:', error);
            Alert.alert('Error', 'Failed to update project visibility.');
        } finally {
            setToggling(false);
        }
    };

    const handleDeleteProject = () => {
        if (!isDirector) return;
        Alert.alert(
            '🗑️ Delete Project',
            `Are you sure you want to delete "${project?.title}"? This cannot be undone.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            // Delete the project document
                            await deleteDoc(doc(db, 'projects', projectId));

                            // Decrement projectsCreated count for the director
                            const uid = auth.currentUser?.uid;
                            if (uid) {
                                const usersQuery = query(collection(db, 'users'), where('uid', '==', uid));
                                const userSnap = await getDocs(usersQuery);
                                if (!userSnap.empty) {
                                    const userDocRef = doc(db, 'users', userSnap.docs[0].id);
                                    const currentCount = userSnap.docs[0].data().projectsCreated || 0;
                                    await updateDoc(userDocRef, {
                                        projectsCreated: Math.max(0, currentCount - 1),
                                    });
                                }
                            }

                            navigation.goBack();
                        } catch (error) {
                            console.error('Delete project error:', error);
                            Alert.alert('Error', 'Failed to delete project.');
                        }
                    },
                },
            ]
        );
    };

    const handleDeleteTask = (taskId, taskTitle) => {
        if (!isDirector) return;
        Alert.alert(
            '🗑️ Delete Task',
            `Delete "${taskTitle}"? This cannot be undone.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteDoc(doc(db, 'works', taskId));
                        } catch (error) {
                            console.error('Delete task error:', error);
                            Alert.alert('Error', 'Failed to delete task.');
                        }
                    },
                },
            ]
        );
    };

    useEffect(() => {
        if (!projectId) return;

        navigation.setOptions({
            headerRight: () => (
                <TouchableOpacity
                    onPress={() => navigation.navigate('MainTabs', { screen: 'Profile' })}
                    style={{ marginRight: 15 }}
                >
                    <Ionicons name="person-circle-outline" size={26} color="#8b5cf6" />
                </TouchableOpacity>
            ),
        });

        const fetchProject = async () => {
            const docRef = doc(db, 'projects', projectId);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                setProject({ id: docSnap.id, ...docSnap.data() });
            }
            setLoading(false);
        };
        fetchProject();

        const worksQuery = query(collection(db, 'works'), where('projectId', '==', projectId));
        const unsubWorks = onSnapshot(worksQuery, (snapshot) => {
            setWorks(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
        }, (error) => { console.error('Works Snap Error:', error); });

        const membersQuery = query(collection(db, 'projectMembers'), where('projectId', '==', projectId));
        const unsubMembers = onSnapshot(membersQuery, (snapshot) => {
            setMembers(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
        }, (error) => { console.error('Members Snap Error:', error); });

        return () => {
            unsubWorks();
            unsubMembers();
        };
    }, [projectId]);

    if (loading || !project) {
        return (
            <View style={styles.loader}>
                <ActivityIndicator color="#8b5cf6" size="large" />
            </View>
        );
    }

    const filteredWorks = works.filter(w => w.phase === activePhase);

    const renderTaskItem = (item) => (
        <TouchableOpacity key={item.id} style={styles.taskCard} activeOpacity={0.7}>
            <View style={styles.taskHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                    <Ionicons name="git-pull-request-outline" size={18} color="#a855f7" />
                    <Text style={styles.taskTitle} numberOfLines={1}>{item.title}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={[styles.statusBadge, { backgroundColor: item.status === 'Done' ? 'rgba(16,185,129,0.1)' : 'rgba(139,92,246,0.1)' }]}>
                        <View style={[styles.statusDot, { backgroundColor: item.status === 'Done' ? '#10b981' : '#8b5cf6' }]} />
                        <Text style={[styles.statusText, { color: item.status === 'Done' ? '#10b981' : '#8b5cf6' }]}>{item.status}</Text>
                    </View>
                    {isDirector && (
                        <TouchableOpacity
                            onPress={() => handleDeleteTask(item.id, item.title)}
                            style={styles.taskDeleteBtn}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <Ionicons name="trash-outline" size={16} color="#ef4444" />
                        </TouchableOpacity>
                    )}
                </View>
            </View>
            <Text style={styles.taskDesc} numberOfLines={2}>{item.description}</Text>
            <View style={styles.taskFooter}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={styles.roleTag}><Text style={styles.roleTagText}>{item.role}</Text></View>
                    <Text style={styles.deptText}>in {item.department}</Text>
                </View>
                <Text style={styles.taskUser}>@{(item.assignedUserId || '').substring(0, 8)}</Text>
            </View>
        </TouchableOpacity>
    );

    const renderTabContent = () => {
        switch (activeTab) {
            case 'Tasks':
                return (
                    <View>
                        <View style={styles.sectionHeader}>
                            <View>
                                <Text style={styles.sectionTitle}>Workflow</Text>
                                <Text style={styles.sectionSubtitle}>{filteredWorks.length} active tasks in {activePhase}</Text>
                            </View>
                            {isDirector && (
                                <TouchableOpacity
                                    onPress={() => navigation.navigate('PhaseSelection', { projectId })}
                                    style={styles.addWorkBtn}
                                >
                                    <Ionicons name="add" size={20} color="white" />
                                    <Text style={styles.addWorkBtnText}>ADD WORK</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                        {filteredWorks.length > 0 ? (
                            filteredWorks.map(item => renderTaskItem(item))
                        ) : (
                            <View style={styles.emptyState}>
                                <Ionicons name="documents-outline" size={48} color="#333" />
                                <Text style={styles.emptyText}>No tasks for this phase yet.</Text>
                                {isDirector && (
                                    <TouchableOpacity
                                        onPress={() => navigation.navigate('PhaseSelection', { projectId })}
                                        style={styles.emptyActionBtn}
                                    >
                                        <Text style={styles.emptyActionText}>Assign First Task</Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        )}
                    </View>
                );
            case 'Team':
                return (
                    <View>
                        <View style={styles.sectionHeader}>
                            <View>
                                <Text style={styles.sectionTitle}>Production Team</Text>
                                <Text style={styles.sectionSubtitle}>{members.length + 1} collaborators</Text>
                            </View>
                        </View>
                        <TouchableOpacity style={styles.memberCard} activeOpacity={0.7}>
                            <Image
                                source={{ uri: 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png' }}
                                style={styles.memberAvatar}
                            />
                            <View style={{ flex: 1 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <Text style={styles.memberName}>Director</Text>
                                    <View style={styles.ownerBadge}><Text style={styles.ownerBadgeText}>Owner</Text></View>
                                </View>
                                <Text style={styles.memberId}>@{(project.directorId || '').substring(0, 8)}</Text>
                            </View>
                        </TouchableOpacity>
                        {members.map((m) => (
                            <TouchableOpacity key={m.id} style={styles.memberCard} activeOpacity={0.7}>
                                <View style={styles.memberAvatarPlaceholder}>
                                    <Text style={styles.avatarInitial}>{(m.role || 'M')[0]}</Text>
                                </View>
                                <View>
                                    <Text style={styles.memberName}>{m.role}</Text>
                                    <Text style={styles.memberId}>@{(m.userId || '').substring(0, 8)}</Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                );
            case 'Media':
                const mediaItems = works.filter(w => w.referenceMediaURL);
                return (
                    <View>
                        <View style={styles.sectionHeader}>
                            <View>
                                <Text style={styles.sectionTitle}>Media Repository</Text>
                                <Text style={styles.sectionSubtitle}>{mediaItems.length} assets uploaded</Text>
                            </View>
                        </View>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                            {mediaItems.map(w => (
                                <View key={w.id} style={styles.mediaContainer}>
                                    <Image source={{ uri: w.referenceMediaURL }} style={styles.mediaThumb} />
                                    <Text style={styles.mediaLabel} numberOfLines={1}>{w.title}</Text>
                                </View>
                            ))}
                        </View>
                        {mediaItems.length === 0 && (
                            <View style={styles.emptyState}>
                                <Ionicons name="images-outline" size={48} color="#333" />
                                <Text style={styles.emptyText}>No media attachments found.</Text>
                            </View>
                        )}
                    </View>
                );
            default:
                return null;
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false} stickyHeaderIndices={[2]}>
                {/* Header Banner */}
                <View>
                    <Image
                        source={{ uri: project.coverImage || project.imageURL || 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80' }}
                        style={styles.banner}
                    />
                    <View style={styles.bannerGradient} />
                </View>

                {/* Project Info */}
                <View style={styles.mainContent}>
                    <View style={styles.headerInfo}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Text style={[styles.projectTitle, { flex: 1 }]}>{project.title}</Text>
                            {isDirector && (
                                <TouchableOpacity
                                    onPress={handleDeleteProject}
                                    style={styles.deleteProjectBtn}
                                >
                                    <Ionicons name="trash-outline" size={20} color="#ef4444" />
                                </TouchableOpacity>
                            )}
                        </View>

                        {/* Visibility Badge + Toggle Button Row */}
                        <View style={styles.visibilityRow}>
                            <View style={[styles.visibilityBadge, isPublic && styles.visibilityBadgePublic]}>
                                <Ionicons
                                    name={isPublic ? 'globe-outline' : 'lock-closed'}
                                    size={12}
                                    color={isPublic ? '#10b981' : '#8b5cf6'}
                                />
                                <Text style={[styles.visibilityText, isPublic && styles.visibilityTextPublic]}>
                                    {isPublic ? 'PUBLIC' : 'PRIVATE'}
                                </Text>
                            </View>

                            {/* Toggle button — visible to EVERYONE but only functional for director */}
                            {isDirector && (
                                <TouchableOpacity
                                    onPress={handleToggleVisibility}
                                    disabled={toggling}
                                    style={[styles.toggleBtn, isPublic && styles.toggleBtnPublic]}
                                    activeOpacity={0.8}
                                >
                                    <Ionicons
                                        name={isPublic ? 'lock-closed-outline' : 'globe-outline'}
                                        size={13}
                                        color="#fff"
                                        style={{ marginRight: 5 }}
                                    />
                                    <Text style={styles.toggleBtnText}>
                                        {toggling
                                            ? 'Updating...'
                                            : isPublic
                                                ? 'Switch to Private'
                                                : 'Switch to Public'
                                        }
                                    </Text>
                                </TouchableOpacity>
                            )}
                        </View>

                        <Text style={styles.projectDirector}>
                            Created by <Text style={{ color: '#fff' }}>@{(project.directorId || '').substring(0, 8)}</Text>
                        </Text>
                        <Text style={styles.descriptionText} numberOfLines={3}>
                            {project.description || 'No project description provided yet.'}
                        </Text>
                    </View>
                </View>

                {/* Sticky Tab Nav */}
                <View style={styles.stickyNavContainer}>
                    <View style={styles.tabNav}>
                        {[
                            { id: 'Tasks', icon: 'list-outline' },
                            { id: 'Team', icon: 'people-outline' },
                            { id: 'Media', icon: 'folder-open-outline' },
                        ].map((tab) => (
                            <TouchableOpacity
                                key={tab.id}
                                onPress={() => setActiveTab(tab.id)}
                                style={[styles.tabButton, activeTab === tab.id && styles.activeTabButton]}
                            >
                                <Ionicons name={tab.icon} size={18} color={activeTab === tab.id ? '#fff' : '#666'} style={{ marginRight: 6 }} />
                                <Text style={[styles.tabText, activeTab === tab.id && styles.activeTabText]}>{tab.id}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {activeTab === 'Tasks' && (
                        <View style={styles.phaseNav}>
                            {phases.map((p) => (
                                <TouchableOpacity
                                    key={p}
                                    onPress={() => setActivePhase(p)}
                                    style={[styles.phaseButton, activePhase === p && styles.activePhaseButton]}
                                >
                                    <Text style={[styles.phaseText, activePhase === p && styles.activePhaseText]}>
                                        {p.split('-')[0]}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}
                </View>

                {/* Content */}
                <View style={styles.contentPadding}>
                    {renderTabContent()}
                </View>
            </ScrollView>

            <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('Chat', { conversationId: projectId, title: project.title })}
                activeOpacity={0.8}
            >
                <Ionicons name="chatbubbles" size={26} color="#fff" />
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    loader: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' },
    banner: { width: '100%', height: 240 },
    bannerGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 100, backgroundColor: 'rgba(0,0,0,0.8)' },
    mainContent: { paddingHorizontal: 20, marginTop: -40 },
    headerInfo: { marginBottom: 20 },
    projectTitle: { color: 'white', fontSize: 32, fontWeight: '900', letterSpacing: -1, marginBottom: 10 },
    deleteProjectBtn: { padding: 8, backgroundColor: 'rgba(239,68,68,0.1)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(239,68,68,0.2)', marginLeft: 10 },
    projectDirector: { color: '#888', fontSize: 13, marginTop: 10, fontWeight: '500' },
    descriptionText: { color: '#aaa', fontSize: 14, marginTop: 12, lineHeight: 20 },

    // Visibility row
    visibilityRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
    visibilityBadge: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: 'rgba(139,92,246,0.1)',
        paddingHorizontal: 10, paddingVertical: 5,
        borderRadius: 10, borderWidth: 1, borderColor: 'rgba(139,92,246,0.2)',
    },
    visibilityBadgePublic: {
        backgroundColor: 'rgba(16,185,129,0.1)',
        borderColor: 'rgba(16,185,129,0.3)',
    },
    visibilityText: { color: '#8b5cf6', fontSize: 11, fontWeight: '900', marginLeft: 6, textTransform: 'uppercase' },
    visibilityTextPublic: { color: '#10b981' },

    // Toggle button
    toggleBtn: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#7c3aed',
        paddingHorizontal: 12, paddingVertical: 7,
        borderRadius: 12,
        elevation: 4,
        shadowColor: '#8b5cf6', shadowOpacity: 0.5, shadowRadius: 6, shadowOffset: { width: 0, height: 3 },
    },
    toggleBtnPublic: {
        backgroundColor: '#065f46',
    },
    toggleBtnText: { color: '#fff', fontSize: 11, fontWeight: '800', letterSpacing: 0.3 },

    stickyNavContainer: { backgroundColor: '#000', paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: '#111' },
    tabNav: { flexDirection: 'row', paddingVertical: 15 },
    tabButton: { flexDirection: 'row', alignItems: 'center', marginRight: 25, paddingBottom: 4 },
    activeTabButton: { borderBottomWidth: 2, borderBottomColor: '#a855f7' },
    tabText: { color: '#666', fontWeight: 'bold', fontSize: 15 },
    activeTabText: { color: 'white' },

    phaseNav: { flexDirection: 'row', marginBottom: 15, backgroundColor: '#0a0a0a', borderRadius: 12, padding: 3, borderWidth: 1, borderColor: '#1a1a1a' },
    phaseButton: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 10 },
    activePhaseButton: { backgroundColor: '#1a1a1a' },
    phaseText: { color: '#666', fontWeight: 'bold', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 },
    activePhaseText: { color: '#a855f7' },

    contentPadding: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 100 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
    sectionTitle: { color: 'white', fontSize: 20, fontWeight: '900' },
    sectionSubtitle: { color: '#666', fontSize: 12, marginTop: 2 },
    addWorkBtn: { backgroundColor: '#8b5cf6', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, shadowColor: '#8b5cf6', shadowOpacity: 0.3, shadowRadius: 10 },
    addWorkBtnText: { color: 'white', fontWeight: '900', fontSize: 11, marginLeft: 4 },

    taskCard: { backgroundColor: '#050505', borderWidth: 1, borderColor: '#111', borderRadius: 24, padding: 20, marginBottom: 16 },
    taskHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
    taskTitle: { color: 'white', fontWeight: 'bold', fontSize: 18, marginLeft: 10 },
    statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
    statusDot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
    statusText: { fontSize: 10, fontWeight: '900', textTransform: 'uppercase' },
    taskDesc: { color: '#888', fontSize: 14, marginBottom: 18, lineHeight: 20 },
    taskFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    roleTag: { backgroundColor: '#111', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, borderWidth: 1, borderColor: '#1a1a1a' },
    roleTagText: { color: '#a855f7', fontSize: 11, fontWeight: 'bold' },
    deptText: { color: '#444', fontSize: 11, marginLeft: 8 },
    taskUser: { color: '#666', fontSize: 11, fontWeight: 'bold' },
    taskDeleteBtn: { marginLeft: 10, padding: 4, backgroundColor: 'rgba(239,68,68,0.1)', borderRadius: 8, borderWidth: 1, borderColor: 'rgba(239,68,68,0.2)' },

    memberCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#050505', padding: 16, borderRadius: 20, marginBottom: 12, borderWidth: 1, borderColor: '#111' },
    memberAvatar: { width: 44, height: 44, borderRadius: 22, marginRight: 15 },
    memberAvatarPlaceholder: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#111', alignItems: 'center', justifyContent: 'center', marginRight: 15, borderWidth: 1, borderColor: '#1a1a1a' },
    avatarInitial: { color: '#a855f7', fontWeight: '900', fontSize: 18 },
    memberName: { color: 'white', fontWeight: 'bold', fontSize: 16 },
    memberId: { color: '#444', fontSize: 12, marginTop: 2 },
    ownerBadge: { backgroundColor: 'rgba(139,92,246,0.1)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginLeft: 10 },
    ownerBadgeText: { color: '#8b5cf6', fontSize: 9, fontWeight: '900' },

    mediaContainer: { width: '48%', marginBottom: 20 },
    mediaThumb: { width: '100%', height: 120, borderRadius: 16, backgroundColor: '#111' },
    mediaLabel: { color: '#aaa', fontSize: 12, marginTop: 8, fontWeight: '500' },

    emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60, backgroundColor: '#050505', borderRadius: 30, borderWidth: 1, borderColor: '#111', borderStyle: 'dashed' },
    emptyText: { color: '#444', textAlign: 'center', marginTop: 15, fontSize: 15, fontWeight: '500' },
    emptyActionBtn: { marginTop: 20, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12, backgroundColor: '#111' },
    emptyActionText: { color: '#8b5cf6', fontWeight: 'bold' },

    fab: { position: 'absolute', bottom: 30, right: 24, backgroundColor: '#8b5cf6', width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', elevation: 8, shadowColor: '#8b5cf6', shadowOpacity: 0.4, shadowRadius: 12 },
});

export default ProjectDetailsScreen;
