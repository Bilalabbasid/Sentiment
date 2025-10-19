// Authentication Context Provider
import { createContext, useContext, useState, useEffect } from 'react';
import { 
    signInWithPopup, 
    signOut as firebaseSignOut,
    onAuthStateChanged 
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';

const AuthContext = createContext();

/**
 * Custom hook to use auth context
 */
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
}

/**
 * Authentication Provider Component
 * Manages user authentication state and provides auth functions
 */
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Listen for auth state changes
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            try {
                if (firebaseUser) {
                    // User is signed in
                    const token = await firebaseUser.getIdToken();
                    
                    setUser({
                        uid: firebaseUser.uid,
                        email: firebaseUser.email,
                        displayName: firebaseUser.displayName,
                        photoURL: firebaseUser.photoURL,
                        token
                    });
                } else {
                    // User is signed out
                    setUser(null);
                }
            } catch (err) {
                console.error('Auth state change error:', err);
                setError(err.message);
                setUser(null);
            } finally {
                setLoading(false);
            }
        });

        // Cleanup subscription
        return () => unsubscribe();
    }, []);

    /**
     * Sign in with Google
     */
    const signInWithGoogle = async () => {
        try {
            setError(null);
            setLoading(true);
            
            const result = await signInWithPopup(auth, googleProvider);
            const token = await result.user.getIdToken();
            
            setUser({
                uid: result.user.uid,
                email: result.user.email,
                displayName: result.user.displayName,
                photoURL: result.user.photoURL,
                token
            });
            
            return result.user;
        } catch (err) {
            console.error('Sign in error:', err);
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    /**
     * Sign out
     */
    const signOut = async () => {
        try {
            setError(null);
            await firebaseSignOut(auth);
            setUser(null);
        } catch (err) {
            console.error('Sign out error:', err);
            setError(err.message);
            throw err;
        }
    };

    /**
     * Get fresh ID token (for API calls)
     */
    const getIdToken = async () => {
        if (!auth.currentUser) {
            throw new Error('No user signed in');
        }
        return await auth.currentUser.getIdToken(true);
    };

    const value = {
        user,
        loading,
        error,
        signInWithGoogle,
        signOut,
        getIdToken
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export default AuthContext;
