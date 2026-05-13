import { createUserWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { auth } from '../../services/firebase';
import { createUser } from '../../services/firestore';

const SignupScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // helper with retry
  const authWithRetry = async (fn, ...args) => {
    let attempt = 0;
    while (attempt < 2) {
      try {
        const result = await fn(...args);
        return result;
      } catch (err) {
        console.error('Auth attempt', attempt + 1, 'error', err);
        if (err.code === 'auth/network-request-failed') {
          attempt += 1;
          if (attempt < 2) continue;
        }
        throw err;
      }
    }
  };

  const handleSignup = async () => {
    if (!name || !email || !password) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      // AUTH
      const userCredential = await authWithRetry(createUserWithEmailAndPassword, auth, email, password);
      console.log('AUTH SUCCESS', userCredential);
      try {
        // FIRESTORE
        await createUser({
          uid: userCredential.user.uid,
          name,
          email,
          role: null,
        });
        console.log('FIRESTORE SUCCESS');
        // AuthContext will automatically redirect based on user state.
      } catch (firestoreError) {
        console.error('FIRESTORE ERROR', firestoreError);
        if (firestoreError.code === 'permission-denied') {
          Alert.alert('Database Permission Error', 'Firestore write failed: permission denied.\nCheck Firestore security rules.');
        } else if (firestoreError.message && firestoreError.message.includes('No document to update')) {
          Alert.alert('Database Error', 'Firestore database missing or invalid document write.');
        } else {
          Alert.alert('Database Error', firestoreError.message || 'Unknown Firestore error');
        }
        return;
      }
    } catch (authError) {
      console.error('AUTH ERROR', authError);
      if (authError.code === 'auth/email-already-in-use') {
        Alert.alert('Authentication Error', 'Email already in use.');
      } else if (authError.code === 'auth/invalid-api-key') {
        Alert.alert('Configuration Error', 'Invalid Firebase API key.');
      } else if (authError.code === 'auth/operation-not-allowed') {
        Alert.alert('Authentication Error', 'Operation not allowed. Enable Email/Password in Firebase Console.');
      } else if (authError.code === 'auth/network-request-failed') {
        Alert.alert('Network Error', 'Network request failed. Check your connection.');
      } else {
        Alert.alert('Authentication Error', authError.message || 'Unknown authentication error');
      }
      return;
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign Up</Text>
      <View style={styles.form}>
        <Input
          label="Full Name"
          value={name}
          onChangeText={setName}
          placeholder="Enter your full name"
        />
        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="Enter your email"
        />
        <Input
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Enter your password"
          secureTextEntry
        />
        <Button title={loading ? 'Signing up...' : 'Sign Up'} onPress={handleSignup} disabled={loading} />
        <Text style={styles.link} onPress={() => navigation.navigate('Login')}>
          Already have an account? Login
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#000000',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 40,
    color: '#8b5cf6',
  },
  form: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 20,
    borderRadius: 16,
  },
  link: {
    textAlign: 'center',
    color: '#06b6d4',
    marginTop: 20,
  },
});

export default SignupScreen;