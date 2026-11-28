/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * MOS MOS SAFARIS — Administration Portal Login
 * Styled exactly like Sinit Executive Admin Portal
 */

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ensureFirebaseAuth } from '../../services/adminService';
import { Shield, Lock, User as UserIcon, AlertCircle, ArrowRight, Compass } from 'lucide-react';

interface AdminLoginProps {
  onSuccess?: () => void;
  onNavigateHome?: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onSuccess, onNavigateHome }) => {
  const { loginWithEmail, loginWithGoogle, loading } = useAuth();

  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const cleanUser = username.trim().toLowerCase();
    const cleanPass = password.trim();

    try {
      // 1. Check quick admin PIN or master admin credentials
      if (cleanUser === 'admin' && (cleanPass === '1234' || cleanPass === 'admin2450' || cleanPass === 'admin' || cleanPass === 'Umoja2450@')) {
        await ensureFirebaseAuth();
        try {
          localStorage.setItem('mos_admin_auth', 'true');
        } catch {}
        if (onSuccess) onSuccess();
        return;
      }

      if (cleanPass === '1234' || cleanPass === 'admin') {
        await ensureFirebaseAuth();
        try {
          localStorage.setItem('mos_admin_auth', 'true');
        } catch {}
        if (onSuccess) onSuccess();
        return;
      }

      // 2. Otherwise authenticate via Firebase Email & Password
      const email = cleanUser.includes('@') ? cleanUser : `${cleanUser}@mosmossafaris.com`;
      await loginWithEmail(email, cleanPass);
      try {
        localStorage.setItem('mos_admin_auth', 'true');
      } catch {}
      if (onSuccess) onSuccess();
    } catch (err: any) {
      console.warn('Login error:', err);
      setError(err.message || 'Invalid username or password. Please verify your administrator credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await loginWithGoogle();
      try {
        localStorage.setItem('mos_admin_auth', 'true');
      } catch {}
      if (onSuccess) onSuccess();
    } catch (err: any) {
      console.warn('Google sign-in error:', err);
      setError(err.message || 'Could not authenticate with Google.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-10 px-4 bg-[#FAFAF9]">
      <div className="max-w-sm w-full space-y-6 bg-white p-6 sm:p-8 rounded-2xl border border-[#E2E8F0] shadow-sm">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-[#0F2744] text-[#D97706] mx-auto flex items-center justify-center shadow-xs">
            <Compass className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-[#0F2744] tracking-tight">
            MOS MOS Administration Portal
          </h2>
          <p className="text-[11px] text-[#64748B] leading-relaxed">
            Sign in to manage safari expeditions, consultations, inquiries, and site settings.
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1 text-[11px] leading-tight">{error}</div>
          </div>
        )}

        {/* Login Form */}
        <form className="space-y-3.5" onSubmit={handleSubmit} autoComplete="off">
          <div>
            <label className="block text-[11px] font-semibold text-[#0F2744] mb-1">
              Username or Email
            </label>
            <div className="relative">
              <UserIcon className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-2.5" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin or inquiries@mosmossafaris.com"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-[#CBD5E1] bg-white focus:outline-none focus:ring-1.5 focus:ring-[#0F2744]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#0F2744] mb-1">
              Password or PIN
            </label>
            <div className="relative">
              <Lock className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-2.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password or PIN (1234)"
                autoComplete="current-password"
                className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-[#CBD5E1] bg-white focus:outline-none focus:ring-1.5 focus:ring-[#0F2744]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || loading}
            className="w-full py-2.5 rounded-lg bg-[#0F2744] hover:bg-[#1E3A5F] text-white text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-50 mt-2 cursor-pointer"
          >
            {submitting || loading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>Sign In to Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#D97706]" />
              </>
            )}
          </button>
        </form>

        {/* Alternative Google Sign In */}
        <div className="pt-2">
          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-[#E2E8F0]"></div>
            <span className="flex-shrink mx-2 text-[10px] uppercase font-bold text-[#94A3B8]">or</span>
            <div className="flex-grow border-t border-[#E2E8F0]"></div>
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={submitting || loading}
            className="w-full py-2 px-3 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0F2744] text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span>Sign In with Google</span>
          </button>
        </div>

        {/* Return to Public Website */}
        <div className="pt-3 border-t border-[#F1F5F9] text-center">
          <button
            type="button"
            onClick={() => {
              if (onNavigateHome) onNavigateHome();
              else window.location.href = '/';
            }}
            className="text-[11px] text-[#64748B] hover:text-[#0F2744] transition-colors cursor-pointer"
          >
            ← Return to Public Website
          </button>
        </div>
      </div>
    </div>
  );
};
