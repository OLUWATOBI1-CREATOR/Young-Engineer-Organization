import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, UserCredential } from 'firebase/auth';
import { auth, loginWithGoogle, logout, db, loginWithEmail, registerWithEmail } from './firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  firstName?: string;
  lastName?: string;
  photoURL: string;
  phoneNumber?: string;
  role: 'student' | 'admin' | 'staff';
  status?: 'active' | 'inactive';
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signIn: () => Promise<UserCredential>;
  signInEmail: (email: string, pass: string) => Promise<UserCredential>;
  signUpEmail: (email: string, pass: string) => Promise<UserCredential>;
  signOut: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        // Sync profile with timeout/error handling
        let step = 'getDoc';
        try {
          const deletedDoc = await getDoc(doc(db, 'deleted_users', user.uid));
          if (deletedDoc.exists()) {
            console.warn("Account has been deleted");
            await logout();
            setProfile(null);
            setLoading(false);
            return;
          }

          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            const data = userDoc.data() as UserProfile;
            
            // Fix existing legacy display names for David
            if (data.displayName.includes('davidarulefela+') || data.displayName === 'davidarulefela+admin' || data.displayName === 'davidarulefela+staff') {
              data.displayName = 'David Arulefela';
              await setDoc(doc(db, 'users', user.uid), { displayName: 'David Arulefela' }, { merge: true });
            }

            if (data.status === 'inactive') {
              console.warn("Account is deactivated");
              await logout();
              setProfile(null);
            } else {
              setProfile(data);
            }
          } else {
            step = 'setDoc';
            // New user defaults to student
            let defaultRole: 'student' | 'admin' | 'staff' = 'student';
            const emailLower = user.email?.toLowerCase() || '';
            if (emailLower.includes('+admin@') || emailLower === 'davidarulefela@gmail.com') {
              defaultRole = 'admin';
            } else if (emailLower.includes('+staff@')) {
              defaultRole = 'staff';
            }

            let displayName = user.displayName || user.email?.split('@')[0] || 'Guest User';
            
            // Fix: Strip admin/staff aliases and format David's name correctly
            if (!user.displayName && (displayName.includes('+admin') || displayName.includes('+staff'))) {
              displayName = displayName.split('+')[0];
              if (displayName.toLowerCase() === 'davidarulefela') {
                displayName = 'David Arulefela';
              } else {
                displayName = displayName.charAt(0).toUpperCase() + displayName.slice(1);
              }
            }

            const newProfile: UserProfile = {
              uid: user.uid,
              email: user.email || '',
              displayName: displayName,
              photoURL: user.photoURL || '',
              role: defaultRole,
            };
            await setDoc(doc(db, 'users', user.uid), {
              ...newProfile,
              createdAt: serverTimestamp(),
            });
            setProfile(newProfile);
          }
        } catch (error) {
          console.error(`Firestore unreachable during ${step}, using local fallback profile:`, error);
          // Set a minimal fallback profile so the app doesn't break
          setProfile({
            uid: user.uid,
            email: user.email || '',
            displayName: user.displayName || 'User (Offline)',
            photoURL: user.photoURL || '',
            role: 'student' // Default to student when offline
          });
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
  }, []);

  const updateProfile = async (data: Partial<UserProfile>) => {
    if (!user) return;
    const userRef = doc(db, 'users', user.uid);
    await setDoc(userRef, { ...data, updatedAt: serverTimestamp() }, { merge: true });
    // Update local state
    if (profile) {
      setProfile({ ...profile, ...data });
    }
  };

  const value = {
    user,
    profile,
    loading,
    signIn: loginWithGoogle,
    signInEmail: loginWithEmail,
    signUpEmail: registerWithEmail,
    signOut: logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
