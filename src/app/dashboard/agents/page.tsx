'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bot, Copy, Key, Plus, Power, Trash2 } from 'lucide-react';
import { AgentLogo } from '@/components/AgentIntegrationLogos';
import { DashboardShell } from '@/components/DashboardShell';
import { DecisionBadge, RiskBadge } from '@/components/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { useDemoIntegrations } from '@/context/DemoIntegrationContext';
import { apiFetch, isBackendConfigured } from '@/lib/api';

interface AgentItem {
  _id: string;
  name: string;
  agentType: string;
  connectedProject: string;
  status: 'active' | 'inactive' | 'suspended';
  connectionStatus: 'online' | 'offline';
  lastActiveAt?: string;
  actionCount: number;
  blockedCount: number;
  riskLevel: string;
  apiKeyPrefix: string;
}

export default function AgentsPage() {
  const { isDemoSession } = useAuth();
  const { antigravity, demoActivities } = useDemoIntegrations();
  const [agents, setAgents] = useState<AgentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [agentType, setAgentType] = useState<'antigravity' | 'cursor' | 'claude_code' | 'codex' | 'custom'>('antigravity');
  const [connectedProject, setConnectedProject] = useState('');
  const [createdKey, setCreatedKey] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    if (isDemoSession || !isBackendConfigured()) {
      setAgents([]);
      setError('');
      setLoading(false);
      return;
    }
    try {
      const res = await apiFetch<{ agents: AgentItem[] }>('/agents');
      setAgents(res.agents);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load agents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await apiFetch<{ agent: AgentItem; apiKey: string }>('/agents', {
        method: 'POST',
        body: JSON.stringify({ name, agentType, connectedProject }),
      });
      setCreatedKey(res.apiKey);
      setName('');
      setConnectedProject('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (agent: AgentItem) => {
    const next = agent.status === 'active' ? 'inactive' : 'active';
    await apiFetch(`/agents/${agent._id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: next }),
    });
    await load();
  };

  const removeAgent = async (id: string) => {
    await apiFetch(`/agents/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">AI Agent Monitoring</h1>
          <p className="text-xs text-[#A1A1AA] mt-0.5">
            Register coding agent adapters (Antigravity Hook, Claude Code, Cursor, Codex, CLI) and manage API credentials
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-[#F4433B]/15 border border-[#F4433B]/45 text-xs text-[#F4433B]">
            {error}
          </div>
        )}

        {createdKey && (
          <div className="vox-card rounded-xl p-4 border-[#F4433B]/50">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-white text-sm font-semibold">
                <Key className="w-4 h-4 text-[#F4433B]" />
                Agent API Key Generated (Shown Once)
              </div>
              <button
                onClick={() => navigator.clipboard.writeText(createdKey)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#F4433B]/15 text-[#F4433B] border border-[#F4433B]/40 text-xs hover:bg-[#F4433B]/25"
              >
                <Copy className="w-3.5 h-3.5" /> Copy Key
              </button>
            </div>
            <code className="block mt-2 p-2.5 rounded bg-[#101010] border border-[#303030] text-xs text-white break-all">
              {createdKey}
            </code>
            <p className="mt-2 text-[11px] text-[#A1A1AA]">
              Use with VoxaSec CLI: <code>VOXASEC_AGENT_KEY={createdKey} bun agent-cli/src/index.ts exec -- npm test</code>
            </p>
          </div>
        )}

        {/* Connected Demo Integration Section */}
        {antigravity.status === 'connected' && (
          <div className="vox-card rounded-xl p-5 border-[#F4433B]/45 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <AgentLogo id="google-antigravity" size={36} />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">Google Antigravity</span>
                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#F4433B]/15 text-[#F4433B] border border-[#F4433B]/40">
                      Demo Data
                    </span>
                  </div>
                  <div className="text-xs text-[#A1A1AA]">
                    Workspace: <code className="text-white">{antigravity.workspace}</code> • Device:{' '}
                    {antigravity.deviceName} • Agent ID: {antigravity.agentId}
                  </div>
                </div>
              </div>
              <Link
                href="/dashboard/integrations/google-antigravity"
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#181818] text-white border border-[#303030] hover:border-[#F4433B]/55"
              >
                Manage Integration
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-[#A1A1AA] border-b border-[#303030]">
                  <tr>
                    <th className="py-2 pr-4">Sample Activity (Demo)</th>
                    <th className="py-2 pr-4">Category</th>
                    <th className="py-2 pr-4">Risk</th>
                    <th className="py-2">Decision</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#303030]/60">
                  {demoActivities.slice(0, 4).map((act) => (
                    <tr key={act.id}>
                      <td className="py-2 pr-4 font-mono text-white">{act.target}</td>
                      <td className="py-2 pr-4 uppercase text-[#A1A1AA]">{act.category}</td>
                      <td className="py-2 pr-4"><RiskBadge level={act.riskLevel} /></td>
                      <td className="py-2"><DecisionBadge decision={act.decision} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Register Form */}
        <form onSubmit={handleRegister} className="vox-card rounded-xl p-5 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs text-[#A1A1AA] mb-1">Agent Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="antigravity-ide-agent"
              className="w-full px-3 py-2 rounded-lg vox-input text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A1A1AA] mb-1">Adapter Type</label>
            <select
              value={agentType}
              onChange={(e) => setAgentType(e.target.value as 'antigravity' | 'cursor' | 'claude_code' | 'codex' | 'custom')}
              className="w-full px-3 py-2 rounded-lg vox-input text-sm"
            >
              <option value="antigravity">Antigravity Hook</option>
              <option value="claude_code">Claude Code Hook</option>
              <option value="cursor">Cursor AI Hook</option>
              <option value="codex">OpenAI Codex CLI</option>
              <option value="custom">Custom CLI Adapter</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#A1A1AA] mb-1">Connected Project</label>
            <input
              required
              value={connectedProject}
              onChange={(e) => setConnectedProject(e.target.value)}
              placeholder="/workspace/payments-api"
              className="w-full px-3 py-2 rounded-lg vox-input text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold vox-btn-primary disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            {submitting ? 'Registering...' : 'Register Agent'}
          </button>
        </form>

        {/* Agents Table */}
        <div className="vox-card rounded-xl p-5 overflow-x-auto">
          {loading ? (
            <div className="py-10 text-center text-xs text-[#A1A1AA]">Loading agents...</div>
          ) : agents.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#71717A]">
              No agents registered yet. Use the form above to register your first AI coding agent.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="text-[#A1A1AA] border-b border-[#303030]">
                <tr>
                  <th className="py-2.5 pr-4">Agent</th>
                  <th className="py-2.5 pr-4">Type</th>
                  <th className="py-2.5 pr-4">Project</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 pr-4">Actions / Blocked</th>
                  <th className="py-2.5 pr-4">Risk</th>
                  <th className="py-2.5 pr-4">Last Active</th>
                  <th className="py-2.5 text-right">Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#303030]/60">
                {agents.map((a) => (
                  <tr key={a._id} className="hover:bg-[#181818]">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2 font-medium text-white">
                        <Bot className="w-4 h-4 text-[#F4433B]" />
                        {a.name}
                      </div>
                      <div className="text-[11px] text-[#71717A]">{a.apiKeyPrefix}...</div>
                    </td>
                    <td className="py-3 pr-4 uppercase text-[#A1A1AA]">{a.agentType}</td>
                    <td className="py-3 pr-4 font-mono text-white">{a.connectedProject}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] border ${
                          a.status === 'active'
                            ? 'bg-[#181818] text-white border-[#F4433B]/45'
                            : 'bg-[#181818] text-[#71717A] border-[#303030]'
                        }`}
                      >
                        {a.status} ({a.connectionStatus})
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-white">
                      {a.actionCount} / <span className="text-[#F4433B] font-semibold">{a.blockedCount}</span>
                    </td>
                    <td className="py-3 pr-4">
                      <RiskBadge level={a.riskLevel} />
                    </td>
                    <td className="py-3 pr-4 text-[#71717A]">
                      {a.lastActiveAt ? new Date(a.lastActiveAt).toLocaleString() : 'Never'}
                    </td>
                    <td className="py-3 text-right space-x-2">
                      <button
                        onClick={() => toggleStatus(a)}
                        title={a.status === 'active' ? 'Deactivate' : 'Activate'}
                        className="p-1.5 rounded bg-[#181818] border border-[#303030] hover:border-[#F4433B]/50 text-white"
                      >
                        <Power className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => removeAgent(a._id)}
                        title="Remove Agent"
                        className="p-1.5 rounded bg-[#F4433B]/15 hover:bg-[#F4433B]/30 text-[#F4433B] border border-[#F4433B]/35"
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
      </div>
    </DashboardShell>
  );
}
