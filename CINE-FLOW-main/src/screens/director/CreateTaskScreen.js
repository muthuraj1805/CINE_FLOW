import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import Button from '../../components/Button';
import Input from '../../components/Input';
import GlassView from '../../components/ui/GlassView';
import { auth } from '../../services/firebase';
import { createTask } from '../../services/firestore';

const CreateTaskScreen = ({ navigation }) => {
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [deadline, setDeadline] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreateTask = async () => {
    if (!title.trim() || !projectId.trim() || !assignedTo.trim() || !deadline.trim()) {
      Alert.alert('Incomplete', 'Please fill all production details.');
      return;
    }

    setLoading(true);
    try {
      await createTask({
        title: title.trim(),
        projectId: projectId.trim(),
        assignedTo: assignedTo.trim(),
        deadline: new Date(deadline),
        status: 'To-Do',
        createdBy: auth.currentUser.uid,
      });
      Alert.alert('Task Assigned', 'New production task has been created.');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Production Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>New Task Assignment</Text>

      <GlassView style={styles.formCard}>
        <Input
          label="Production Title"
          value={title}
          onChangeText={setTitle}
          placeholder="e.g., Scene 4 Color Grading"
        />
        <Input
          label="Project Identifier"
          value={projectId}
          onChangeText={setProjectId}
          placeholder="Enter ID"
        />
        <Input
          label="Assign to (Email)"
          value={assignedTo}
          onChangeText={setAssignedTo}
          placeholder="crew@cineflow.com"
        />
        <Input
          label="Submission Deadline"
          value={deadline}
          onChangeText={setDeadline}
          placeholder="YYYY-MM-DD"
        />

        <View style={styles.btnContainer}>
          <Button
            title={loading ? 'Assigning...' : 'Broadcast Task'}
            onPress={handleCreateTask}
            disabled={loading}
          />
        </View>
      </GlassView>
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
    paddingTop: 40,
    justifyContent: 'center',
    minHeight: '100%',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 30,
    textAlign: 'center',
  },
  formCard: {
    padding: 20,
  },
  btnContainer: {
    marginTop: 20,
  },
});

export default CreateTaskScreen;