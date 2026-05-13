import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const PHASES = [
    {
        id: 'Pre-Production',
        title: 'Pre-Production',
        subtitle: 'Pre-Production Team (Planning Phase)',
        description: 'Planning, casting, budgeting, scheduling',
        icon: 'calendar-outline' as const,
    },
    {
        id: 'Production',
        title: 'Production',
        subtitle: 'Production Team (Filming Phase)',
        description: 'Shooting the film',
        icon: 'videocam-outline' as const,
    },
    {
        id: 'Post-Production',
        title: 'Post-Production',
        subtitle: 'Post-Production Team (Editing & Finishing)',
        description: 'Editing, sound, VFX, color, final output',
        icon: 'film-outline' as const,
    },
];

const PhaseSelectionScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { projectId } = route.params as { projectId: string };
    const [selectedPhase, setSelectedPhase] = useState<string | null>(null);

    const handleNext = () => {
        if (selectedPhase) {
            (navigation as any).navigate('TeamSelection', { projectId, phase: selectedPhase });
        }
    };

    return (
        <SafeAreaView style={styles.safe}>
            <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.stepLabel}>STEP 2 OF 4</Text>
                    <Text style={styles.title}>Project Phase</Text>
                    <Text style={styles.subtitle}>Select which cinematic stage you are initiating.</Text>
                </View>

                {/* Phase Cards */}
                <View style={styles.cardsContainer}>
                    {PHASES.map((phase) => {
                        const isSelected = selectedPhase === phase.id;
                        return (
                            <TouchableOpacity
                                key={phase.id}
                                onPress={() => setSelectedPhase(phase.id)}
                                style={[styles.card, isSelected && styles.cardSelected]}
                                activeOpacity={0.8}
                            >
                                <View style={[styles.iconBox, isSelected && styles.iconBoxSelected]}>
                                    <Ionicons name={phase.icon} size={28} color="white" />
                                </View>
                                <View style={styles.cardText}>
                                    <Text style={styles.cardTitle}>{phase.title}</Text>
                                    <Text style={styles.cardSubtitle}>{phase.subtitle}</Text>
                                    <Text style={styles.cardDesc}>{phase.description}</Text>
                                </View>
                                {isSelected && (
                                    <Ionicons name="checkmark-circle" size={26} color="#a855f7" />
                                )}
                            </TouchableOpacity>
                        );
                    })}
                </View>
                <View style={{ height: 100 }} />
            </ScrollView>

            {/* Bottom CTA */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.nextBtn, !selectedPhase && styles.nextBtnDisabled]}
                    disabled={!selectedPhase}
                    onPress={handleNext}
                    activeOpacity={0.85}
                >
                    <Text style={styles.nextBtnText}>NEXT</Text>
                    <Ionicons name="arrow-forward" size={20} color="white" style={{ marginLeft: 8 }} />
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: '#000' },
    scroll: { flex: 1 },
    header: { paddingHorizontal: 24, paddingTop: 32, paddingBottom: 16 },
    stepLabel: { color: '#8b5cf6', fontSize: 11, fontWeight: '900', letterSpacing: 3, marginBottom: 8, textTransform: 'uppercase' },
    title: { color: '#fff', fontSize: 36, fontWeight: '900', letterSpacing: -1, marginBottom: 8 },
    subtitle: { color: '#666', fontSize: 15, lineHeight: 22 },
    cardsContainer: { paddingHorizontal: 20, marginTop: 8, gap: 14 },
    card: {
        backgroundColor: '#0a0a0a',
        borderRadius: 24,
        borderWidth: 1.5,
        borderColor: '#1a1a1a',
        padding: 20,
        flexDirection: 'row',
        alignItems: 'center',
    },
    cardSelected: {
        borderColor: '#a855f7',
        backgroundColor: 'rgba(168, 85, 247, 0.06)',
        shadowColor: '#a855f7',
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 6,
    },
    iconBox: {
        width: 54,
        height: 54,
        borderRadius: 16,
        backgroundColor: '#1a1a1a',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    iconBoxSelected: { backgroundColor: '#7c3aed' },
    cardText: { flex: 1 },
    cardTitle: { color: '#fff', fontSize: 18, fontWeight: '800', marginBottom: 2 },
    cardSubtitle: { color: '#8b5cf6', fontSize: 11, fontWeight: '700', letterSpacing: 0.5, marginBottom: 4, textTransform: 'uppercase' },
    cardDesc: { color: '#666', fontSize: 13, lineHeight: 18 },
    footer: { padding: 24, backgroundColor: '#000', borderTopWidth: 1, borderTopColor: '#111' },
    nextBtn: {
        backgroundColor: '#8b5cf6',
        height: 60,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        shadowColor: '#8b5cf6',
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 6,
    },
    nextBtnDisabled: { backgroundColor: '#1a1a1a', shadowOpacity: 0 },
    nextBtnText: { color: '#fff', fontWeight: '900', fontSize: 16, letterSpacing: 1 },
});

export default PhaseSelectionScreen;
