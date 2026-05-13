import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { auth, db, storage } from '../../services/firebase';

const TaskCreationScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { projectId, phase, role, department } = route.params as any;

    const [loading, setLoading] = useState(false);
    const [assignedUserId, setAssignedUserId] = useState('');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [attachment, setAttachment] = useState<string | null>(null);

    const pickMedia = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.All,
            allowsEditing: false,
            quality: 0.8,
        });
        if (!result.canceled) {
            setAttachment(result.assets[0].uri);
        }
    };

    const uploadMedia = async (uri: string) => {
        const response = await fetch(uri);
        const blob = await response.blob();
        const filename = `works/${projectId}/${Date.now()}`;
        const storageRef = ref(storage, filename);
        await uploadBytes(storageRef, blob);
        return await getDownloadURL(storageRef);
    };

    const handleAssign = async () => {
        if (!assignedUserId.trim()) {
            Alert.alert('Missing Info', 'Please enter the User ID of the person to assign.');
            return;
        }
        if (!title.trim()) {
            Alert.alert('Missing Info', 'Please enter a work title.');
            return;
        }
        if (!description.trim()) {
            Alert.alert('Missing Info', 'Please enter a description / requirement.');
            return;
        }

        setLoading(true);
        try {
            const user = auth.currentUser;
            if (!user) throw new Error('Not authenticated');

            let mediaUrl = '';
            if (attachment) {
                mediaUrl = await uploadMedia(attachment);
            }

            const workCode = Math.random().toString(36).substring(2, 8).toUpperCase();

            await addDoc(collection(db, 'works'), {
                workId: workCode,
                projectId,
                phase,
                department,
                role,
                title: title.trim(),
                description: description.trim(),
                assignedUserId: assignedUserId.trim(),
                referenceMediaURL: mediaUrl,
                createdBy: user.uid,
                createdAt: serverTimestamp(),
                status: 'To-Do',
            });

            Alert.alert(
                '✅ Task Assigned!',
                `Work Code: ${workCode}\n\nShare this code with the team member so they can find their task.`,
                [{ text: 'Done', onPress: () => (navigation as any).navigate('ProjectDetails', { projectId }) }]
            );
        } catch (error: any) {
            console.error('Task Assignment Error:', error);
            Alert.alert('Error', error.message || 'Failed to assign task');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.safe}>
            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => (navigation as any).goBack()} style={styles.backBtn}>
                        <Ionicons name="arrow-back" size={22} color="#a855f7" />
                    </TouchableOpacity>
                    <View style={styles.headerText}>
                        <Text style={styles.stepLabel}>STEP 4 OF 4</Text>
                        <Text style={styles.title}>Assign Task</Text>
                        <View style={styles.tagRow}>
                            <View style={styles.phaseBadge}>
                                <Text style={styles.phaseBadgeText}>{phase}</Text>
                            </View>
                            <View style={styles.roleBadge}>
                                <Text style={styles.roleBadgeText}>{role}</Text>
                            </View>
                        </View>
                        <Text style={styles.deptLabel}>{department}</Text>
                    </View>
                </View>

                <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
                    {/* User ID Field */}
                    <View style={styles.section}>
                        <Text style={styles.fieldLabel}>
                            <Ionicons name="person-outline" size={13} color="#8b5cf6" /> ASSIGN TO — USER ID
                        </Text>
                        <View style={styles.inputBox}>
                            <TextInput
                                value={assignedUserId}
                                onChangeText={setAssignedUserId}
                                placeholder="Paste the team member's User ID..."
                                placeholderTextColor="#333"
                                style={styles.input}
                                autoCapitalize="none"
                            />
                        </View>
                        <Text style={styles.hint}>The member can find their User ID in their Profile settings.</Text>
                    </View>

                    {/* Work Title */}
                    <View style={styles.section}>
                        <Text style={styles.fieldLabel}>
                            <Ionicons name="create-outline" size={13} color="#8b5cf6" /> WORK TITLE
                        </Text>
                        <View style={styles.inputBox}>
                            <TextInput
                                value={title}
                                onChangeText={setTitle}
                                placeholder="e.g. Schedule Casting Call for Lead Actors"
                                placeholderTextColor="#333"
                                style={styles.input}
                            />
                        </View>
                    </View>

                    {/* Requirements / Description */}
                    <View style={styles.section}>
                        <Text style={styles.fieldLabel}>
                            <Ionicons name="document-text-outline" size={13} color="#8b5cf6" /> REQUIREMENTS & DESCRIPTION
                        </Text>
                        <View style={[styles.inputBox, { minHeight: 120 }]}>
                            <TextInput
                                value={description}
                                onChangeText={setDescription}
                                placeholder="Describe the task in detail — steps, deliverables, deadlines..."
                                placeholderTextColor="#333"
                                style={[styles.input, { minHeight: 100 }]}
                                multiline
                                textAlignVertical="top"
                            />
                        </View>
                    </View>

                    {/* Reference Media */}
                    <View style={styles.section}>
                        <Text style={styles.fieldLabel}>
                            <Ionicons name="attach-outline" size={13} color="#8b5cf6" /> REFERENCE MEDIA (Optional)
                        </Text>
                        <TouchableOpacity
                            onPress={pickMedia}
                            style={[styles.attachBox, attachment ? styles.attachBoxFilled : null]}
                            activeOpacity={0.7}
                        >
                            {attachment ? (
                                <View style={styles.attachPreview}>
                                    <Image source={{ uri: attachment }} style={styles.attachImage} resizeMode="cover" />
                                    <TouchableOpacity
                                        style={styles.removeAttach}
                                        onPress={() => setAttachment(null)}
                                    >
                                        <Ionicons name="close-circle" size={22} color="#ef4444" />
                                    </TouchableOpacity>
                                    <View style={styles.changeLabel}>
                                        <Text style={styles.changeLabelText}>Tap to change</Text>
                                    </View>
                                </View>
                            ) : (
                                <>
                                    <Ionicons name="cloud-upload-outline" size={36} color="#333" />
                                    <Text style={styles.attachTitle}>Upload Image or Video</Text>
                                    <Text style={styles.attachSubtitle}>Reference material for the team member</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </View>

                    <View style={{ height: 100 }} />
                </ScrollView>

                {/* Footer CTA */}
                <View style={styles.footer}>
                    <TouchableOpacity
                        style={[styles.assignBtn, loading && styles.assignBtnLoading]}
                        onPress={handleAssign}
                        disabled={loading}
                        activeOpacity={0.85}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <>
                                <Text style={styles.assignBtnText}>ASSIGN PROJECT</Text>
                                <Ionicons name="rocket" size={18} color="white" style={{ marginLeft: 10 }} />
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: '#000' },
    header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#111', flexDirection: 'row', alignItems: 'flex-start' },
    backBtn: { marginRight: 12, marginTop: 4 },
    headerText: { flex: 1 },
    stepLabel: { color: '#8b5cf6', fontSize: 11, fontWeight: '900', letterSpacing: 3, textTransform: 'uppercase', marginBottom: 2 },
    title: { color: '#fff', fontSize: 26, fontWeight: '900', letterSpacing: -0.5, marginBottom: 8 },
    tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
    phaseBadge: { backgroundColor: 'rgba(139, 92, 246, 0.15)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: '#7c3aed' },
    phaseBadgeText: { color: '#a855f7', fontSize: 10, fontWeight: '900' },
    roleBadge: { backgroundColor: 'rgba(255, 255, 255, 0.05)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: '#333' },
    roleBadgeText: { color: '#ccc', fontSize: 10, fontWeight: '700' },
    deptLabel: { color: '#555', fontSize: 11, fontWeight: '600' },

    scroll: { flex: 1, paddingHorizontal: 20 },
    section: { marginTop: 24 },
    fieldLabel: { color: '#8b5cf6', fontSize: 11, fontWeight: '900', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 10 },
    inputBox: { backgroundColor: '#0a0a0a', borderRadius: 16, borderWidth: 1.5, borderColor: '#1a1a1a', paddingHorizontal: 16, paddingVertical: 14 },
    input: { color: '#fff', fontSize: 15, fontWeight: '500' },
    hint: { color: '#444', fontSize: 11, marginTop: 6 },

    attachBox: {
        borderRadius: 20,
        borderWidth: 2,
        borderColor: '#1a1a1a',
        borderStyle: 'dashed',
        backgroundColor: '#050505',
        minHeight: 160,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
    },
    attachBoxFilled: { borderStyle: 'solid', borderColor: '#8b5cf6', padding: 0, overflow: 'hidden' },
    attachTitle: { color: '#555', fontSize: 15, fontWeight: '700', marginTop: 10 },
    attachSubtitle: { color: '#333', fontSize: 12, marginTop: 4 },
    attachPreview: { width: '100%', aspectRatio: 16 / 9, position: 'relative' },
    attachImage: { width: '100%', height: '100%', borderRadius: 18 },
    removeAttach: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 12 },
    changeLabel: { position: 'absolute', bottom: 10, left: 0, right: 0, alignItems: 'center' },
    changeLabelText: { color: '#fff', fontSize: 12, fontWeight: '700', backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },

    footer: { padding: 20, backgroundColor: '#000', borderTopWidth: 1, borderTopColor: '#111' },
    assignBtn: {
        backgroundColor: '#7c3aed',
        height: 58,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        shadowColor: '#8b5cf6',
        shadowOpacity: 0.5,
        shadowRadius: 14,
        elevation: 8,
    },
    assignBtnLoading: { backgroundColor: '#1a1a1a' },
    assignBtnText: { color: '#fff', fontWeight: '900', fontSize: 15, letterSpacing: 1 },
});

export default TaskCreationScreen;
