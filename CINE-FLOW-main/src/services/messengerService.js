import { addDoc, arrayUnion, collection, doc, getDoc, getDocs, onSnapshot, query, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import { db } from './firebase';

export const getConversations = (userId, callback) => {
    const q = query(
        collection(db, 'conversations'),
        where('members', 'array-contains', userId)
    );
    return onSnapshot(q, async (snapshot) => {
        const convs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        // Sort client-side to avoid needing a composite index
        const sortedConvs = convs.sort((a, b) =>
            (b.lastMessageAt?.seconds || 0) - (a.lastMessageAt?.seconds || 0)
        );
        callback(sortedConvs);
    }, (error) => {
        console.error("Conversations Snap Error:", error);
    });
};

export const getMessages = (conversationId, callback) => {
    const q = query(
        collection(db, 'messages'),
        where('conversationId', '==', conversationId)
    );
    return onSnapshot(q, (snapshot) => {
        const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        // Sort client-side to avoid needing a composite index
        const sortedMsgs = msgs.sort((a, b) =>
            (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0)
        );
        callback(sortedMsgs);
    }, (error) => {
        console.error("Messages Snap Error:", error);
    });
};

export const sendMessage = async (conversationId, senderId, text) => {
    const messageData = {
        conversationId,
        senderId,
        text,
        createdAt: serverTimestamp(),
        seenBy: [senderId]
    };
    await addDoc(collection(db, 'messages'), messageData);
    await updateDoc(doc(db, 'conversations', conversationId), {
        lastMessage: text,
        lastMessageAt: serverTimestamp()
    });
};

export const findExistingDirectConversation = async (members) => {
    // Single where clause to avoid index requirements
    const q = query(
        collection(db, 'conversations'),
        where('members', 'array-contains', members[0])
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.find(doc => {
        const data = doc.data();
        const m = data.members;
        // Client-side filtering for type and specific members
        return data.type === 'direct' && m.length === 2 && m.includes(members[1]);
    });
};

export const createConversation = async (data) => {
    const docRef = await addDoc(collection(db, 'conversations'), {
        ...data,
        lastMessage: '',
        lastMessageAt: serverTimestamp(),
        createdAt: serverTimestamp()
    });
    return docRef.id;
};

export const markAsSeen = async (messageId, userId) => {
    await updateDoc(doc(db, 'messages', messageId), {
        seenBy: arrayUnion(userId)
    });
};

export const getUsers = async () => {
    const snapshot = await getDocs(collection(db, 'users'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const getUserProfiles = async (userIds) => {
    const profiles = {};
    for (const id of userIds) {
        const d = await getDoc(doc(db, 'users', id));
        if (d.exists()) profiles[id] = d.data();
    }
    return profiles;
};
