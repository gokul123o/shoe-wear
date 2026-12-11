import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Lock, Mail, User, X } from 'lucide-react';
import { BRAND_CONFIG } from '../../config/brand';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';

export function AuthModal() {
  const {
    isAuthModalOpen,
    authModalMode,
    openAuthModal,
    closeAuthModal,
    signIn,
    signUp,
    requestPasswordReset,
    changePassword,
    isConfigured,
  } = useAuth();
  const { showToast } = useStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isAuthModalOpen) return null;

  const switchMode = (mode: 'login' | 'register' | 'forgot' | 'reset') => {
    setErrorMsg(null);
    setSuccessMsg(null);
    openAuthModal(mode);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!isConfigured) {
      setErrorMsg(
        'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env to enable authentication.'
      );
      return;
    }

    if (authModalMode === 'register' || authModalMode === 'reset') {
      const hasMinLen = password.length >= 8;
      const hasLetter = /[A-Za-z]/.test(password);
      const hasNumber = /\d/.test(password);
      if (!hasMinLen || !hasLetter || !hasNumber) {
        setErrorMsg(
          'Password must be at least 8 characters and include both letters and numbers.'
        );
        return;
      }
    }

    setLoading(true);
    try {
      if (authModalMode === 'login') {
        await signIn(email, password);
        showToast('Welcome back!');
      } else if (authModalMode === 'register') {
        await signUp(email, password, fullName);
        setSuccessMsg(
          'Account created! Check your inbox if email verification is enabled.'
        );
      } else if (authModalMode === 'forgot') {
        await requestPasswordReset(email);
        setSuccessMsg('Password reset link sent to your email.');
      } else if (authModalMode === 'reset') {
        await changePassword(password);
        showToast('Password updated successfully');
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Authentication request failed.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Account Authentication"
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAuthModal}
          className="fixed inset-0 bg-black/55 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.97 }}
          transition={{ duration: 0.25 }}
          className="relative z-10 w-full max-w-md rounded-3xl bg-white border border-[#EEEEEE] p-6 sm:p-8 shadow-2xl text-[#151515]"
        >
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close authentication modal"
            className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#F7F7F7] text-[#151515] hover:bg-[#EEEEEE] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>

          <h2 className="text-2xl font-extrabold text-[#151515]">
            {authModalMode === 'login' && 'Sign In'}
            {authModalMode === 'register' && 'Create Account'}
            {authModalMode === 'forgot' && 'Reset Password'}
            {authModalMode === 'reset' && 'Set New Password'}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#777777]">
            {authModalMode === 'login' &&
              'Access your synced bag, wishlist, and order history.'}
            {authModalMode === 'register' &&
              `Join ${BRAND_CONFIG.name} for seamless multi-device shopping.`}
            {authModalMode === 'forgot' &&
              'Enter your account email to receive a recovery link.'}
            {authModalMode === 'reset' &&
              'Enter a new secure password for your account.'}
          </p>

          {errorMsg && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#E50914]/30 bg-[#E50914]/5 p-3 text-xs text-[#99000A]">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#E50914]" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {authModalMode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-[#777777] mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#777777]" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Mercer"
                    className="w-full h-11 rounded-xl border border-[#EEEEEE] bg-[#F7F7F7] pl-10 pr-4 text-sm text-[#151515] placeholder:text-[#777777] focus:border-[#E50914] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            )}

            {authModalMode !== 'reset' && (
              <div>
                <label className="block text-xs font-semibold text-[#777777] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#777777]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-11 rounded-xl border border-[#EEEEEE] bg-[#F7F7F7] pl-10 pr-4 text-sm text-[#151515] placeholder:text-[#777777] focus:border-[#E50914] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            )}

            {authModalMode !== 'forgot' && (
              <div>
                <label className="block text-xs font-semibold text-[#777777] mb-1.5">
                  {authModalMode === 'reset' ? 'New Password' : 'Password'}
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#777777]" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 rounded-xl border border-[#EEEEEE] bg-[#F7F7F7] pl-10 pr-4 text-sm text-[#151515] placeholder:text-[#777777] focus:border-[#E50914] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            )}

            {authModalMode === 'login' && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => switchMode('forgot')}
                  className="text-xs font-semibold text-[#777777] hover:text-[#E50914] transition-colors cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-full bg-[#E50914] text-sm font-bold text-white hover:bg-[#C9000D] transition-colors cursor-pointer disabled:opacity-50"
            >
              {loading
                ? 'Please wait...'
                : authModalMode === 'login'
                  ? 'Sign In'
                  : authModalMode === 'register'
                    ? 'Create Account'
                    : authModalMode === 'forgot'
                      ? 'Send Reset Link'
                      : 'Update Password'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#EEEEEE] text-center text-xs text-[#777777]">
            {authModalMode === 'login' ? (
              <>
                New to {BRAND_CONFIG.name}?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="font-bold text-[#E50914] hover:underline cursor-pointer"
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-bold text-[#E50914] hover:underline cursor-pointer"
                >
                  Sign in
                </button>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
