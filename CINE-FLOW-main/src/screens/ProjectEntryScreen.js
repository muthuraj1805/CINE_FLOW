import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Button from '../components/Button';
import GlassView from '../components/ui/GlassView';
import { auth } from '../services/firebase';
import { joinProject } from '../services/firestore';

const ProjectEntryScreen = ({ navigation }) => {
    const [isJoining, setIsJoining] = useState(false);
    const [projectId, setProjectId] = useState('');
    const [loading, setLoading] = useState(false);

    const handleJoinProject = async () => {
        if (!projectId.trim()) {
            Alert.alert('Required', 'Please enter a Project ID.');
            return;
        }
        setLoading(true);
        try {
            const result = await joinProject(projectId.trim(), auth.currentUser.uid);
            if (result.success) {
                Alert.alert('Success', 'You have joined the project!', [
                    { text: 'OK', onPress: () => navigation.navigate('Home') }
                ]);
            } else {
                Alert.alert('Error', result.error || 'Project not found or invalid ID.');
            }
        } catch (error) {
            Alert.alert('Join Failed', error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            {!isJoining ? (
                <View style={styles.entryOptions}>
                    <Text style={styles.title}>Welcome to Production</Text>
                    <Text style={styles.subtitle}>Begin your cinematic journey</Text>

                    <TouchableOpacity
                        style={styles.optionBox}
                        onPress={() => navigation.navigate('CreateProjectWizard')}
                    >
                        <GlassView style={styles.glassOption}>
                            <View style={[styles.iconCircle, { backgroundColor: '#8b5cf6' }]}>
                                <Ionicons name="add" size={32} color="#fff" />
                            </View>
                            <Text style={styles.optionTitle}>Start New Production</Text>
                            <Text style={styles.optionDesc}>Create a private or public film project</Text>
                        </GlassView>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.optionBox}
                        onPress={() => setIsJoining(true)}
                    >
                        <GlassView style={styles.glassOption}>
                            <View style={[styles.iconCircle, { backgroundColor: '#06b6d4' }]}>
                                <Ionicons name="enter" size={32} color="#fff" />
                            </View>
                            <Text style={styles.optionTitle}>Join Crew</Text>
                            <Text style={styles.optionDesc}>Enter a Project ID to join a team</Text>
                        </GlassView>
                    </TouchableOpacity>
                </View>
            ) : (
                <GlassView style={styles.joinContainer}>
                    <TouchableOpacity onPress={() => setIsJoining(false)} style={styles.backBtn}>
                        <Ionicons name="arrow-back" size={24} color="#666" />
                    </TouchableOpacity>
                    <Text style={styles.joinTitle}>Join Project</Text>
                    <Text style={styles.joinSubtitle}>Enter the unique code shared by your Director</Text>

                    <TextInput
                        style={styles.input}
                        placeholder="e.g. CF-9921"
                        placeholderTextColor="#444"
                        value={projectId}
                        onChangeText={setProjectId}
                        autoCapitalize="characters"
                    />

                    <Button
                        title={loading ? "Verifying..." : "Confirm Join"}
                        onPress={handleJoinProject}
                        disabled={loading}
                    />
                </GlassView>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
        padding: 20,
        justifyContent: 'center',
    },
    entryOptions: {
        alignItems: 'center',
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
        textAlign: 'center',
    },
    subtitle: {
        color: '#666',
        fontSize: 16,
        marginTop: 8,
        marginBottom: 40,
    },
    optionBox: {
        width: '100%',
        marginBottom: 20,
    },
    glassOption: {
        padding: 25,
        alignItems: 'center',
    },
    iconCircle: {
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 15,
    },
    optionTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
    },
    optionDesc: {
        color: '#aaa',
        fontSize: 14,
        marginTop: 6,
        textAlign: 'center',
    },
    joinContainer: {
        padding: 30,
    },
    backBtn: {
        marginBottom: 20,
    },
    joinTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 10,
    },
    joinSubtitle: {
        color: '#8b5cf6',
        fontSize: 14,
        marginBottom: 30,
    },
    input: {
        borderWidth: 1,
        borderColor: '#333',
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 12,
        padding: 15,
        color: '#fff',
        fontSize: 20,
        textAlign: 'center',
        marginBottom: 25,
        letterSpacing: 2,
    },
});

export default ProjectEntryScreen;
