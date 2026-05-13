import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import GlassView from './ui/GlassView';

const KanbanView = ({ tasks, onTaskPress }) => {
    const statuses = ['To-Do', 'In Progress', 'Submitted', 'Approved'];

    const renderColumn = (status) => (
        <View key={status} style={styles.column}>
            <Text style={styles.columnTitle}>{status}</Text>
            {tasks.filter(t => t.status === status).map(task => (
                <TouchableOpacity key={task.id} onPress={() => onTaskPress(task)}>
                    <GlassView style={styles.taskCard}>
                        <Text style={styles.taskTitle}>{task.title}</Text>
                        <Text style={styles.taskUser}>{task.assignedTo}</Text>
                    </GlassView>
                </TouchableOpacity>
            ))}
        </View>
    );

    return (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.container}>
            {statuses.map(renderColumn)}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: 10,
    },
    column: {
        width: 250,
        marginRight: 20,
        backgroundColor: 'rgba(255,255,255,0.03)',
        borderRadius: 16,
        padding: 15,
    },
    columnTitle: {
        color: '#8b5cf6',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
        textTransform: 'uppercase',
    },
    taskCard: {
        padding: 15,
        marginBottom: 10,
    },
    taskTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    taskUser: {
        color: '#666',
        fontSize: 12,
        marginTop: 5,
    },
});

export default KanbanView;
