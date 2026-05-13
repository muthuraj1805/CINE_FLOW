import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { auth } from '../services/firebase';
import { createConversation, findExistingDirectConversation, getUsers } from '../services/messengerService';

const NewConversationScreen = () => {
    const navigation = useNavigation();
    const [users, setUsers] = useState([]);
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [groupName, setGroupName] = useState('');
    const currentUserId = auth.currentUser?.uid;

    useEffect(() => {
        const loadUsers = async () => {
            const allUsers = await getUsers();
            setUsers(allUsers.filter(u => u.id !== currentUserId));
        };
        loadUsers();
    }, []);

    const toggleUserSelection = (user) => {
        if (selectedUsers.find(u => u.id === user.id)) {
            setSelectedUsers(selectedUsers.filter(u => u.id !== user.id));
        } else {
            setSelectedUsers([...selectedUsers, user]);
        }
    };

    const handleStartConversation = async () => {
        if (selectedUsers.length === 0) return;

        if (selectedUsers.length === 1) {
            const targetUser = selectedUsers[0];
            const existing = await findExistingDirectConversation([currentUserId, targetUser.id]);
            if (existing) {
                navigation.navigate('Chat', { conversationId: existing.id, title: targetUser.username });
                return;
            }
            const id = await createConversation({
                type: 'direct',
                members: [currentUserId, targetUser.id],
                title: targetUser.username,
            });
            navigation.navigate('Chat', { conversationId: id, title: targetUser.username });
        } else {
            const name = groupName.trim() || 'New Group';
            const id = await createConversation({
                type: 'group',
                members: [currentUserId, ...selectedUsers.map(u => u.id)],
                title: name,
            });
            navigation.navigate('Chat', { conversationId: id, title: name });
        }
    };

    const renderUser = ({ item }) => {
        const isSelected = selectedUsers.find(u => u.id === item.id);
        return (
            <TouchableOpacity style={styles.userItem} onPress={() => toggleUserSelection(item)}>
                <View style={styles.avatarPlaceholder}>
                    <Ionicons name="person" size={24} color="#666" />
                </View>
                <Text style={styles.username}>{item.username || 'Anonymous'}</Text>
                <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                    {isSelected && <Ionicons name="checkmark" size={16} color="#fff" />}
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>New Message</Text>
                <TouchableOpacity onPress={handleStartConversation} disabled={selectedUsers.length === 0}>
                    <Text style={[styles.nextText, selectedUsers.length === 0 && styles.disabledText]}>Chat</Text>
                </TouchableOpacity>
            </View>

            {selectedUsers.length > 1 && (
                <View style={styles.groupInputContainer}>
                    <TextInput
                        value={groupName}
                        onChangeText={setGroupName}
                        placeholder="Group Name"
                        placeholderTextColor="#666"
                        style={styles.groupInput}
                    />
                </View>
            )}

            <FlatList
                data={users}
                renderItem={renderUser}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.1)',
    },
    headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    cancelText: { color: '#fff', fontSize: 16 },
    nextText: { color: '#8b5cf6', fontSize: 16, fontWeight: 'bold' },
    disabledText: { color: '#444' },
    groupInputContainer: { padding: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
    groupInput: { color: '#fff', fontSize: 16, padding: 10, backgroundColor: '#1a1a1a', borderRadius: 10 },
    listContent: { padding: 15 },
    userItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    avatarPlaceholder: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#1a1a1a',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    username: { flex: 1, color: '#fff', fontSize: 16 },
    checkbox: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#333',
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkboxSelected: { backgroundColor: '#8b5cf6', borderColor: '#8b5cf6' },
});

export default NewConversationScreen;
