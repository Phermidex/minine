'use client';
import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { onAuthStateChanged, User, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut as firebaseSignOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, firestore } from '@/firebase/config';
import type { UserProfile } from '@/types/firebase';
import { Loader2 } from 'lucide-react';

interface AuthContextType {
  user: (User & UserProfile) | null;
  isAdmin: boolean;
  loading: boolean;
  signIn: (email: string, pass: string) => Promise<any>;
  signUp: (email: string, pass: string, displayName: string) => Promise<any>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<(User & UserProfile) | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDocRef = doc(firestore, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          const userProfile = userDoc.data() as UserProfile;
          setUser({ ...firebaseUser, ...userProfile });
          setIsAdmin(userProfile.role === 'admin');
        } else {
            // This case might happen if the user doc creation failed after signup.
            setUser(firebaseUser as User & UserProfile);
            setIsAdmin(false);
        }
      } else {
        setUser(null);
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = (email: string, pass: string) => {
      return signInWithEmailAndPassword(auth, email, pass);
  }

  const signUp = async (email: string, pass: string, displayName: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
    const firebaseUser = userCredential.user;

    // Create user document in Firestore
    const userDocRef = doc(firestore, 'users', firebaseUser.uid);
    const newUserProfile: UserProfile = {
      email: firebaseUser.email!,
      displayName: displayName,
      role: 'user', // Default role
    };
    await setDoc(userDocRef, newUserProfile);

    // In a real app, you might want to send a verification email here.
    return userCredential;
  }

  const signOut = async () => {
    await firebaseSignOut(auth);
  }

  const value = { user, isAdmin, loading, signIn, signUp, signOut };

  return (
    <AuthContext.Provider value={value}>
        {loading ? (
             <div className="flex min-h-screen w-full flex-col items-center justify-center">
                <Loader2 className="h-16 w-16 animate-spin" />
            </div>
        ) : children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
