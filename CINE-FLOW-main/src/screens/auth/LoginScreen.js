import { signInWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { auth } from '../../services/firebase';

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // helper with retry for auth calls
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

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    setLoading(true);
    try {
      await authWithRetry(signInWithEmailAndPassword, auth, email, password);
      console.log('LOGIN SUCCESS');
      // Navigator now handles redirection based on auth state and role
    } catch (error) {
      console.error('LOGIN ERROR', error);
      if (error.code === 'auth/email-already-in-use') {
        Alert.alert('Authentication Error', 'Email already in use.');
      } else if (error.code === 'auth/invalid-api-key') {
        Alert.alert('Configuration Error', 'Invalid Firebase API key.');
      } else if (error.code === 'auth/operation-not-allowed') {
        Alert.alert('Authentication Error', 'Operation not allowed. Enable Email/Password in Firebase Console.');
      } else if (error.code === 'auth/network-request-failed') {
        Alert.alert('Network Error', 'Network request failed. Check your connection.');
      } else if (error.code === 'auth/app-not-authorized') {
        Alert.alert('Configuration Error', 'App not authorized. Check API key restrictions.');
      } else {
        Alert.alert('Authentication Error', error.message || 'Unknown authentication error');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎥 CineFlow</Text>
      <View style={styles.form}>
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
        <Button title={loading ? 'Logging in...' : 'Login'} onPress={handleLogin} disabled={loading} />
        <Text style={styles.link} onPress={() => navigation.navigate('Signup')}>
          Don't have an account? Sign up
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

export default LoginScreen;