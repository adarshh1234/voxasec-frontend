'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { VoxaSecLogo } from '@/components/VoxaSecLogo';
import { useAuth } from '@/context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(name, email, password, organizationName);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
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
            <h1 className="text-xl font-bold text-white">Initialize Organization</h1>
            <p className="text-xs text-[#A1A1AA] mt-0.5">Create your security operations workspace</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-[#F4433B]/15 border border-[#F4433B]/45 text-xs text-[#F4433B]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Mercer"
              className="w-full px-3.5 py-2.5 rounded-lg vox-input text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">Organization Name</label>
            <input
              type="text"
              required
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              placeholder="Acme Security Labs"
              className="w-full px-3.5 py-2.5 rounded-lg vox-input text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">Work Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@acmelabs.io"
              className="w-full px-3.5 py-2.5 rounded-lg vox-input text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
              Password (min 8 chars)
            </label>
            <input
              type="password"
              required
              minLength={8}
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
            <ShieldCheck className="w-4 h-4" />
            {submitting ? 'Creating Workspace...' : 'Create Organization'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#A1A1AA]">
          Already registered?{' '}
          <Link href="/login" className="text-[#F4433B] hover:underline font-medium">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
