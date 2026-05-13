import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const TEAM_DATA: Record<string, { department: string; roles: string[] }[]> = {
    'Pre-Production': [
        {
            department: 'Creative Development',
            roles: [
                'Producer',
                'Executive Producer',
                'Director',
                'Screenwriter',
                'Script Consultant / Script Doctor',
                'Storyboard Artist',
            ],
        },
        {
            department: 'Production Planning',
            roles: [
                'Line Producer',
                'Production Manager',
                'Assistant Director (1st AD)',
                'Production Coordinator',
                'Production Assistant (Pre-production)',
            ],
        },
        {
            department: 'Casting Department',
            roles: ['Casting Director', 'Casting Assistant'],
        },
        {
            department: 'Art Department Planning',
            roles: [
                'Production Designer',
                'Art Director',
                'Set Designer',
                'Costume Designer',
                'Makeup & Hair Designer',
            ],
        },
        {
            department: 'Technical Planning',
            roles: [
                'Director of Photography (Cinematographer)',
                'Camera Department Planner',
                'Gaffer (Lighting Head)',
                'Key Grip',
            ],
        },
        {
            department: 'Location & Logistics',
            roles: ['Location Manager', 'Location Scouts', 'Transport Manager'],
        },
    ],
    'Production': [
        {
            department: 'Direction Department',
            roles: [
                'Director',
                '1st Assistant Director',
                '2nd Assistant Director',
                'Script Supervisor',
            ],
        },
        {
            department: 'Camera Department',
            roles: [
                'Director of Photography (DP)',
                'Camera Operator',
                '1st Assistant Camera (Focus Puller)',
                '2nd Assistant Camera',
                'Digital Imaging Technician (DIT)',
            ],
        },
        {
            department: 'Lighting Department',
            roles: ['Gaffer', 'Best Boy Electric', 'Lighting Technicians'],
        },
        {
            department: 'Grip Department',
            roles: ['Key Grip', 'Best Boy Grip', 'Grip Technicians'],
        },
        {
            department: 'Sound Department',
            roles: ['Production Sound Mixer', 'Boom Operator', 'Sound Assistant'],
        },
        {
            department: 'Art Department',
            roles: ['Production Designer', 'Art Director', 'Set Decorator', 'Props Master', 'Set Dressers'],
        },
        {
            department: 'Costume & Makeup',
            roles: ['Costume Designer', 'Wardrobe Supervisor', 'Makeup Artist', 'Hair Stylist'],
        },
        {
            department: 'Cast',
            roles: ['Lead Actors', 'Supporting Actors', 'Extras / Background Actors', 'Stunt Performers'],
        },
        {
            department: 'Production Support',
            roles: ['Production Manager', 'Production Assistants', 'Transport Team', 'Catering / Craft Services'],
        },
    ],
    'Post-Production': [
        {
            department: 'Editing Department',
            roles: ['Film Editor', 'Assistant Editor', 'Offline Editor', 'Online Editor'],
        },
        {
            department: 'Sound Department',
            roles: [
                'Sound Designer',
                'Dialogue Editor',
                'Foley Artist',
                'Foley Editor',
                'Re-Recording Mixer',
            ],
        },
        {
            department: 'Music Department',
            roles: ['Composer', 'Music Producer', 'Music Editor'],
        },
        {
            department: 'VFX Department',
            roles: ['VFX Supervisor', 'VFX Artists', 'CGI Artists', 'Motion Graphics Designer'],
        },
        {
            department: 'Finishing Department',
            roles: ['Colorist (Color Grading)', 'Mastering Engineer', 'Quality Control (QC)'],
        },
        {
            department: 'Marketing & Distribution Support',
            roles: ['Trailer Editor', 'Poster Designer', 'Marketing Team'],
        },
    ],
};

const PHASE_SUBTITLES: Record<string, string> = {
    'Pre-Production': 'Pre-Production Team (Planning Phase)',
    'Production': 'Production Team (Filming Phase)',
    'Post-Production': 'Post-Production Team (Editing & Finishing)',
};

const TeamSelectionScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { projectId, phase } = route.params as { projectId: string; phase: string };
    const [selectedRole, setSelectedRole] = useState<{ role: string; department: string } | null>(null);

    const departments = TEAM_DATA[phase] || [];

    const handleNext = () => {
        if (selectedRole) {
            (navigation as any).navigate('TaskCreation', {
                projectId,
                phase,
                role: selectedRole.role,
                department: selectedRole.department,
            });
        }
    };

    return (
        <SafeAreaView style={styles.safe}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => (navigation as any).goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={22} color="#a855f7" />
                </TouchableOpacity>
                <View style={styles.headerText}>
                    <Text style={styles.stepLabel}>STEP 3 OF 4</Text>
                    <Text style={styles.title}>Select Role</Text>
                    <Text style={styles.subtitle}>{PHASE_SUBTITLES[phase] || phase}</Text>
                </View>
            </View>

            <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
                {departments.map((dept, deptIndex) => (
                    <View key={dept.department} style={styles.deptBlock}>
                        {/* Department Label */}
                        <View style={styles.deptLabelRow}>
                            <View style={styles.deptDot} />
                            <Text style={styles.deptLabel}>{dept.department}</Text>
                        </View>

                        {/* Role Pills */}
                        <View style={styles.rolesWrap}>
                            {dept.roles.map((role) => {
                                const isSelected = selectedRole?.role === role;
                                return (
                                    <TouchableOpacity
                                        key={role}
                                        onPress={() => setSelectedRole({ role, department: dept.department })}
                                        style={[styles.rolePill, isSelected && styles.rolePillSelected]}
                                        activeOpacity={0.75}
                                    >
                                        {isSelected && (
                                            <Ionicons name="checkmark-circle" size={14} color="#fff" style={{ marginRight: 5 }} />
                                        )}
                                        <Text style={[styles.roleText, isSelected && styles.roleTextSelected]}>
                                            {role}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>
                ))}
                <View style={{ height: 100 }} />
            </ScrollView>

            {/* Selected Role Preview */}
            {selectedRole && (
                <View style={styles.selectedBar}>
                    <View>
                        <Text style={styles.selectedDept}>{selectedRole.department}</Text>
                        <Text style={styles.selectedRole}>{selectedRole.role}</Text>
                    </View>
                    <Ionicons name="checkmark-circle" size={24} color="#10b981" />
                </View>
            )}

            {/* Footer CTA */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.nextBtn, !selectedRole && styles.nextBtnDisabled]}
                    disabled={!selectedRole}
                    onPress={handleNext}
                    activeOpacity={0.85}
                >
                    <Text style={styles.nextBtnText}>ASSIGN TASK</Text>
                    <Ionicons name="flash" size={18} color="white" style={{ marginLeft: 8 }} />
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: '#000' },
    header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#111', flexDirection: 'row', alignItems: 'flex-start' },
    backBtn: { marginRight: 12, marginTop: 20 },
    headerText: { flex: 1 },
    stepLabel: { color: '#8b5cf6', fontSize: 11, fontWeight: '900', letterSpacing: 3, textTransform: 'uppercase', marginBottom: 4 },
    title: { color: '#fff', fontSize: 28, fontWeight: '900', letterSpacing: -0.5 },
    subtitle: { color: '#8b5cf6', fontSize: 12, fontWeight: '700', marginTop: 2 },
    scroll: { flex: 1, paddingHorizontal: 20 },
    deptBlock: { marginTop: 28 },
    deptLabelRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
    deptDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#8b5cf6', marginRight: 10 },
    deptLabel: { color: '#8b5cf6', fontSize: 11, fontWeight: '900', letterSpacing: 2, textTransform: 'uppercase' },
    rolesWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    rolePill: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: '#222',
        backgroundColor: '#0a0a0a',
        flexDirection: 'row',
        alignItems: 'center',
    },
    rolePillSelected: {
        backgroundColor: '#7c3aed',
        borderColor: '#a855f7',
        shadowColor: '#8b5cf6',
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 4,
    },
    roleText: { color: '#aaa', fontWeight: '600', fontSize: 13 },
    roleTextSelected: { color: '#fff', fontWeight: '800' },
    selectedBar: {
        marginHorizontal: 20,
        marginBottom: 8,
        backgroundColor: 'rgba(16, 185, 129, 0.08)',
        borderWidth: 1,
        borderColor: 'rgba(16, 185, 129, 0.25)',
        borderRadius: 16,
        padding: 14,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    selectedDept: { color: '#666', fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
    selectedRole: { color: '#fff', fontSize: 16, fontWeight: '800', marginTop: 2 },
    footer: { padding: 20, backgroundColor: '#000', borderTopWidth: 1, borderTopColor: '#111' },
    nextBtn: {
        backgroundColor: '#8b5cf6',
        height: 58,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        shadowColor: '#8b5cf6',
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 6,
    },
    nextBtnDisabled: { backgroundColor: '#111', shadowOpacity: 0 },
    nextBtnText: { color: '#fff', fontWeight: '900', fontSize: 15, letterSpacing: 1 },
});

export default TeamSelectionScreen;
