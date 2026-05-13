import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { createProject } from '../../services/firestore';
import { auth } from '../../services/firebase';
import Button from '../../components/Button';
import Input from '../../components/Input';

const CreateProjectScreen = ({ navigation }) => {
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreateProject = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a project title');
      return;
    }

    setLoading(true);
    try {
      await createProject({
        title: title.trim(),
        createdBy: auth.currentUser.uid,
        createdAt: new Date(),
      });
      Alert.alert('Success', 'Project created successfully');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create New Project</Text>
      <Input
        label="Project Title"
        value={title}
        onChangeText={setTitle}
        placeholder="Enter project title"
      />
      <Button
        title={loading ? 'Creating...' : 'Create Project'}
        onPress={handleCreateProject}
        disabled={loading}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 40,
    color: '#333',
  },
});

export default CreateProjectScreen;