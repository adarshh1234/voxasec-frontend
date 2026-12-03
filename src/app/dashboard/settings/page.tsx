'use client';

import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { useAuth } from '@/context/AuthContext';
import { apiFetch, isBackendConfigured } from '@/lib/api';

interface OrgData {
  name: string;
  slug: string;
  settings: {
    failClosedHighRisk: boolean;
    approvalTimeoutMinutes: number;
    workspaceRoot: string;
    allowedDomains: string[];
    blockedDomains: string[];
    protectedPaths: string[];
  };
}

interface UserRow {
  _id: string;
  name: string;
  email: string;
  role: string;
}

export default function SettingsPage() {
  const { isDemoSession } = useAuth();
  const [org, setOrg] = useState<OrgData | null>(null);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [allowedDomains, setAllowedDomains] = useState('');
  const [blockedDomains, setBlockedDomains] = useState('');
  const [protectedPaths, setProtectedPaths] = useState('');
  const [failClosed, setFailClosed] = useState(true);
  const [savedMsg, setSavedMsg] = useState('');

  const load = async () => {
    if (isDemoSession || !isBackendConfigured()) {
      setOrg({
        name: 'VoxaSec Demo Workspace',
        slug: 'voxasec-demo',
        settings: {
          failClosedHighRisk: true,
          approvalTimeoutMinutes: 30,
          workspaceRoot: '/workspace',
          allowedDomains: ['registry.npmjs.org', 'pypi.org', 'api.github.com'],
          blockedDomains: ['169.254.169.254', 'pastebin.com'],
          protectedPaths: ['.env', '.ssh', 'id_rsa'],
        },
      });
      setUsers([
        { _id: 'demo-user-01', name: 'Security Lead (Demo)', email: 'demo@voxasec.io', role: 'admin' },
      ]);
      setAllowedDomains('registry.npmjs.org, pypi.org, api.github.com');
      setBlockedDomains('169.254.169.254, pastebin.com');
      setProtectedPaths('.env, .ssh, id_rsa');
      setFailClosed(true);
      return;
    }
    try {
      const res = await apiFetch<{ organization: OrgData; users: UserRow[] }>('/settings');
      setOrg(res.organization);
      setUsers(res.users);
      setAllowedDomains(res.organization.settings.allowedDomains.join(', '));
      setBlockedDomains(res.organization.settings.blockedDomains.join(', '));
      setProtectedPaths(res.organization.settings.protectedPaths.join(', '));
      setFailClosed(res.organization.settings.failClosedHighRisk);
    } catch {
      // ignore if backend unavailable
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg('');
    await apiFetch('/settings/organization', {
      method: 'PATCH',
      body: JSON.stringify({
        settings: {
          failClosedHighRisk: failClosed,
          allowedDomains: allowedDomains.split(',').map((s) => s.trim()).filter(Boolean),
          blockedDomains: blockedDomains.split(',').map((s) => s.trim()).filter(Boolean),
          protectedPaths: protectedPaths.split(',').map((s) => s.trim()).filter(Boolean),
        },
      }),
    });
    setSavedMsg('Organization security settings saved.');
    await load();
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Security &amp; Organization Settings</h1>
          <p className="text-xs text-[#A1A1AA] mt-0.5">
            Configure fail-closed enforcement, domain allowlists/blocklists, protected paths &amp; RBAC
          </p>
        </div>

        {savedMsg && (
          <div className="p-3 rounded-lg bg-[#181818] border border-[#F4433B]/45 text-xs text-white">
            {savedMsg}
          </div>
        )}

        <form onSubmit={handleSave} className="vox-card rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-white">Fail-Closed on High-Risk Errors</div>
              <div className="text-xs text-[#A1A1AA]">
                Automatically BLOCK high/critical actions if OPA or policy evaluation times out
              </div>
            </div>
            <input
              type="checkbox"
              checked={failClosed}
              onChange={(e) => setFailClosed(e.target.checked)}
              className="w-4 h-4 accent-[#F4433B]"
            />
          </div>

          <div>
            <label className="block text-xs text-[#A1A1AA] mb-1">
              Allowed Egress Domains (comma-separated)
            </label>
            <input
              value={allowedDomains}
              onChange={(e) => setAllowedDomains(e.target.value)}
              className="w-full px-3 py-2 rounded-lg vox-input font-mono text-xs"
            />
          </div>

          <div>
            <label className="block text-xs text-[#A1A1AA] mb-1">
              Blocked Egress Domains / IPs (comma-separated)
            </label>
            <input
              value={blockedDomains}
              onChange={(e) => setBlockedDomains(e.target.value)}
              className="w-full px-3 py-2 rounded-lg vox-input font-mono text-xs"
            />
          </div>

          <div>
            <label className="block text-xs text-[#A1A1AA] mb-1">
              Protected File Patterns (comma-separated)
            </label>
            <input
              value={protectedPaths}
              onChange={(e) => setProtectedPaths(e.target.value)}
              className="w-full px-3 py-2 rounded-lg vox-input font-mono text-xs"
            />
          </div>

          <button
            type="submit"
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold vox-btn-primary"
          >
            <Save className="w-3.5 h-3.5" /> Save Security Configuration
          </button>
        </form>

        <div className="vox-card rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-3">
            Organization Members ({org?.name})
          </h3>
          <table className="w-full text-left text-xs">
            <thead className="text-[#A1A1AA] border-b border-[#303030]">
              <tr>
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#303030]/60">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-[#181818]">
                  <td className="py-2.5 pr-4 text-white">{u.name}</td>
                  <td className="py-2.5 pr-4 text-[#A1A1AA]">{u.email}</td>
                  <td className="py-2.5 uppercase text-[#F4433B] font-semibold">{u.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
