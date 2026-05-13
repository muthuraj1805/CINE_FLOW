import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../components/Button';
import Input from '../components/Input';
import { auth } from '../services/firebase';
import { createTask, getUsers } from '../services/firestore';
import { createConversation, findExistingDirectConversation, sendMessage } from '../services/messengerService';

const CreateWorkScreen = ({ route, navigation }) => {
    const { projectId, phase, category, terms } = route.params;
    const [selectedTerm, setSelectedTerm] = useState(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [attachment, setAttachment] = useState(null);
    const [assignedUserId, setAssignedUserId] = useState('');
    const [users, setUsers] = useState([]);

    useEffect(() => {
        const loadUsers = async () => {
            const allUsers = await getUsers();
            setUsers(allUsers.filter(u => u.id !== auth.currentUser.uid));
        };
        loadUsers();
    }, []);

    const pickDocument = async () => {
        let result = await DocumentPicker.getDocumentAsync({
            type: ['image/*', 'video/*'],
            copyToCacheDirectory: true
        });
        if (!result.canceled) {
            setAttachment(result.assets[0]);
        }
    };

    const handleCreateWork = async () => {
        if (!selectedTerm || !title) {
            Alert.alert('Required', 'Please select a specific function and enter a title.');
            return;
        }

        setLoading(true);
        try {
            const workCode = Math.floor(1000 + Math.random() * 9000).toString();
            const taskData = {
                projectId,
                workCode,
                phase,
                category,
                function: selectedTerm,
                title,
                description,
                status: 'To-Do',
                createdBy: auth.currentUser.uid,
                assignedTo: assignedUserId || null,
                attachment: attachment ? attachment.uri : null,
                createdAt: new Date(),
            };

            await createTask(taskData);

            if (assignedUserId) {
                const targetUser = users.find(u => u.id === assignedUserId);
                let convId;
                const existing = await findExistingDirectConversation([auth.currentUser.uid, assignedUserId]);
                if (existing) {
                    convId = existing.id;
                } else {
                    convId = await createConversation({
                        type: 'direct',
                        members: [auth.currentUser.uid, assignedUserId],
                        title: targetUser?.username || 'Collaborator',
                    });
                }
                await sendMessage(convId, auth.currentUser.uid, `New Work Assigned: #${workCode} - ${title}`);
            }

            Alert.alert('Success', `Work #${workCode} created successfully!`, [
                { text: 'View Project', onPress: () => navigation.goBack() }
            ]);
        } catch (error) {
            Alert.alert('Error', error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <Text style={styles.headerTitle}>Create New Work</Text>
                <Text style={styles.headerSubtitle}>{phase} / {category}</Text>

                <Text style={styles.label}>1. Select Specific Function</Text>
                <View style={styles.termGrid}>
                    {terms.map((term, index) => (
                        <TouchableOpacity
                            key={index}
                            onPress={() => setSelectedTerm(term)}
                            style={[
                                styles.termChip,
                                selectedTerm === term && styles.activeTermChip
                            ]}
                        >
                            <Text style={[
                                styles.termText,
                                selectedTerm === term && styles.activeTermText
                            ]}>{term}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.formSection}>
                    <Text style={styles.label}>2. Work Details</Text>
                    <Input
                        label="Work Title"
                        value={title}
                        onChangeText={setTitle}
                        placeholder="e.g. Master Shot Prep"
                    />
                    <Input
                        label="Description / Special Instructions"
                        value={description}
                        onChangeText={setDescription}
                        placeholder="Detail what needs to be done..."
                        multiline
                        numberOfLines={4}
                    />

                    <Text style={styles.label}>3. Attach Reference</Text>
                    <TouchableOpacity style={styles.attachmentBox} onPress={pickDocument}>
                        {attachment ? (
                            <View style={styles.attachmentPreview}>
                                <Ionicons name="document-attach" size={24} color="#8b5cf6" />
                                <Text style={styles.attachmentName} numberOfLines={1}>{attachment.name}</Text>
                            </View>
                        ) : (
                            <View style={styles.attachmentPlaceholder}>
                                <Ionicons name="cloud-upload-outline" size={32} color="#666" />
                                <Text style={styles.attachmentText}>Upload Image or Video</Text>
                            </View>
                        )}
                    </TouchableOpacity>

                    <Text style={styles.label}>4. Assign Collaborator</Text>
                    <View style={styles.userList}>
                        {users.map(user => (
                            <TouchableOpacity
                                key={user.id}
                                style={[
                                    styles.userChip,
                                    assignedUserId === user.id && styles.activeUserChip
                                ]}
                                onPress={() => setAssignedUserId(user.id)}
                            >
                                <Text style={[
                                    styles.userText,
                                    assignedUserId === user.id && styles.activeUserText
                                ]}>@{user.username}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <Button
                    title={loading ? "Generating..." : "Generate Work Code"}
                    onPress={handleCreateWork}
                    disabled={loading}
                />
            </ScrollView>
        </View>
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
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
    },
    headerSubtitle: {
        color: '#8b5cf6',
        fontSize: 16,
        marginBottom: 30,
    },
    label: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 15,
        opacity: 0.8,
    },
    termGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 30,
    },
    termChip: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#333',
        marginRight: 10,
        marginBottom: 10,
        backgroundColor: 'rgba(255,255,255,0.05)',
    },
    activeTermChip: {
        backgroundColor: '#8b5cf6',
        borderColor: '#8b5cf6',
    },
    termText: {
        color: '#ccc',
        fontSize: 13,
    },
    activeTermText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    formSection: {
        marginTop: 10,
        marginBottom: 30,
    },
    attachmentBox: {
        height: 100,
        borderWidth: 1,
        borderColor: '#333',
        borderRadius: 12,
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 25,
        backgroundColor: 'rgba(255,255,255,0.02)',
    },
    attachmentPlaceholder: {
        alignItems: 'center',
    },
    attachmentText: {
        color: '#666',
        marginTop: 5,
        fontSize: 12,
    },
    attachmentPreview: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 10,
    },
    attachmentName: {
        color: '#8b5cf6',
        marginLeft: 10,
        fontSize: 14,
        fontWeight: 'bold',
    },
    userList: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginTop: 10,
    },
    userChip: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#333',
        marginRight: 8,
        marginBottom: 8,
    },
    activeUserChip: {
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
    },
    userText: {
        color: '#666',
        fontSize: 12,
    },
    activeUserText: {
        color: '#8b5cf6',
        fontWeight: 'bold',
    },
});

export default CreateWorkScreen;
