import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../../components/Button';
import GlassView from '../../components/ui/GlassView';
import { auth } from '../../services/firebase';
import { createSubmission, getSubmissionsByTask, updateTaskStatus } from '../../services/firestore';

const TaskDetailScreen = ({ route, navigation }) => {
  const { taskId, task: initialTask } = route.params || {};
  const [task, setTask] = useState(initialTask);
  const [loading, setLoading] = useState(!initialTask);
  const [uploading, setUploading] = useState(false);
  const [submissions, setSubmissions] = useState([]);

  const currentUserId = auth.currentUser?.uid;
  const isDirector = task?.createdBy === currentUserId;
  const isAssigned = task?.assignedTo === currentUserId;

  useEffect(() => {
    const loadData = async () => {
      if (taskId) {
        const subList = await getSubmissionsByTask(taskId);
        setSubmissions(subList.sort((a, b) => b.createdAt?.toDate() - a.createdAt?.toDate()));
      }
      setLoading(false);
    };
    loadData();
  }, [taskId]);

  const handleStatusChange = async (newStatus) => {
    try {
      await updateTaskStatus(taskId, newStatus);
      setTask({ ...task, status: newStatus });
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const handleUploadProof = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: 'image/*' });
      if (!result.canceled) {
        setUploading(true);
        const submissionData = {
          taskId,
          userId: currentUserId,
          fileName: result.assets[0].name,
          fileUri: result.assets[0].uri,
          comment: 'Submitted for review.',
          status: 'Pending',
          createdAt: new Date(),
        };
        const subId = await createSubmission(submissionData);
        setSubmissions([{ id: subId, ...submissionData }, ...submissions]);
        await handleStatusChange('Submitted');
        setUploading(false);
        Alert.alert('Success', 'Proof submitted successfully!');
      }
    } catch (error) {
      Alert.alert('Upload Failed', error.message);
      setUploading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {loading ? (
        <ActivityIndicator size="large" color="#8b5cf6" style={{ marginTop: 50 }} />
      ) : (
        <>
          <GlassView style={styles.mainCard}>
            <View style={styles.headerRow}>
              <Text style={styles.workCode}>#{task.workCode}</Text>
              <View style={[styles.statusBadge, styles[`status${task.status.replace(' ', '')}`]]}>
                <Text style={styles.statusText}>{task.status}</Text>
              </View>
            </View>
            <Text style={styles.title}>{task.title}</Text>
            <Text style={styles.categoryPath}>{task.phase} / {task.category} / {task.function}</Text>
            <Text style={styles.description}>{task.description || 'No detailed instructions provided.'}</Text>
          </GlassView>

          <View style={styles.actionSection}>
            {isAssigned && task.status === 'To-Do' && (
              <Button title="Start Work" onPress={() => handleStatusChange('In Progress')} />
            )}

            {isAssigned && (task.status === 'In Progress' || task.status === 'Requested Changes') && (
              <Button
                title={uploading ? "Uploading Proof..." : "Submit Proof"}
                onPress={handleUploadProof}
                disabled={uploading}
              />
            )}

            {isDirector && task.status === 'Submitted' && (
              <View style={styles.reviewRow}>
                <TouchableOpacity
                  style={[styles.reviewBtn, styles.approveBtn]}
                  onPress={() => handleStatusChange('Approved')}
                >
                  <Ionicons name="checkmark-circle" size={20} color="#fff" />
                  <Text style={styles.reviewBtnText}>Approve</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.reviewBtn, styles.rejectBtn]}
                  onPress={() => handleStatusChange('Requested Changes')}
                >
                  <Ionicons name="refresh-circle" size={20} color="#fff" />
                  <Text style={styles.reviewBtnText}>Fixes Needed</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <Text style={styles.sectionTitle}>Submission History</Text>
          {submissions.length === 0 ? (
            <Text style={{ color: '#666', fontStyle: 'italic' }}>No proofs submitted yet.</Text>
          ) : (
            submissions.map((v, idx) => (
              <GlassView key={v.id || idx} style={styles.versionCard}>
                <View style={styles.versionHeader}>
                  <Text style={styles.vTag}>V{submissions.length - idx}</Text>
                  <Text style={styles.vDate}>{v.createdAt?.toDate ? v.createdAt.toDate().toLocaleDateString() : 'Just now'}</Text>
                </View>
                <Text style={styles.vFile}><Ionicons name="attach" size={14} /> {v.fileName}</Text>
                <Text style={styles.vComment}>"{v.comment}"</Text>
              </GlassView>
            ))
          )}
        </>
      )}
      <View style={styles.footerSpace} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  scrollContent: {
    padding: 20,
  },
  mainCard: {
    padding: 20,
    marginBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  workCode: {
    color: '#8b5cf6',
    fontWeight: 'bold',
    fontSize: 18,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusToDo: { backgroundColor: '#333' },
  statusInProgress: { backgroundColor: '#06b6d4' },
  statusSubmitted: { backgroundColor: '#eab308' },
  statusApproved: { backgroundColor: '#10b981' },
  statusRequestedChanges: { backgroundColor: '#ef4444' },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  title: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  categoryPath: {
    color: '#666',
    fontSize: 14,
    marginBottom: 15,
  },
  description: {
    color: '#ccc',
    fontSize: 16,
    lineHeight: 24,
  },
  actionSection: {
    marginBottom: 30,
  },
  reviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  reviewBtn: {
    flex: 0.48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 12,
  },
  approveBtn: { backgroundColor: '#10b981' },
  rejectBtn: { backgroundColor: '#ef4444' },
  reviewBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  versionCard: {
    padding: 15,
    marginBottom: 12,
  },
  versionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  vTag: {
    color: '#8b5cf6',
    fontWeight: 'bold',
  },
  vDate: {
    color: '#666',
    fontSize: 12,
  },
  vFile: {
    color: '#06b6d4',
    fontSize: 14,
    marginBottom: 5,
  },
  vComment: {
    color: '#aaa',
    fontSize: 14,
    fontStyle: 'italic',
    marginBottom: 8,
  },
  vStatus: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  vError: { color: '#ef4444' },
  vSuccess: { color: '#10b981' },
  footerSpace: { height: 100 },
});

export default TaskDetailScreen;
