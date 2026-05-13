import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import GlassView from '../../components/ui/GlassView';
import { getSubmissions, updateSubmissionStatus, updateTaskStatus } from '../../services/firestore';

const ReviewSubmissionsScreen = () => {
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const subs = await getSubmissions();
      setSubmissions(subs);
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const handleReview = async (submission, status) => {
    try {
      await updateSubmissionStatus(submission.id, status);
      await updateTaskStatus(submission.taskId, status);
      Alert.alert('Review Complete', `Task has been ${status.toLowerCase()}.`);
      fetchSubmissions();
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const renderSubmission = ({ item }) => (
    <GlassView style={styles.submissionCard}>
      <View style={styles.cardHeader}>
        <Text style={styles.submissionTitle}>{item.taskTitle}</Text>
        <Ionicons name="document-text-outline" size={20} color="#8b5cf6" />
      </View>
      <Text style={styles.subText}>Submitted by: <Text style={styles.highlight}>{item.submittedBy}</Text></Text>
      <Text style={styles.subText}>File: <Text style={styles.fileName}>{item.fileName}</Text></Text>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.actionBtn, styles.approveBtn]}
          onPress={() => handleReview(item, 'Approved')}
        >
          <Ionicons name="checkmark" size={18} color="#fff" />
          <Text style={styles.btnText}>Approve</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, styles.rejectBtn]}
          onPress={() => handleReview(item, 'Rejected')}
        >
          <Ionicons name="close" size={18} color="#fff" />
          <Text style={styles.btnText}>Reject</Text>
        </TouchableOpacity>
      </View>
    </GlassView>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Submissions Review</Text>
      <FlatList
        data={submissions}
        renderItem={renderSubmission}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="documents-outline" size={60} color="#333" />
            <Text style={styles.emptyText}>No pending submissions to review.</Text>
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
  submissionCard: {
    padding: 20,
    marginBottom: 15,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  submissionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  subText: {
    color: '#666',
    fontSize: 14,
    marginTop: 4,
  },
  highlight: {
    color: '#ccc',
  },
  fileName: {
    color: '#8b5cf6',
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  approveBtn: {
    backgroundColor: '#10b981',
  },
  rejectBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  btnText: {
    color: '#fff',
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

export default ReviewSubmissionsScreen;