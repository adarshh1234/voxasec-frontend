'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Lock } from 'lucide-react';
import { VoxaSecLogo } from '@/components/VoxaSecLogo';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const { login, enterDemoMode } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#080808] bg-voxasec-grid bg-[size:36px_36px] px-4">
      <div className="w-full max-w-md vox-card rounded-2xl p-8">
        <div className="mb-6 space-y-3">
          <Link href="/" className="inline-block">
            <VoxaSecLogo variant="full" size={34} theme="dark" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-white">Sign in to Console</h1>
            <p className="text-xs text-[#A1A1AA] mt-0.5">AI Agent Behaviour Firewall Console</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-[#F4433B]/15 border border-[#F4433B]/45 text-xs text-[#F4433B]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="analyst@company.io"
              className="w-full px-3.5 py-2.5 rounded-lg vox-input text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-lg vox-input text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold vox-btn-primary disabled:opacity-60"
          >
            <Lock className="w-4 h-4" />
            {submitting ? 'Authenticating...' : 'Access Console'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-[#303030]">
          <button
            type="button"
            onClick={() => {
              enterDemoMode();
              router.push('/dashboard/integrations');
            }}
            className="w-full py-2.5 rounded-lg text-xs font-semibold bg-[#181818] text-white border border-[#303030] hover:border-[#F4433B]/60 transition"
          >
            Launch Interactive Frontend Demo
          </button>
        </div>

        <p className="mt-6 text-center text-xs text-[#A1A1AA]">
          Need an organization workspace?{' '}
          <Link href="/register" className="text-[#F4433B] hover:underline font-medium">
            Create Organization
          </Link>
        </p>
      </div>
    </div>
  );
}
