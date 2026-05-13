import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Button from '../components/Button';
import GlassView from '../components/ui/GlassView';
import { auth } from '../services/firebase';
import { updateUserProfile } from '../services/firestore';
import { uploadProfileMedia } from '../services/storage';

const EditProfileScreen = ({ route, navigation }) => {
    const { userData } = route.params;
    const [name, setName] = useState(userData.name || '');
    const [bio, setBio] = useState(userData.bio || '');
    const [avatar, setAvatar] = useState(userData.avatar || null);
    const [banner, setBanner] = useState(userData.banner || null);
    const [loading, setLoading] = useState(false);

    const pickImage = async (type) => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: type === 'avatar' ? [1, 1] : [16, 9],
            quality: 0.7,
        });

        if (!result.canceled) {
            if (type === 'avatar') setAvatar(result.assets[0].uri);
            else setBanner(result.assets[0].uri);
        }
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            const uid = auth.currentUser.uid;
            let avatarUrl = avatar;
            let bannerUrl = banner;

            if (avatar && avatar.startsWith('file://')) {
                console.log("Uploading avatar:", avatar);
                avatarUrl = await uploadProfileMedia(avatar, uid, 'avatar');
                console.log("Avatar uploaded:", avatarUrl);
            }
            if (banner && banner.startsWith('file://')) {
                console.log("Uploading banner:", banner);
                bannerUrl = await uploadProfileMedia(banner, uid, 'banner');
                console.log("Banner uploaded:", bannerUrl);
            }

            await updateUserProfile(uid, {
                name,
                bio,
                avatar: avatarUrl,
                banner: bannerUrl,
            });

            Alert.alert('Success', 'Profile updated successfully!', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        } catch (error) {
            Alert.alert('Error', error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container}>
            <TouchableOpacity onPress={() => pickImage('banner')} style={styles.bannerContainer}>
                {banner ? (
                    <Image source={{ uri: banner }} style={styles.banner} />
                ) : (
                    <View style={styles.bannerPlaceholder}>
                        <Ionicons name="camera" size={32} color="#666" />
                        <Text style={styles.placeholderText}>Change Cover Photo</Text>
                    </View>
                )}
            </TouchableOpacity>

            <View style={styles.avatarSection}>
                <TouchableOpacity onPress={() => pickImage('avatar')} style={styles.avatarContainer}>
                    {avatar ? (
                        <Image source={{ uri: avatar }} style={styles.avatar} />
                    ) : (
                        <View style={styles.avatarPlaceholder}>
                            <Ionicons name="person" size={40} color="#666" />
                        </View>
                    )}
                    <View style={styles.cameraBadge}>
                        <Ionicons name="camera" size={16} color="#fff" />
                    </View>
                </TouchableOpacity>
            </View>

            <View style={styles.form}>
                <Text style={styles.label}>Display Name</Text>
                <GlassView style={styles.inputWrapper}>
                    <TextInput
                        style={styles.input}
                        value={name}
                        onChangeText={setName}
                        placeholder="Your Name"
                        placeholderTextColor="#444"
                    />
                </GlassView>

                <Text style={styles.label}>Bio</Text>
                <GlassView style={[styles.inputWrapper, { height: 100 }]}>
                    <TextInput
                        style={[styles.input, { textAlignVertical: 'top' }]}
                        value={bio}
                        onChangeText={setBio}
                        placeholder="Tell the world about your cinematic vision..."
                        placeholderTextColor="#444"
                        multiline
                        numberOfLines={4}
                    />
                </GlassView>

                <View style={styles.btnRow}>
                    <Button
                        title={loading ? "Saving..." : "Save Changes"}
                        onPress={handleSave}
                        disabled={loading}
                    />
                </View>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    bannerContainer: { height: 150, width: '100%', backgroundColor: '#111' },
    banner: { width: '100%', height: '100%' },
    bannerPlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    placeholderText: { color: '#666', marginTop: 8, fontSize: 12 },
    avatarSection: { alignItems: 'center', marginTop: -50 },
    avatarContainer: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: '#000', backgroundColor: '#222', position: 'relative' },
    avatar: { width: '100%', height: '100%', borderRadius: 50 },
    avatarPlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    cameraBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#8b5cf6', width: 30, height: 30, borderRadius: 15, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#000' },
    form: { padding: 25 },
    label: { color: '#8b5cf6', fontSize: 14, fontWeight: 'bold', marginBottom: 10, marginTop: 20 },
    inputWrapper: { paddingHorizontal: 15, paddingVertical: 12 },
    input: { color: '#fff', fontSize: 16 },
    btnRow: { marginTop: 40 },
});

export default EditProfileScreen;
