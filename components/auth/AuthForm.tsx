/**
 * AuthForm
 * Reusable, presentational auth form for login & signup.
 * NO backend / auth logic — submitting simply routes to the dashboard.
 */

'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Loader2, Scan } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';

interface AuthFormProps {
  mode: 'login' | 'signup';
}

function Field({
  icon,
  ...props
}: { icon: React.ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex items-center gap-3 rounded-xl border border-nesy-accent/40 bg-nesy-bg/40 px-4 py-3 focus-within:border-nesy-positive">
      <span className="text-nesy-muted">{icon}</span>
      <input
        {...props}
        className="w-full bg-transparent text-sm text-nesy-surface outline-none placeholder:text-nesy-muted"
      />
    </label>
  );
}

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isSignup = mode === 'signup';

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setError(null);
    if (!supabase) {
      setError('Supabase is not configured yet. Add your public keys to the environment file first.');
      return;
    }

    setLoading(true);
    try {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || window.location.origin;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${appUrl}/api/auth/callback?next=/dashboard`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });

      if (error) {
        setError(error.message ?? 'Google sign-in failed');
      }
    } catch {
      setError('Google sign-in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    setError(null);

    const form = new FormData(e.currentTarget);
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');
    const fullName = String(form.get('fullName') ?? '').trim();

    setLoading(true);
    try {
      const endpoint = isSignup ? '/api/auth/signup' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          isSignup ? { email, password, fullName } : { email, password }
        ),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error ?? 'Something went wrong. Please try again.');
        return;
      }

      // Session cookie is set by the server; go to the intended page.
      const redirect = searchParams.get('redirect');
      router.push(redirect && redirect.startsWith('/dashboard') ? redirect : '/dashboard');
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-nesy-bg to-nesy-bgAlt px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md rounded-3xl border border-nesy-accent/40 bg-nesy-accent/10 p-8 backdrop-blur-xl shadow-2xl"
      >
        <div className="mb-8 text-center">
          <span className="text-2xl font-bold tracking-tight text-nesy-surface">
            NeSy<span className="text-nesy-positive"> AI</span>
          </span>
          <h1 className="mt-4 text-xl font-semibold text-nesy-surface">
            {isSignup ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="mt-1 text-sm text-nesy-muted">
            {isSignup
              ? 'Start your wellness journey today.'
              : 'Sign in to continue your journey.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="mb-2 flex items-center justify-center gap-2 rounded-xl border border-nesy-accent/40 bg-nesy-bg/50 px-4 py-3 text-sm font-semibold text-nesy-surface transition hover:bg-nesy-accent/20 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Scan size={16} />}
          Continue with Google
        </button>

        <div className="my-2 flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-nesy-muted">
          <div className="h-px flex-1 bg-nesy-accent/25" />
          <span>or</span>
          <div className="h-px flex-1 bg-nesy-accent/25" />
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {isSignup && (
            <Field
              icon={<User size={18} />}
              name="fullName"
              type="text"
              placeholder="Full name"
              autoComplete="name"
              required
            />
          )}
          <Field
            icon={<Mail size={18} />}
            name="email"
            type="email"
            placeholder="Email address"
            autoComplete="email"
            required
          />
          <Field
            icon={<Lock size={18} />}
            name="password"
            type="password"
            placeholder="Password"
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            minLength={isSignup ? 8 : undefined}
            required
          />

          {error && (
            <p className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}

          {!isSignup && (
            <div className="text-right">
              <button type="button" className="text-xs text-nesy-muted hover:text-nesy-surface">
                Forgot password?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-nesy-positive px-4 py-3 text-sm font-semibold text-nesy-bg transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            {loading
              ? isSignup
                ? 'Creating account…'
                : 'Signing in…'
              : isSignup
              ? 'Create account'
              : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-nesy-muted">
          {isSignup ? 'Already have an account? ' : "Don't have an account? "}
          <Link
            href={isSignup ? '/login' : '/signup'}
            className="font-medium text-nesy-positive hover:underline"
          >
            {isSignup ? 'Sign in' : 'Sign up'}
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
