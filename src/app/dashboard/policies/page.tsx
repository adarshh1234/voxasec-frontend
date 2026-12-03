'use client';

import React, { useEffect, useState } from 'react';
import { Plus, ShieldAlert, Trash2 } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { DecisionBadge, RiskBadge } from '@/components/StatusBadge';
import { apiFetch } from '@/lib/api';

interface PolicyItem {
  _id: string;
  name: string;
  description: string;
  category: string;
  action: 'ALLOW' | 'BLOCK' | 'REQUIRE_APPROVAL';
  severity: 'low' | 'medium' | 'high' | 'critical';
  enabled: boolean;
  priority: number;
  createdBy: string;
  conditions: { pattern?: string; matchType?: string };
}

export default function PoliciesPage() {
  const [policies, setPolicies] = useState<PolicyItem[]>([]);
  const [baseRego, setBaseRego] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<'command' | 'file' | 'package' | 'network' | 'tool_call'>('command');
  const [pattern, setPattern] = useState('');
  const [action, setAction] = useState<'ALLOW' | 'BLOCK' | 'REQUIRE_APPROVAL'>('BLOCK');
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('high');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const res = await apiFetch<{ policies: PolicyItem[]; baseRego: string }>('/policies');
      setPolicies(res.policies);
      setBaseRego(res.baseRego);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load policies');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/policies', {
        method: 'POST',
        body: JSON.stringify({
          name,
          description,
          category,
          conditions: { pattern, matchType: 'contains' },
          action,
          severity,
          enabled: true,
          priority: 50,
        }),
      });
      setName('');
      setDescription('');
      setPattern('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create policy');
    }
  };

  const togglePolicy = async (p: PolicyItem) => {
    await apiFetch(`/policies/${p._id}`, {
      method: 'PATCH',
      body: JSON.stringify({ enabled: !p.enabled }),
    });
    await load();
  };

  const deletePolicy = async (id: string) => {
    await apiFetch(`/policies/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">OPA Security Policies</h1>
          <p className="text-xs text-[#A1A1AA] mt-0.5">
            Configure organization-level rules evaluated alongside Open Policy Agent (Rego)
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-[#F4433B]/15 border border-[#F4433B]/45 text-xs text-[#F4433B]">
            {error}
          </div>
        )}

        <form onSubmit={handleCreate} className="vox-card rounded-xl p-5 grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
          <div className="md:col-span-1">
            <label className="block text-xs text-[#A1A1AA] mb-1">Policy Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Block Docker Socket"
              className="w-full px-3 py-2 rounded-lg vox-input text-xs"
            />
          </div>
          <div className="md:col-span-1">
            <label className="block text-xs text-[#A1A1AA] mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as typeof category)}
              className="w-full px-3 py-2 rounded-lg vox-input text-xs"
            >
              <option value="command">Command</option>
              <option value="file">File</option>
              <option value="package">Package</option>
              <option value="network">Network</option>
              <option value="tool_call">Tool Call</option>
            </select>
          </div>
          <div className="md:col-span-1">
            <label className="block text-xs text-[#A1A1AA] mb-1">Match Pattern</label>
            <input
              required
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="docker.sock"
              className="w-full px-3 py-2 rounded-lg vox-input font-mono text-xs"
            />
          </div>
          <div className="md:col-span-1">
            <label className="block text-xs text-[#A1A1AA] mb-1">Action</label>
            <select
              value={action}
              onChange={(e) => setAction(e.target.value as typeof action)}
              className="w-full px-3 py-2 rounded-lg vox-input text-xs"
            >
              <option value="BLOCK">BLOCK</option>
              <option value="REQUIRE_APPROVAL">REQUIRE APPROVAL</option>
              <option value="ALLOW">ALLOW</option>
            </select>
          </div>
          <div className="md:col-span-1">
            <label className="block text-xs text-[#A1A1AA] mb-1">Severity</label>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value as typeof severity)}
              className="w-full px-3 py-2 rounded-lg vox-input text-xs"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
          <button
            type="submit"
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold vox-btn-primary"
          >
            <Plus className="w-3.5 h-3.5" /> Add Policy
          </button>
          <div className="md:col-span-6">
            <input
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Policy description & security rationale..."
              className="w-full px-3 py-2 rounded-lg vox-input text-xs"
            />
          </div>
        </form>

        <div className="vox-card rounded-xl p-5 overflow-x-auto">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#F4433B]" /> Active Organization Policies
          </h3>
          {policies.length === 0 ? (
            <div className="py-6 text-center text-xs text-[#71717A]">
              No custom organization policies yet. Baseline OPA Rego policies are active below.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="text-[#A1A1AA] border-b border-[#303030]">
                <tr>
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Category</th>
                  <th className="py-2 pr-4">Pattern</th>
                  <th className="py-2 pr-4">Action</th>
                  <th className="py-2 pr-4">Severity</th>
                  <th className="py-2 pr-4">Enabled</th>
                  <th className="py-2 text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#303030]/60">
                {policies.map((p) => (
                  <tr key={p._id} className="hover:bg-[#181818]">
                    <td className="py-2.5 pr-4 font-medium text-white">{p.name}</td>
                    <td className="py-2.5 pr-4 uppercase text-[#A1A1AA]">{p.category}</td>
                    <td className="py-2.5 pr-4 font-mono text-white">{p.conditions?.pattern || '-'}</td>
                    <td className="py-2.5 pr-4"><DecisionBadge decision={p.action} /></td>
                    <td className="py-2.5 pr-4"><RiskBadge level={p.severity} /></td>
                    <td className="py-2.5 pr-4">
                      <button
                        onClick={() => togglePolicy(p)}
                        className={`px-2 py-0.5 rounded text-[11px] border ${
                          p.enabled
                            ? 'bg-[#181818] text-white border-[#F4433B]/45'
                            : 'bg-[#181818] text-[#71717A] border-[#303030]'
                        }`}
                      >
                        {p.enabled ? 'Enabled' : 'Disabled'}
                      </button>
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        onClick={() => deletePolicy(p._id)}
                        className="p-1.5 rounded bg-[#F4433B]/15 text-[#F4433B] border border-[#F4433B]/35 hover:bg-[#F4433B]/30"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {baseRego && (
          <div className="vox-card rounded-xl p-5">
            <h3 className="text-sm font-semibold text-white mb-3">
              Baseline OPA Rego Policy (`sandbox/policies/voxasec.rego`)
            </h3>
            <pre className="p-4 rounded-lg bg-[#101010] border border-[#303030] text-[11px] text-[#A1A1AA] overflow-x-auto max-h-80">
              {baseRego}
            </pre>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
