import { addDoc, collection, doc, getDocs, query, setDoc, updateDoc, where, deleteDoc, increment } from 'firebase/firestore';
import { db } from './firebase';

// Users
export const createUser = async (userData) => {
  try {
    const userRef = doc(db, 'users', userData.uid);
    await setDoc(userRef, {
      uid: userData.uid,
      username: userData.name,
      email: userData.email,
      role: userData.role || null,
      projectsCreated: 0,
      projectsJoined: 0,
      createdAt: new Date(),
    });
    return userData.uid;
  } catch (error) {
    throw error;
  }
};

export const updateUserProfile = async (uid, data) => {
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, data);
  } catch (error) {
    throw error;
  }
};

export const getUserById = async (uid) => {
  try {
    const q = query(collection(db, 'users'), where('uid', '==', uid));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      return { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() };
    }
    return null;
  } catch (error) {
    throw error;
  }
};

// Projects
export const createProject = async (projectData) => {
  try {
    const shortId = 'CF-' + Math.floor(1000 + Math.random() * 9000).toString();
    const finalData = {
      ...projectData,
      shortId,
      members: [projectData.directorId],
      participants: [{ uid: projectData.directorId, role: 'Director' }],
      createdAt: new Date(),
    };

    const docRef = await addDoc(collection(db, 'projects'), finalData);

    // Increment creator projects count
    const userRef = doc(db, 'users', projectData.directorId);
    const userDoc = await getDocs(query(collection(db, 'users'), where('uid', '==', projectData.directorId)));

    if (!userDoc.empty) {
      const uRef = doc(db, 'users', userDoc.docs[0].id);
      await updateDoc(uRef, {
        projectsCreated: (userDoc.docs[0].data().projectsCreated || 0) + 1
      });
    }

    return { id: docRef.id, shortId };
  } catch (error) {
    throw error;
  }
};

// Toggle project visibility between 'private' and 'public'
export const toggleProjectVisibility = async (projectId, newVisibility) => {
  try {
    const projectRef = doc(db, 'projects', projectId);
    await updateDoc(projectRef, { visibility: newVisibility });
  } catch (error) {
    throw error;
  }
};

export const joinProject = async (shortCode, uid) => {
  try {
    const q = query(collection(db, 'projects'), where('shortId', '==', shortCode));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) return { success: false, error: 'Project not found' };

    const projectDoc = querySnapshot.docs[0];
    const projectData = projectDoc.data();

    if (projectData.members.includes(uid)) return { success: false, error: 'Already a member' };

    const projectRef = doc(db, 'projects', projectDoc.id);
    await updateDoc(projectRef, {
      members: [...projectData.members, uid],
      participants: [...(projectData.participants || []), { uid, role: 'Member' }]
    });

    // Increment user joined count
    const userDoc = await getDocs(query(collection(db, 'users'), where('uid', '==', uid)));
    if (!userDoc.empty) {
      const uRef = doc(db, 'users', userDoc.docs[0].id);
      await updateDoc(uRef, {
        projectsJoined: (userDoc.docs[0].data().projectsJoined || 0) + 1
      });
    }

    return { success: true };
  } catch (error) {
    console.error("Join Error:", error);
    return { success: false, error: error.message };
  }
};

export const getProjectsByUser = async (userId) => {
  try {
    const q = query(collection(db, 'projects'), where('members', 'array-contains', userId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    throw error;
  }
};

export const getProjects = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'projects'));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    throw error;
  }
};

// Tasks
export const createTask = async (taskData) => {
  try {
    const docRef = await addDoc(collection(db, 'tasks'), taskData);
    return docRef.id;
  } catch (error) {
    throw error;
  }
};

