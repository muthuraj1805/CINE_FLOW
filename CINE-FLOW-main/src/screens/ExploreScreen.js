import { Ionicons } from '@expo/vector-icons';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { db } from '../services/firebase';

const ExploreScreen = ({ navigation }) => {
    const [projects, setProjects] = useState([]);
    const [searchText, setSearchText] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Support both visibility string field AND legacy isPrivate boolean field
        const q = query(
            collection(db, 'projects'),
            where('visibility', '==', 'public')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const projectsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setProjects(projectsData);
            setLoading(false);
        }, (error) => {
            console.error('Explore Projects Snap Error:', error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const filtered = searchText.trim()
        ? projects.filter(p =>
            (p.title || '').toLowerCase().includes(searchText.toLowerCase()) ||
            (p.description || '').toLowerCase().includes(searchText.toLowerCase())
        )
        : projects;

    const renderProject = ({ item }) => (
        <TouchableOpacity
            style={styles.projectCard}
            onPress={() => navigation.navigate('ProjectDetails', { projectId: item.id })}
            activeOpacity={0.8}
        >
            <Image
                source={{ uri: item.coverImage || item.imageURL || 'https://images.unsplash.com/photo-1485163239214-58273775089c' }}
                style={styles.poster}
            />
            <View style={styles.projectInfo}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Text style={styles.projectTitle} numberOfLines={1}>{item.title}</Text>
                    <View style={styles.publicBadge}>
                        <Ionicons name="globe-outline" size={11} color="#10b981" />
                        <Text style={styles.publicBadgeText}>PUBLIC</Text>
                    </View>
                </View>
                <Text style={styles.projectSubtitle}>by @{(item.directorId || '').substring(0, 8)}</Text>
                <Text style={styles.projectDescription} numberOfLines={2}>
                    {item.description || 'A cinematic production in progress.'}
                </Text>
                <View style={styles.cardFooter}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <View style={styles.statusDot} />
                        <Text style={styles.statusText}>Active</Text>
                    </View>
                    <TouchableOpacity
                        style={styles.openBtn}
                        onPress={() => navigation.navigate('ProjectDetails', { projectId: item.id })}
                    >
                        <Text style={styles.openBtnText}>Open</Text>
                        <Ionicons name="arrow-forward" size={12} color="#8b5cf6" style={{ marginLeft: 4 }} />
                    </TouchableOpacity>
                </View>
            </View>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={styles.loader}>
                <ActivityIndicator color="#8b5cf6" size="large" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Discovery</Text>
                <View style={styles.searchBar}>
                    <Ionicons name="search" size={20} color="#666" />
                    <TextInput
                        placeholder="Search public productions..."
                        placeholderTextColor="#666"
                        style={styles.searchInput}
                        value={searchText}
                        onChangeText={setSearchText}
                    />
                    {searchText.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchText('')}>
                            <Ionicons name="close-circle" size={18} color="#555" />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            <FlatList
                data={filtered}
                renderItem={renderProject}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContainer}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={() => (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="search-outline" size={64} color="#111" />
                        <Text style={styles.emptyText}>No public projects yet.</Text>
                        <Text style={styles.emptySubText}>Switch a project to Public to see it here.</Text>
                    </View>
                )}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    loader: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' },
    header: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
    headerTitle: { fontSize: 34, fontWeight: '900', color: '#fff', letterSpacing: -1, marginBottom: 20 },
    searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0a0a0a', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 16, borderWidth: 1, borderColor: '#111' },
    searchInput: { flex: 1, color: '#fff', marginLeft: 12, fontSize: 16 },
    listContainer: { paddingHorizontal: 20, paddingBottom: 100 },
    projectCard: { backgroundColor: '#050505', borderRadius: 24, marginBottom: 20, overflow: 'hidden', borderWidth: 1, borderColor: '#111' },
    poster: { width: '100%', height: 180, backgroundColor: '#111' },
    projectInfo: { padding: 20 },
    projectTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', flex: 1, marginRight: 10 },
    projectSubtitle: { color: '#8b5cf6', fontSize: 13, fontWeight: 'bold', marginTop: 4 },
    projectDescription: { color: '#666', fontSize: 13, marginTop: 10, lineHeight: 18 },
    publicBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(16,185,129,0.1)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(16,185,129,0.3)' },
    publicBadgeText: { color: '#10b981', fontSize: 9, fontWeight: '900', marginLeft: 4, textTransform: 'uppercase' },
    cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, borderTopWidth: 1, borderTopColor: '#111', paddingTop: 15 },
    statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#10b981', marginRight: 6 },
    statusText: { color: '#aaa', fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase' },
    openBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(139,92,246,0.1)', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(139,92,246,0.2)' },
    openBtnText: { color: '#8b5cf6', fontSize: 12, fontWeight: 'bold' },
    emptyContainer: { alignItems: 'center', marginTop: 100 },
    emptyText: { color: '#333', marginTop: 15, fontSize: 16, fontWeight: '500' },
    emptySubText: { color: '#222', marginTop: 8, fontSize: 12, textAlign: 'center' },
});

export default ExploreScreen;
