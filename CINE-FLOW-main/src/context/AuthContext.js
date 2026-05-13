import { onAuthStateChanged } from 'firebase/auth';
import { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '../services/firebase';
import { getUserById } from '../services/firestore';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                try {
                    const userData = await getUserById(firebaseUser.uid);
                    setUser({
                        uid: firebaseUser.uid,
                        email: firebaseUser.email,
                        ...userData,
                    });
                } catch (error) {
                    console.error("Error fetching user data in AuthContext:", error);
                    setUser({
                        uid: firebaseUser.uid,
                        email: firebaseUser.email,
                    });
                }
            } else {
                setUser(null);
            }
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const refreshUser = async () => {
        if (auth.currentUser) {
            const userData = await getUserById(auth.currentUser.uid);
            setUser({
                uid: auth.currentUser.uid,
                email: auth.currentUser.email,
                ...userData,
            });
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, refreshUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