export const getTasksByProject = async (projectId) => {
  try {
    const q = query(collection(db, 'tasks'), where('projectId', '==', projectId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    throw error;
  }
};

export const getTasksByAssignedUser = async (assignedTo) => {
  try {
    const q = query(collection(db, 'tasks'), where('assignedUserId', '==', assignedTo));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    throw error;
  }
};

export const updateTaskStatus = async (taskId, status) => {
  try {
    const taskRef = doc(db, 'tasks', taskId);
    await updateDoc(taskRef, { status });
  } catch (error) {
    throw error;
  }
};

// Submissions
export const createSubmission = async (submissionData) => {
  try {
    const docRef = await addDoc(collection(db, 'submissions'), submissionData);
    return docRef.id;
  } catch (error) {
    throw error;
  }
};

export const getSubmissionsByTask = async (taskId) => {
  try {
    const q = query(collection(db, 'submissions'), where('taskId', '==', taskId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    throw error;
  }
};

export const getSubmissions = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'submissions'));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    throw error;
  }
};

export const updateSubmissionStatus = async (submissionId, status) => {
  try {
    const submissionRef = doc(db, 'submissions', submissionId);
    await updateDoc(submissionRef, { status });
  } catch (error) {
    throw error;
  }
};

// Messages
export const sendMessage = async (messageData) => {
  try {
    const docRef = await addDoc(collection(db, 'messages'), {
      ...messageData,
      timestamp: new Date(),
    });
    return docRef.id;
  } catch (error) {
    throw error;
  }
};

export const getMessagesByChat = async (chatId) => {
  try {
    const q = query(collection(db, 'messages'), where('conversationId', '==', chatId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    throw error;
  }
};

// Notifications
export const createNotification = async (notificationData) => {
  try {
    const docRef = await addDoc(collection(db, 'notifications'), {
      ...notificationData,
      createdAt: new Date(),
    });
    return docRef.id;
  } catch (error) {
    throw error;
  }
};

export const getNotificationsByUser = async (userId) => {
  try {
    const q = query(collection(db, 'notifications'), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    throw error;
  }
};

export const getUsers = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'users'));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    throw error;
  }
};

export const saveAIChatMessage = async (userId, message) => {
  try {
    await addDoc(collection(db, 'ai_chats'), {
      userId,
      ...message,
      createdAt: new Date(),
    });
  } catch (error) {
    console.error("Save AI Chat Error:", error);
  }
};

export const getAIChatHistory = async (userId) => {
  try {
    const q = query(collection(db, 'ai_chats'), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Fetch AI Chat History Error:", error);
    return [];
  }
};

// Likes, Comments, Shares
export const toggleLike = async (projectId, userId) => {
  try {
    const q = query(
      collection(db, 'likes'),
      where('projectId', '==', projectId),
      where('userId', '==', userId)
    );
    const snap = await getDocs(q);
    const projectRef = doc(db, 'projects', projectId);

    if (!snap.empty) {
      const likeDoc = snap.docs[0];
      await deleteDoc(doc(db, 'likes', likeDoc.id));
      await updateDoc(projectRef, {
        likesCount: increment(-1)
      });
    } else {
      await addDoc(collection(db, 'likes'), {
        projectId,
        userId,
        createdAt: new Date()
      });
      await updateDoc(projectRef, {
        likesCount: increment(1)
      });
    }
  } catch (error) {
    console.error("Error toggling like:", error);
    throw error;
  }
};

export const deleteComment = async (commentId, projectId) => {
  try {
    await deleteDoc(doc(db, 'comments', commentId));
    const projectRef = doc(db, 'projects', projectId);
    await updateDoc(projectRef, {
      commentsCount: increment(-1)
    });
  } catch (error) {
    console.error("Error deleting comment:", error);
    throw error;
  }
};

export const addComment = async (projectId, userId, text) => {
  try {
    await addDoc(collection(db, 'comments'), {
      projectId,
      userId,
      text,
      createdAt: new Date()
    });
    const projectRef = doc(db, 'projects', projectId);
    await updateDoc(projectRef, {
      commentsCount: increment(1)
    });
  } catch (error) {
    console.error("Error adding comment:", error);
    throw error;
  }
};

export const shareProject = async (projectId, userId) => {
  try {
    await addDoc(collection(db, 'shares'), {
      projectId,
      userId,
      createdAt: new Date()
    });
    const projectRef = doc(db, 'projects', projectId);
    await updateDoc(projectRef, {
      sharesCount: increment(1)
    });
  } catch (error) {
    console.error("Error sharing project:", error);
    throw error;
  }
};

