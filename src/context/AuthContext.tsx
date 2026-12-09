import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  fetchUserProfile,
  sendPasswordResetEmail,
  signInWithEmail,
  signOutUser,
  signUpWithEmail,
  updateUserPassword,
  updateUserProfile,
} from '../services/authService';
import type { ProfileRow } from '../types/database';

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: ProfileRow | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isConfigured: boolean;
  isAuthModalOpen: boolean;
  authModalMode: 'login' | 'register' | 'forgot' | 'reset';
  openAuthModal: (mode?: 'login' | 'register' | 'forgot' | 'reset') => void;
  closeAuthModal: () => void;
  isAccountOpen: boolean;
  openAccount: () => void;
  closeAccount: () => void;
  isAdminOpen: boolean;
  openAdmin: () => void;
  closeAdmin: () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  changePassword: (newPassword: string) => Promise<void>;
  saveProfile: (updates: { full_name?: string; phone?: string }) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<
    'login' | 'register' | 'forgot' | 'reset'
  >('login');
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  const loadProfile = useCallback(async (uid: string) => {
    const prof = await fetchUserProfile(uid);
    setProfile(prof);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setIsLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setUser(data.session?.user ?? null);
      if (data.session?.user) {
        loadProfile(data.session.user.id);
      }
      setIsLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        loadProfile(nextSession.user.id);
      } else {
        setProfile(null);
        setIsAccountOpen(false);
        setIsAdminOpen(false);
      }
      if (event === 'PASSWORD_RECOVERY') {
        setAuthModalMode('reset');
        setIsAuthModalOpen(true);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signIn = async (email: string, password: string) => {
    const res = await signInWithEmail(email, password);
    setUser(res.user);
    setSession(res.session);
    await loadProfile(res.user.id);
    setIsAuthModalOpen(false);
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    const res = await signUpWithEmail(email, password, fullName);
    if (res.session && res.user) {
      setUser(res.user);
      setSession(res.session);
      await loadProfile(res.user.id);
      setIsAuthModalOpen(false);
    }
  };

  const signOut = async () => {
    await signOutUser();
    setUser(null);
    setSession(null);
    setProfile(null);
    setIsAccountOpen(false);
    setIsAdminOpen(false);
  };

  const requestPasswordReset = async (email: string) => {
    await sendPasswordResetEmail(email);
  };

  const changePassword = async (newPassword: string) => {
    await updateUserPassword(newPassword);
    setIsAuthModalOpen(false);
  };

  const saveProfile = async (updates: { full_name?: string; phone?: string }) => {
    if (!user) throw new Error('Not signed in');
    const updated = await updateUserProfile(user.id, updates);
    setProfile(updated);
  };

  const refreshProfile = async () => {
    if (user) await loadProfile(user.id);
  };

  const value: AuthContextValue = {
    user,
    session,
    profile,
    isLoading,
    isAuthenticated: Boolean(user),
    isAdmin: profile?.role === 'admin',
    isConfigured: isSupabaseConfigured,
    isAuthModalOpen,
    authModalMode,
    openAuthModal: (mode = 'login') => {
      setAuthModalMode(mode);
      setIsAuthModalOpen(true);
    },
    closeAuthModal: () => setIsAuthModalOpen(false),
    isAccountOpen,
    openAccount: () => setIsAccountOpen(true),
    closeAccount: () => setIsAccountOpen(false),
    isAdminOpen,
    openAdmin: () => setIsAdminOpen(true),
    closeAdmin: () => setIsAdminOpen(false),
    signIn,
    signUp,
    signOut,
    requestPasswordReset,
    changePassword,
    saveProfile,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
