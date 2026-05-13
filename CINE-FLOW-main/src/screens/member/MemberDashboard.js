import { Ionicons } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import GlassView from '../../components/ui/GlassView';
import { auth } from '../../services/firebase';

const MemberDashboard = ({ navigation }) => {
  const handleLogout = async () => {
    await signOut(auth);
    navigation.replace('Login');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.welcome}>Welcome back,</Text>
        <Text style={styles.title}>Team Member</Text>
      </View>

      <View style={styles.grid}>
        <TouchableOpacity style={styles.cardWrapper} onPress={() => navigation.navigate('MyTasks')}>
          <GlassView style={styles.card}>
            <Ionicons name="clipboard" size={32} color="#8b5cf6" />
            <Text style={styles.cardText}>My Tasks</Text>
          </GlassView>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cardWrapper} onPress={() => navigation.navigate('Project Assistant')}>
          <GlassView style={styles.card}>
            <Ionicons name="sparkles" size={32} color="#06b6d4" />
            <Text style={styles.cardText}>AI Assistant</Text>
          </GlassView>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cardWrapper} onPress={() => navigation.navigate('Notifications')}>
          <GlassView style={styles.card}>
            <Ionicons name="notifications" size={32} color="#f59e0b" />
            <Text style={styles.cardText}>Alerts</Text>
          </GlassView>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cardWrapper} onPress={() => navigation.navigate('Profile')}>
          <GlassView style={styles.card}>
            <Ionicons name="person" size={32} color="#ec4899" />
            <Text style={styles.cardText}>Portfolio</Text>
          </GlassView>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  content: {
    padding: 20,
    paddingTop: 60,
  },
  header: {
    marginBottom: 40,
  },
  welcome: {
    color: '#666',
    fontSize: 18,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  cardWrapper: {
    width: '48%',
    marginBottom: 15,
  },
  card: {
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
  },
  cardText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 10,
  },
  logoutBtn: {
    marginTop: 40,
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333',
    alignItems: 'center',
  },
  logoutText: {
    color: '#ef4444',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default MemberDashboard;