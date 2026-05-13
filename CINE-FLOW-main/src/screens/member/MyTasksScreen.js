import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import GlassView from '../../components/ui/GlassView';
import { auth } from '../../services/firebase';
import { getTasksByAssignedUser } from '../../services/firestore';

const MyTasksScreen = ({ navigation }) => {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const userTasks = await getTasksByAssignedUser(auth.currentUser?.uid);
      setTasks(userTasks);
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const renderTask = ({ item }) => (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => navigation.navigate('TaskDetail', { task: item })}
    >
      <GlassView style={styles.taskCard}>
        <View style={styles.taskInfo}>
          <Text style={styles.taskTitle}>{item.title}</Text>
          <Text style={styles.taskDeadline}>
            <Ionicons name="time-outline" size={14} color="#666" /> {item.deadline?.toDate?.().toDateString() || 'No Deadline'}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: item.status === 'Approved' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(139, 92, 246, 0.2)' }]}>
          <Text style={[styles.statusText, { color: item.status === 'Approved' ? '#10b981' : '#8b5cf6' }]}>{item.status}</Text>
        </View>
      </GlassView>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Assigned Tasks</Text>
      <FlatList
        data={tasks}
        renderItem={renderTask}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="cafe-outline" size={60} color="#333" />
            <Text style={styles.emptyText}>All clear! No pending tasks.</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    padding: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 25,
  },
  list: {
    paddingBottom: 20,
  },
  taskCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    marginBottom: 15,
  },
  taskInfo: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 6,
  },
  taskDeadline: {
    fontSize: 13,
    color: '#666',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  emptyContainer: {
    marginTop: 100,
    alignItems: 'center',
  },
  emptyText: {
    color: '#444',
    fontSize: 16,
    marginTop: 15,
  },
});

export default MyTasksScreen;