import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { collection, doc, setDoc, serverTimestamp, writeBatch, increment, arrayUnion, getDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import { MotiView, AnimatePresence } from 'moti';
import { Ionicons } from '@expo/vector-icons';

const CreateProjectScreen = () => {
    const navigation = useNavigation();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [visibility, setVisibility] = useState<'public' | 'private'>('private');
    const [title, setTitle] = useState('');

    // --- Logic ---

    const generateProjectId = async () => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let result = '';
        for (let i = 0; i < 6; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        
        // Check for collision
        const docRef = doc(db, 'projects', result);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return generateProjectId(); // Recursive retry
        }
        return result;
    };

    const handleCreateProject = async () => {
        if (title.length < 3) {
            Alert.alert('Error', 'Project title must be at least 3 characters long.');
            return;
        }

        setLoading(true);
        try {
            const user = auth.currentUser;
            if (!user) throw new Error('User not authenticated');

            const projectId = await generateProjectId();
            const batch = writeBatch(db);

            // 1. Create Project Doc
            const projectRef = doc(db, 'projects', projectId);
            batch.set(projectRef, {
                projectId,
                title,
                visibility,
                createdBy: user.uid,
                createdAt: serverTimestamp(),
                members: [user.uid],
                phases: ["Pre-Production", "Production", "Post-Production"]
            });

            // 2. Add creator to projectMembers
            const memberRef = doc(collection(db, 'projectMembers'));
            batch.set(memberRef, {
                projectId,
                userId: user.uid,
                role: "Director",
                joinedAt: serverTimestamp()
            });

            // 3. Update User Profile
            const userRef = doc(db, 'users', user.uid);
            batch.update(userRef, {
                projectsCreatedCount: increment(1),
                createdProjects: arrayUnion(projectId)
            });

            // 4. Generate Phases
            const phases = ["Pre-Production", "Production", "Post-Production"];
            phases.forEach((phaseName) => {
                const phaseRef = doc(collection(db, 'phases'));
                batch.set(phaseRef, {
                    projectId,
                    name: phaseName,
                    createdAt: serverTimestamp()
                });
            });

            await batch.commit();

            // Success Logic
            Alert.alert('Success', 'Project created successfully!', [
                { text: 'OK', onPress: () => navigation.navigate('ProjectDetails', { projectId }) }
            ]);
        } catch (error: any) {
            console.error('Project Creation Error:', error);
            Alert.alert('Error', error.message || 'Failed to create project');
        } finally {
            setLoading(false);
        }
    };

    // --- UI Components ---

    const StepIndicator = () => (
        <View className="flex-row justify-center items-center py-6">
            {[1, 2, 3].map((s) => (
                <View key={s} className="flex-row items-center">
                    <View className={`w-8 h-8 rounded-full items-center justify-center ${step >= s ? 'bg-purple-600 shadow-lg shadow-purple-500/50' : 'bg-zinc-800'}`}>
                        <Text className="text-white font-bold">{s}</Text>
                    </View>
                    {s < 3 && <View className={`w-10 h-1 ${step > s ? 'bg-purple-600' : 'bg-zinc-800'}`} />}
                </View>
            ))}
        </View>
    );

    return (
        <View className="flex-1 bg-black px-6">
            <StepIndicator />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
                <AnimatePresence mode="wait">
                    {step === 1 && (
                        <MotiView
                            key="step1"
                            from={{ opacity: 0, translateX: -20 }}
                            animate={{ opacity: 1, translateX: 0 }}
                            exit={{ opacity: 0, translateX: 20 }}
                            className="space-y-6"
                        >
                            <Text className="text-3xl font-bold text-white mb-2">Visibility</Text>
                            <Text className="text-zinc-400 mb-8">Choose who can see your project.</Text>
                            
                            <TouchableOpacity 
                                onPress={() => setVisibility('private')}
                                className={`p-6 rounded-2xl border-2 mb-4 bg-zinc-900 ${visibility === 'private' ? 'border-purple-500 shadow-xl shadow-purple-500/20' : 'border-transparent'}`}
                            >
                                <View className="flex-row justify-between items-center">
                                    <View>
                                        <Text className="text-white text-xl font-semibold">Private</Text>
                                        <Text className="text-zinc-500">Only invited members can access</Text>
                                    </View>
                                    <Ionicons name="lock-closed" size={24} color={visibility === 'private' ? '#9333ea' : '#3f3f46'} />
                                </View>
                            </TouchableOpacity>

                            <TouchableOpacity 
                                onPress={() => setVisibility('public')}
                                className={`p-6 rounded-2xl border-2 bg-zinc-900 ${visibility === 'public' ? 'border-purple-500 shadow-xl shadow-purple-500/20' : 'border-transparent'}`}
                            >
                                <View className="flex-row justify-between items-center">
                                    <View>
                                        <Text className="text-white text-xl font-semibold">Public</Text>
                                        <Text className="text-zinc-500">Visible to everyone in the explore feed</Text>
                                    </View>
                                    <Ionicons name="globe" size={24} color={visibility === 'public' ? '#9333ea' : '#3f3f46'} />
                                </View>
                            </TouchableOpacity>

                            <TouchableOpacity 
                                onPress={() => setStep(2)}
                                className="mt-10 bg-purple-600 py-4 rounded-xl items-center"
                            >
                                <Text className="text-white font-bold text-lg">Continue</Text>
                            </TouchableOpacity>
                        </MotiView>
                    )}

                    {step === 2 && (
                        <MotiView
                            key="step2"
                            from={{ opacity: 0, translateX: -20 }}
                            animate={{ opacity: 1, translateX: 0 }}
                            exit={{ opacity: 0, translateX: 20 }}
                            className="space-y-6"
                        >
                            <TouchableOpacity onPress={() => setStep(1)} className="mb-4">
                                <Ionicons name="arrow-back" size={24} color="gray" />
                            </TouchableOpacity>
                            <Text className="text-3xl font-bold text-white mb-2">Basic Info</Text>
                            <Text className="text-zinc-400 mb-8">What's the title of your next masterpiece?</Text>
                            
                            <View className="bg-zinc-900 rounded-2xl p-4 border border-zinc-800">
                                <Text className="text-purple-500 text-xs font-bold uppercase mb-2">Project Title</Text>
                                <TextInput
                                    value={title}
                                    onChangeText={setTitle}
                                    placeholder="Enter title..."
                                    placeholderTextColor="#52525b"
                                    className="text-white text-xl font-medium"
                                    autoFocus
                                />
                            </View>

                            <TouchableOpacity 
                                onPress={() => {
                                    if(title.trim().length >= 3) setStep(3);
                                    else Alert.alert('Invalid Title', 'Please enter at least 3 characters.');
                                }}
                                className={`mt-10 py-4 rounded-xl items-center ${title.trim().length >= 3 ? 'bg-purple-600' : 'bg-zinc-800 opacity-50'}`}
                            >
                                <Text className="text-white font-bold text-lg">Next</Text>
                            </TouchableOpacity>
                        </MotiView>
                    )}

                    {step === 3 && (
                        <MotiView
                            key="step3"
                            from={{ opacity: 0, translateX: -20 }}
                            animate={{ opacity: 1, translateX: 0 }}
                            exit={{ opacity: 0, translateX: 20 }}
                            className="space-y-6"
                        >
                            <TouchableOpacity onPress={() => setStep(2)} className="mb-4">
                                <Ionicons name="arrow-back" size={24} color="gray" />
                            </TouchableOpacity>
                            <Text className="text-3xl font-bold text-white mb-2">Review</Text>
                            <Text className="text-zinc-400 mb-8">Confirm your project details.</Text>
                            
                            <View className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 mb-8">
                                <View className="mb-6">
                                    <Text className="text-zinc-500 text-xs uppercase font-bold mb-1">Title</Text>
                                    <Text className="text-white text-2xl font-bold">{title}</Text>
                                </View>
                                <View>
                                    <Text className="text-zinc-500 text-xs uppercase font-bold mb-1">Visibility</Text>
                                    <View className="flex-row items-center">
                                        <Ionicons name={visibility === 'private' ? 'lock-closed' : 'globe'} size={16} color="#9333ea" />
                                        <Text className="text-white text-lg ml-2 capitalize">{visibility}</Text>
                                    </View>
                                </View>
                            </View>

                            <TouchableOpacity 
                                disabled={loading}
                                onPress={handleCreateProject}
                                className={`flex-row items-center justify-center p-4 rounded-2xl bg-purple-600 shadow-2xl shadow-purple-500/40`}
                            >
                                {loading ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <>
                                        <Text className="text-white font-bold text-xl mr-2">Create Project</Text>
                                        <Ionicons name="rocket" size={20} color="white" />
                                    </>
                                )}
                            </TouchableOpacity>
                        </MotiView>
                    )}
                </AnimatePresence>
            </ScrollView>
        </View>
    );
};

export default CreateProjectScreen;
