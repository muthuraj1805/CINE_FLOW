import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import {
    Alert,
    Image,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { auth } from '../../services/firebase';
import { createProject } from '../../services/firestore';

const CreateProjectWizard = ({ navigation }) => {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [projectData, setProjectData] = useState({
        title: '',
        description: '',
        coverImage: null,
        isPrivate: false,
    });

    const handleNext = () => {
        if (step === 1 && !projectData.title.trim()) {
            Alert.alert('Error', 'Project title is required');
            return;
        }
        setStep(step + 1);
    };

    const handleBack = () => setStep(step - 1);

    const pickCoverImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [16, 9],
            quality: 0.85,
        });
        if (!result.canceled) {
            setProjectData({ ...projectData, coverImage: result.assets[0].uri });
        }
    };

    const uploadCoverImage = async (uri) => {
        const { getDownloadURL, ref, uploadBytes } = await import('firebase/storage');
        const { storage } = await import('../../services/firebase');
        const response = await fetch(uri);
        const blob = await response.blob();
        const storageRef = ref(storage, `covers/${Date.now()}`);
        await uploadBytes(storageRef, blob);
        return await getDownloadURL(storageRef);
    };

    const handleCreateProject = async () => {
        setLoading(true);
        try {
            let coverUrl = '';
            if (projectData.coverImage) {
                coverUrl = await uploadCoverImage(projectData.coverImage);
            }

            const defaultPhases = ['Pre-Production', 'Production', 'Post-Production'];
            const defaultTeams = ['Script', 'Casting', 'Camera', 'Lighting', 'Sound', 'Editing', 'VFX', 'Music'];

            const result = await createProject({
                ...projectData,
                coverImage: coverUrl,
                directorId: auth.currentUser.uid,
                phases: defaultPhases,
                teams: defaultTeams,
            });

            Alert.alert(
                'Project Created! 🎬',
                `Your Project Code is: ${result.shortId}\nShare this code with your team.`,
                [{ text: 'Setup Workflow →', onPress: () => navigation.navigate('PhaseSelection', { projectId: result.id }) }]
            );
        } catch (error) {
            Alert.alert('Error', error.message);
        } finally {
            setLoading(false);
        }
    };

    const renderStep = () => {
        switch (step) {
            case 1:
                return (
                    <View>
                        <Text style={styles.stepLabel}>STEP 1 OF 3</Text>
                        <Text style={styles.stepTitle}>Project Details</Text>

                        <Text style={styles.fieldLabel}>PROJECT TITLE</Text>
                        <View style={styles.inputBox}>
                            <TextInput
                                value={projectData.title}
                                onChangeText={(text) => setProjectData({ ...projectData, title: text })}
                                placeholder="e.g. Midnight Horizon"
                                placeholderTextColor="#444"
                                style={styles.input}
                            />
                        </View>

                        <View style={styles.switchRow}>
                            <View>
                                <Text style={styles.switchLabel}>Private Project</Text>
                                <Text style={styles.switchHint}>Only invited members can see this</Text>
                            </View>
                            <Switch
                                value={projectData.isPrivate}
                                onValueChange={(val) => setProjectData({ ...projectData, isPrivate: val })}
                                trackColor={{ false: '#222', true: '#8b5cf6' }}
                                thumbColor={projectData.isPrivate ? '#fff' : '#888'}
                            />
                        </View>
                    </View>
                );
            case 2:
                return (
                    <View>
                        <Text style={styles.stepLabel}>STEP 2 OF 3</Text>
                        <Text style={styles.stepTitle}>Cover Image</Text>
                        <Text style={styles.stepSubtitle}>Upload a cover image for your project. This will appear in the home feed and your profile.</Text>

                        <TouchableOpacity onPress={pickCoverImage} style={styles.coverUploadBox} activeOpacity={0.7}>
                            {projectData.coverImage ? (
                                <View style={{ width: '100%', height: '100%' }}>
                                    <Image
                                        source={{ uri: projectData.coverImage }}
                                        style={{ width: '100%', height: '100%', borderRadius: 18 }}
                                        resizeMode="cover"
                                    />
                                    <View style={styles.coverOverlay}>
                                        <Ionicons name="camera" size={22} color="#fff" />
                                        <Text style={styles.coverOverlayText}>Change Image</Text>
                                    </View>
                                </View>
                            ) : (
                                <>
                                    <Ionicons name="image-outline" size={42} color="#333" />
                                    <Text style={styles.uploadTitle}>Upload Cover Image</Text>
                                    <Text style={styles.uploadSubtitle}>16:9 ratio recommended</Text>
                                </>
                            )}
                        </TouchableOpacity>

                        <Text style={[styles.fieldLabel, { marginTop: 20 }]}>DESCRIPTION</Text>
                        <View style={[styles.inputBox, { minHeight: 100 }]}>
                            <TextInput
                                value={projectData.description}
                                onChangeText={(text) => setProjectData({ ...projectData, description: text })}
                                placeholder="Brief synopsis of your project..."
                                placeholderTextColor="#444"
                                style={[styles.input, { minHeight: 80 }]}
                                multiline
                                textAlignVertical="top"
                            />
                        </View>
                    </View>
                );
            case 3:
                return (
                    <View>
                        <Text style={styles.stepLabel}>STEP 3 OF 3</Text>
                        <Text style={styles.stepTitle}>Confirm & Launch</Text>

                        {projectData.coverImage ? (
                            <Image source={{ uri: projectData.coverImage }} style={styles.previewImage} resizeMode="cover" />
                        ) : (
                            <View style={styles.previewPlaceholder}>
                                <Ionicons name="film-outline" size={40} color="#333" />
                            </View>
                        )}

                        <View style={styles.summaryCard}>
                            <View style={styles.summaryRow}>
                                <Text style={styles.summaryKey}>Title</Text>
                                <Text style={styles.summaryVal}>{projectData.title}</Text>
                            </View>
                            <View style={styles.summaryDivider} />
                            <View style={styles.summaryRow}>
                                <Text style={styles.summaryKey}>Visibility</Text>
                                <View style={[styles.visTag, { backgroundColor: projectData.isPrivate ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)' }]}>
                                    <Text style={[styles.visTagText, { color: projectData.isPrivate ? '#ef4444' : '#10b981' }]}>
                                        {projectData.isPrivate ? '🔒 Private' : '🌐 Public'}
                                    </Text>
                                </View>
                            </View>
                            <View style={styles.summaryDivider} />
                            <View style={styles.summaryRow}>
                                <Text style={styles.summaryKey}>Phases</Text>
                                <Text style={styles.summaryVal}>Pre · Production · Post</Text>
                            </View>
                        </View>
                    </View>
                );
            default:
                return null;
        }
    };

    return (
        <View style={styles.container}>
            {/* Progress Bar */}
            <View style={styles.progressRow}>
                {[1, 2, 3].map((s) => (
                    <View
                        key={s}
                        style={[styles.progressBar, step >= s && styles.progressBarActive]}
                    />
                ))}
            </View>

            {renderStep()}

            {/* Button Row */}
            <View style={styles.buttonRow}>
                {step > 1 && (
                    <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
                        <Ionicons name="arrow-back" size={18} color="#666" />
                        <Text style={styles.backBtnText}>Back</Text>
                    </TouchableOpacity>
                )}
                <View style={{ flex: 1 }} />
                {step < 3 ? (
                    <TouchableOpacity style={styles.nextBtn} onPress={handleNext} activeOpacity={0.85}>
                        <Text style={styles.nextBtnText}>Next</Text>
                        <Ionicons name="arrow-forward" size={18} color="#fff" style={{ marginLeft: 8 }} />
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        style={[styles.createBtn, loading && { opacity: 0.6 }]}
                        onPress={handleCreateProject}
                        disabled={loading}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.nextBtnText}>{loading ? 'Creating...' : '🚀 Launch Project'}</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000', padding: 24 },
    progressRow: { flexDirection: 'row', gap: 8, marginBottom: 32 },
    progressBar: { flex: 1, height: 4, backgroundColor: '#1a1a1a', borderRadius: 2 },
    progressBarActive: { backgroundColor: '#8b5cf6' },
    stepLabel: { color: '#8b5cf6', fontSize: 11, fontWeight: '900', letterSpacing: 3, textTransform: 'uppercase', marginBottom: 6 },
    stepTitle: { color: '#fff', fontSize: 30, fontWeight: '900', letterSpacing: -0.5, marginBottom: 6 },
    stepSubtitle: { color: '#555', fontSize: 13, lineHeight: 20, marginBottom: 20 },
    fieldLabel: { color: '#555', fontSize: 10, fontWeight: '900', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8, marginTop: 20 },
    inputBox: { backgroundColor: '#0a0a0a', borderRadius: 16, borderWidth: 1.5, borderColor: '#1a1a1a', paddingHorizontal: 16, paddingVertical: 14 },
    input: { color: '#fff', fontSize: 16, fontWeight: '500' },
    switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#0a0a0a', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#1a1a1a', marginTop: 16 },
    switchLabel: { color: '#fff', fontSize: 16, fontWeight: '700' },
    switchHint: { color: '#555', fontSize: 11, marginTop: 2 },
    coverUploadBox: { width: '100%', height: 200, borderRadius: 20, borderWidth: 2, borderColor: '#1a1a1a', borderStyle: 'dashed', backgroundColor: '#050505', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
    coverOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.6)', padding: 10, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
    coverOverlayText: { color: '#fff', fontSize: 13, fontWeight: '700' },
    uploadTitle: { color: '#555', fontSize: 15, fontWeight: '700', marginTop: 10 },
    uploadSubtitle: { color: '#333', fontSize: 12, marginTop: 4 },
    previewImage: { width: '100%', height: 180, borderRadius: 20, marginBottom: 20 },
    previewPlaceholder: { width: '100%', height: 180, borderRadius: 20, backgroundColor: '#050505', borderWidth: 1, borderColor: '#1a1a1a', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
    summaryCard: { backgroundColor: '#0a0a0a', borderRadius: 20, borderWidth: 1, borderColor: '#1a1a1a', padding: 20 },
    summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
    summaryKey: { color: '#555', fontSize: 13 },
    summaryVal: { color: '#fff', fontSize: 13, fontWeight: '700' },
    summaryDivider: { height: 1, backgroundColor: '#111', marginVertical: 4 },
    visTag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    visTagText: { fontSize: 12, fontWeight: '800' },
    buttonRow: { flexDirection: 'row', alignItems: 'center', marginTop: 32 },
    backBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingRight: 12 },
    backBtnText: { color: '#666', fontSize: 15, marginLeft: 4, fontWeight: '600' },
    nextBtn: { backgroundColor: '#8b5cf6', paddingHorizontal: 28, paddingVertical: 14, borderRadius: 16, flexDirection: 'row', alignItems: 'center', shadowColor: '#8b5cf6', shadowOpacity: 0.4, shadowRadius: 10, elevation: 5 },
    nextBtnText: { color: '#fff', fontSize: 15, fontWeight: '900' },
    createBtn: { backgroundColor: '#7c3aed', paddingHorizontal: 28, paddingVertical: 14, borderRadius: 16, flexDirection: 'row', alignItems: 'center', shadowColor: '#8b5cf6', shadowOpacity: 0.5, shadowRadius: 12, elevation: 6 },
});

export default CreateProjectWizard;
