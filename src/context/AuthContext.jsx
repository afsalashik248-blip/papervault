import { createContext, useContext, useState, useEffect } from 'react';
import { auth, googleProvider } from '../firebase';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { createUserProfile, getUserProfile, updateUserProfile } from '../services/firestore';

const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);       // enriched user object
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Listen to Firebase auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        // Fetch or create Firestore profile
        let profile = await getUserProfile(fbUser.uid);
        if (!profile) {
          profile = await createUserProfile(fbUser.uid, {
            name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Student',
            email: fbUser.email || '',
            photoURL: fbUser.photoURL || null,
          });
        }
        setUser(profile);
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  // Email + password login
  const login = async (email, password) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    return cred.user;
  };

  // Email + password sign up
  const signUp = async (name, email, password) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: name.trim() });
    await createUserProfile(cred.user.uid, {
      name: name.trim(),
      email: email.trim(),
      photoURL: null,
    });
    return cred.user;
  };

  // Google sign-in
  const loginWithGoogle = async () => {
    const result = await signInWithPopup(auth, googleProvider);
    const fbUser = result.user;
    let profile = await getUserProfile(fbUser.uid);
    if (!profile) {
      profile = await createUserProfile(fbUser.uid, {
        name: fbUser.displayName || 'Student',
        email: fbUser.email || '',
        photoURL: fbUser.photoURL || null,
      });
    }
    setUser(profile);
    return fbUser;
  };

  // Logout
  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  // Upgrade tier (mock — would normally be handled by payment webhook)
  const upgradeToPremium = async () => {
    if (user) {
      await updateUserProfile(user.uid, { tier: 'premium' });
      setUser(prev => ({ ...prev, tier: 'premium' }));
    }
  };

  // Refresh the profile from Firestore
  const refreshProfile = async () => {
    if (firebaseUser) {
      const profile = await getUserProfile(firebaseUser.uid);
      if (profile) setUser(profile);
    }
  };

  const value = {
    user,
    loading,
    login,
    signUp,
    loginWithGoogle,
    logout,
    upgradeToPremium,
    refreshProfile,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isPremium: user?.tier === 'premium',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
