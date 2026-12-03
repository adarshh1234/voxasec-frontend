'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  AlertTriangle,
  Bot,
  Box,
  CheckSquare,
  FileLock2,
  FileText,
  Globe,
  LogOut,
  Menu,
  PackageCheck,
  Plug,
  Settings,
  ShieldAlert,
  Terminal,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoIntegrations } from '@/context/DemoIntegrationContext';
import { VoxaSecLogo } from './VoxaSecLogo';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Overview', icon: Activity },
  { href: '/dashboard/integrations', label: 'Agent Integrations', icon: Plug },
  { href: '/dashboard/agents', label: 'AI Agents', icon: Bot },
  { href: '/dashboard/commands', label: 'Command Security', icon: Terminal },
  { href: '/dashboard/files', label: 'File Access', icon: FileLock2 },
  { href: '/dashboard/packages', label: 'Package Security', icon: PackageCheck },
  { href: '/dashboard/network', label: 'Network Egress', icon: Globe },
  { href: '/dashboard/policies', label: 'OPA Policies', icon: ShieldAlert },
  { href: '/dashboard/approvals', label: 'Approvals', icon: CheckSquare },
  { href: '/dashboard/incidents', label: 'Incidents', icon: AlertTriangle },
  { href: '/dashboard/audit', label: 'Audit Logs', icon: FileText },
  { href: '/dashboard/sandbox', label: 'Docker Sandbox', icon: Box },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout, socketConnected, isDemoSession } = useAuth();
  const { antigravity } = useDemoIntegrations();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#080808]">
        <div className="flex flex-col items-center gap-4">
          <VoxaSecLogo variant="shield" size={44} />
          <span className="text-xs tracking-widest uppercase text-[#A1A1AA]">
            Initializing VoxaSec Console...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#080808] text-white">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#101010] border-r border-[#303030] flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#303030]">
          <Link href="/" className="flex items-center">
            <VoxaSecLogo variant="full" size={32} theme="dark" />
          </Link>
          <button
            className="lg:hidden text-[#A1A1AA] hover:text-white"
            onClick={() => setMobileOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === '/dashboard'
                ? pathname === '/dashboard'
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? 'bg-[#F4433B]/15 text-white border border-[#F4433B]/50 shadow-[0_0_16px_-6px_rgba(244,67,59,0.55)]'
                    : 'text-[#A1A1AA] hover:text-white hover:bg-[#181818] border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#F4433B]' : ''}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#303030] space-y-3">
          <div className="px-3 py-2.5 rounded-lg bg-[#181818] border border-[#303030]">
            <div className="text-xs font-medium text-white truncate">{user.name}</div>
            <div className="text-[11px] text-[#A1A1AA] truncate">{user.organizationName}</div>
            <div className="mt-1.5 inline-block text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#F4433B]/15 text-[#F4433B] border border-[#F4433B]/35 font-semibold">
              {user.role.replace('_', ' ')}
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#A1A1AA] hover:text-[#F4433B] hover:bg-[#F4433B]/10 border border-[#303030] hover:border-[#F4433B]/40 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-6 border-b border-[#303030] bg-[#101010]/90 backdrop-blur-md flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-[#181818]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 lg:hidden">
              <VoxaSecLogo variant="shield" size={24} />
            </div>
            <span className="text-xs uppercase tracking-widest text-[#71717A] hidden sm:inline">
              Org: <span className="text-white font-semibold">{user.organizationName}</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {antigravity.status === 'connected' && (
              <Link
                href="/dashboard/integrations/google-antigravity"
                className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full text-xs bg-[#F4433B]/15 text-white border border-[#F4433B]/45"
              >
                <span className="w-2 h-2 rounded-full bg-[#F4433B] animate-pulse" />
                Antigravity Connected (Demo)
              </Link>
            )}
            <div
              className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs border ${
                socketConnected || isDemoSession
                  ? 'bg-[#181818] text-white border-[#303030]'
                  : 'bg-[#181818] text-[#71717A] border-[#303030]'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  socketConnected || isDemoSession ? 'bg-[#F4433B] animate-pulse' : 'bg-[#71717A]'
                }`}
              />
              {isDemoSession
                ? 'Demo Mode'
                : socketConnected
                ? 'Live Telemetry'
                : 'Connecting...'}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-voxasec-grid bg-[size:36px_36px]">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
