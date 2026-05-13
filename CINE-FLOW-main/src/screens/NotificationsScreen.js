import { Ionicons } from '@expo/vector-icons';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import GlassView from '../components/ui/GlassView';

const notifications = [
  { id: '1', type: 'approval', title: 'Task Approved', message: 'Your lighting setup task has been approved.', time: '2 hours ago' },
  { id: '2', type: 'assignment', title: 'New Task Assigned', message: 'You have a new task: Sound recording for scene 3.', time: '1 day ago' },
  { id: '3', type: 'mention', title: 'Mentioned in Chat', message: 'Director mentioned you in the Art team chat.', time: '3 days ago' },
  { id: '4', type: 'update', title: 'Project Update', message: 'New phase "Post-Production" has started.', time: '5 days ago' },
];

const getIcon = (type) => {
  switch (type) {
    case 'approval': return <Ionicons name="checkmark-circle" size={24} color="#10b981" />;
    case 'assignment': return <Ionicons name="clipboard" size={24} color="#8b5cf6" />;
    case 'mention': return <Ionicons name="at" size={24} color="#06b6d4" />;
    default: return <Ionicons name="notifications" size={24} color="#ccc" />;
  }
};

export default function NotificationsScreen() {
  const renderItem = ({ item }) => (
    <TouchableOpacity activeOpacity={0.7}>
      <GlassView style={styles.notificationItem}>
        <View style={styles.iconContainer}>{getIcon(item.type)}</View>
        <View style={styles.content}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.message}>{item.message}</Text>
          <Text style={styles.time}>{item.time}</Text>
        </View>
      </GlassView>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notifications</Text>
        <TouchableOpacity>
          <Text style={styles.markRead}>Clear All</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={notifications}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 40,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  markRead: {
    color: '#8b5cf6',
    fontWeight: '600',
  },
  list: {
    paddingHorizontal: 20,
  },
  notificationItem: {
    flexDirection: 'row',
    padding: 15,
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  message: {
    fontSize: 14,
    color: '#ccc',
    marginTop: 4,
    lineHeight: 20,
  },
  time: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
  },
});