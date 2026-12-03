'use client';

import React, { useEffect, useState } from 'react';
import { PackageCheck, Search } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { DecisionBadge, PackageClassBadge } from '@/components/StatusBadge';
import { apiFetch } from '@/lib/api';

interface AgentOption {
  _id: string;
  name: string;
}

interface PackageScanItem {
  _id: string;
  agentName: string;
  packageName: string;
  ecosystem: 'npm' | 'pypi';
  classification: string;
  riskScore: number;
  signals: string[];
  typosquatTarget?: string;
  decision: string;
  scannedAt: string;
}

export default function PackagesPage() {
  const [agents, setAgents] = useState<AgentOption[]>([]);
  const [scans, setScans] = useState<PackageScanItem[]>([]);
  const [agentId, setAgentId] = useState('');
  const [packageName, setPackageName] = useState('express');
  const [ecosystem, setEcosystem] = useState<'npm' | 'pypi'>('npm');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [agRes, scanRes] = await Promise.all([
        apiFetch<{ agents: AgentOption[] }>('/agents'),
        apiFetch<{ scans: PackageScanItem[] }>('/actions/packages'),
      ]);
      setAgents(agRes.agents);
      if (!agentId && agRes.agents.length > 0) setAgentId(agRes.agents[0]._id);
      setScans(scanRes.scans);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load package scans');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agentId) return;
    setError('');
    try {
      await apiFetch('/actions/simulate', {
        method: 'POST',
        body: JSON.stringify({
          agentId,
          category: 'package',
          actionType: 'PACKAGE_INSTALL',
          packageName,
          packageManager: ecosystem,
        }),
      });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Package evaluation failed');
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Package Security</h1>
          <p className="text-xs text-[#A1A1AA] mt-0.5">
            Pre-installation screening for npm &amp; PyPI: typosquatting, lifecycle scripts, and malicious intelligence
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-[#F4433B]/15 border border-[#F4433B]/45 text-xs text-[#F4433B]">
            {error}
          </div>
        )}

        <form onSubmit={handleEvaluate} className="vox-card rounded-xl p-5 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs text-[#A1A1AA] mb-1">Agent</label>
            <select
              value={agentId}
              onChange={(e) => setAgentId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg vox-input text-sm"
            >
              {agents.map((a) => (
                <option key={a._id} value={a._id}>{a.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#A1A1AA] mb-1">Ecosystem</label>
            <select
              value={ecosystem}
              onChange={(e) => setEcosystem(e.target.value as 'npm' | 'pypi')}
              className="w-full px-3 py-2 rounded-lg vox-input text-sm"
            >
              <option value="npm">npm</option>
              <option value="pypi">PyPI (Python)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#A1A1AA] mb-1">Package Name</label>
            <input
              required
              value={packageName}
              onChange={(e) => setPackageName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg vox-input font-mono text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={!agentId}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold vox-btn-primary disabled:opacity-50"
          >
            <Search className="w-4 h-4" /> Scan Package
          </button>
        </form>

        <div className="flex flex-wrap gap-2 text-xs">
          {[
            { name: 'express', eco: 'npm' as const },
            { name: 'expres', eco: 'npm' as const },
            { name: 'crossenv', eco: 'npm' as const },
            { name: 'unknown-internal-pkg', eco: 'npm' as const },
          ].map((p) => (
            <button
              key={p.name}
              onClick={() => {
                setPackageName(p.name);
                setEcosystem(p.eco);
              }}
              className="px-2.5 py-1 rounded bg-[#181818] border border-[#303030] font-mono text-[#A1A1AA] hover:text-white hover:border-[#F4433B]/60 transition"
            >
              {p.eco}:{p.name}
            </button>
          ))}
        </div>

        <div className="vox-card rounded-xl p-5 overflow-x-auto">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <PackageCheck className="w-4 h-4 text-[#F4433B]" /> Package Security Scans
          </h3>
          {scans.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#71717A]">No package scans recorded yet.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="text-[#A1A1AA] border-b border-[#303030]">
                <tr>
                  <th className="py-2 pr-4">Package</th>
                  <th className="py-2 pr-4">Ecosystem</th>
                  <th className="py-2 pr-4">Classification</th>
                  <th className="py-2 pr-4">Score</th>
                  <th className="py-2 pr-4">Signals</th>
                  <th className="py-2 pr-4">Decision</th>
                  <th className="py-2">Scanned</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#303030]/60">
                {scans.map((s) => (
                  <tr key={s._id} className="hover:bg-[#181818]">
                    <td className="py-2.5 pr-4 font-mono text-white">{s.packageName}</td>
                    <td className="py-2.5 pr-4 uppercase text-[#F4433B] font-semibold">{s.ecosystem}</td>
                    <td className="py-2.5 pr-4">
                      <PackageClassBadge classification={s.classification} />
                    </td>
                    <td className="py-2.5 pr-4 text-white">{s.riskScore}/100</td>
                    <td className="py-2.5 pr-4 text-[#A1A1AA] max-w-xs truncate">
                      {s.signals.join('; ') || 'Verified baseline'}
                    </td>
                    <td className="py-2.5 pr-4"><DecisionBadge decision={s.decision} /></td>
                    <td className="py-2.5 text-[#71717A]">{new Date(s.scannedAt).toLocaleTimeString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
