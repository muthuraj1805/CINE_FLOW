import { Ionicons } from '@expo/vector-icons';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import ActivityFeedCard from '../../components/ActivityFeedCard';
import GlassView from '../../components/ui/GlassView';
import { db } from '../../services/firebase';

// 👇 Keep the original static activity feed items here
const staticFeedData = [
  {
    id: 'static-1',
    title: 'New Poster Concept Submitted',
    description: 'Check out the latest poster design for our film project.',
    user: 'Alice Johnson',
    role: 'Art Director',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
    image: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=600',
    isProject: false,
  },
  {
    id: 'static-2',
    title: 'Sound Team Uploaded Proof',
    description: 'Audio recording for scene 5 is ready for review.',
    user: 'Bob Smith',
    role: 'Sound Engineer',
    avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=150',
    image: 'https://images.unsplash.com/photo-1514525253344-a812df99a86c?auto=format&fit=crop&q=80&w=600',
    isProject: false,
  },
  {
    id: 'static-3',
    title: 'New Script Revision',
    description: 'Scene 12 has been updated with new dialogue. Please review the changes.',
    user: 'John Doe',
    role: 'Screenwriter',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
    image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=600',
    isProject: false,
  },
];

const HomeScreen = ({ navigation }) => {
  const [publicProjects, setPublicProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'projects'),
      where('visibility', '==', 'public')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const projectsData = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          title: data.title || 'Untitled Project',
          description: data.description || 'A new public project on CineFlow.',
          user: `@${(data.directorId || 'unknown').substring(0, 8)}`,
          role: 'Director',
          avatar: 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png',
          image: data.coverImage || data.imageURL || 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80',
          isProject: true,
          projectId: doc.id,
          likesCount: data.likesCount || 0,
          commentsCount: data.commentsCount || 0,
          sharesCount: data.sharesCount || 0,
        };
      });
      setPublicProjects(projectsData);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching public projects:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Public projects appear first, then static feed items
  const combinedFeed = [...publicProjects, ...staticFeedData];

  const renderItem = ({ item }) => (
    <TouchableOpacity
      activeOpacity={item.isProject ? 0.9 : 1}
      onPress={() => item.isProject
        ? navigation.navigate('ProjectDetails', { projectId: item.projectId })
        : null
      }
    >
      <ActivityFeedCard item={item} />
      {item.isProject && (
        <View style={styles.projectBanner}>
          <Ionicons name="globe-outline" size={13} color="#10b981" />
          <Text style={styles.projectBannerText}>Public Project · Tap to view</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <GlassView style={styles.topNav}>
        <TouchableOpacity onPress={() => navigation.navigate('Project Assistant')}>
          <Ionicons name="sparkles" size={24} color="#8b5cf6" />
        </TouchableOpacity>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#ccc" />
          <TextInput
            placeholder="Search production data..."
            placeholderTextColor="#666"
            style={styles.searchInput}
          />
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('MessengerList')}>
          <Ionicons name="chatbubbles" size={24} color="#8b5cf6" />
        </TouchableOpacity>
      </GlassView>

      <FlatList
        data={combinedFeed}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.feed}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          publicProjects.length > 0 ? (
            <View style={styles.sectionLabel}>
              <Ionicons name="globe-outline" size={14} color="#10b981" />
              <Text style={styles.sectionLabelText}>Public Projects</Text>
            </View>
          ) : null
        }
      />

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('Create')}>
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    paddingTop: 50,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    paddingHorizontal: 10,
    marginHorizontal: 10,
  },
  searchInput: { flex: 1, color: '#fff', marginLeft: 10 },
  feed: { padding: 10 },
  sectionLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginBottom: 4,
  },
  sectionLabelText: {
    color: '#10b981',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginLeft: 6,
  },
  projectBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16,185,129,0.08)',
    marginHorizontal: 15,
    marginTop: -12,
    marginBottom: 8,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: 'rgba(16,185,129,0.15)',
  },
  projectBannerText: {
    color: '#10b981',
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 6,
  },
  fab: {
    position: 'absolute',
    bottom: 80,
    right: 20,
    backgroundColor: '#8b5cf6',
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },
});

export default HomeScreen;