import { Ionicons } from '@expo/vector-icons';
import { doc, setDoc } from 'firebase/firestore';
import { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../../components/Button';
import GlassView from '../../components/ui/GlassView';
import { useAuth } from '../../context/AuthContext';
import { auth, db } from '../../services/firebase';

const RoleSelectionScreen = ({ navigation }) => {
  const [selectedRole, setSelectedRole] = useState(null);
  const [loading, setLoading] = useState(false);
  const { refreshUser } = useAuth();

  const handleConfirm = async () => {
    if (!selectedRole) {
      Alert.alert('Selection Required', 'Please select a role to continue.');
      return;
    }
    setLoading(true);
    try {
      const userRef = doc(db, 'users', auth.currentUser.uid);
      await setDoc(userRef, { role: selectedRole }, { merge: true });
      await refreshUser();
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const RoleCard = ({ role, title, icon, description }) => (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => setSelectedRole(role)}
      style={[
        styles.cardWrapper,
        selectedRole === role && styles.cardSelected
      ]}
    >
      <GlassView style={styles.card}>
        <View style={[styles.iconContainer, selectedRole === role && styles.iconContainerSelected]}>
          <Ionicons name={icon} size={32} color={selectedRole === role ? '#fff' : '#8b5cf6'} />
        </View>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardDescription}>{description}</Text>
        {selectedRole === role && (
          <View style={styles.checkBadge}>
            <Ionicons name="checkmark-circle" size={24} color="#8b5cf6" />
          </View>
        )}
      </GlassView>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Join the Crew</Text>
        <Text style={styles.subtitle}>Select your primary role in the CineFlow ecosystem</Text>
      </View>

      <View style={styles.cardsContainer}>
        <RoleCard
          role="Director"
          title="Director"
          icon="videocam"
          description="Create projects, manage crews, and lead your cinematic vision."
        />
        <RoleCard
          role="Student"
          title="Student"
          icon="school"
          description="Join projects, build your portfolio, and learn from the best."
        />
      </View>

      <View style={styles.footer}>
        <Button
          title={loading ? "Confirming..." : "Confirm Selection"}
          onPress={handleConfirm}
          disabled={loading || !selectedRole}
          style={[styles.confirmBtn, !selectedRole && styles.confirmBtnDisabled]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    padding: 24,
    justifyContent: 'space-between',
  },
  header: {
    marginTop: 60,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#aaa',
    lineHeight: 22,
  },
  cardsContainer: {
    gap: 20,
  },
  cardWrapper: {
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  cardSelected: {
    borderColor: '#8b5cf6',
  },
  card: {
    padding: 20,
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 15,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainerSelected: {
    backgroundColor: '#8b5cf6',
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: '#888',
    lineHeight: 20,
  },
  checkBadge: {
    position: 'absolute',
    top: 15,
    right: 15,
  },
  footer: {
    marginBottom: 40,
  },
  confirmBtn: {
    height: 56,
  },
  confirmBtnDisabled: {
    opacity: 0.5,
  },
});

export default RoleSelectionScreen;