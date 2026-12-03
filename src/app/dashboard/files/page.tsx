'use client';

import React, { useEffect, useState } from 'react';
import { FileLock2, Shield } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { DecisionBadge, RiskBadge } from '@/components/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { useDemoIntegrations } from '@/context/DemoIntegrationContext';
import { apiFetch, isBackendConfigured } from '@/lib/api';

interface AgentOption {
  _id: string;
  name: string;
}

interface FileAction {
  _id: string;
  agentName: string;
  filePath: string;
  fileOperation: string;
  riskLevel: string;
  decision: string;
  reason: string;
  timestamp: string;
}

export default function FilesPage() {
  const { isDemoSession } = useAuth();
  const { antigravity, demoActivities } = useDemoIntegrations();
  const [agents, setAgents] = useState<AgentOption[]>([]);
  const [actions, setActions] = useState<FileAction[]>([]);
  const [agentId, setAgentId] = useState('');
  const [filePath, setFilePath] = useState('/workspace/src/index.ts');
  const [fileOperation, setFileOperation] = useState<'read' | 'write' | 'modify' | 'delete'>('read');
  const [error, setError] = useState('');

  const load = async () => {
    if (isDemoSession || !isBackendConfigured()) {
      setAgents([]);
      setActions([]);
      setError('');
      return;
    }
    try {
      const [agRes, actRes] = await Promise.all([
        apiFetch<{ agents: AgentOption[] }>('/agents'),
        apiFetch<{ actions: FileAction[] }>('/actions?category=file'),
      ]);
      setAgents(agRes.agents);
      if (!agentId && agRes.agents.length > 0) setAgentId(agRes.agents[0]._id);
      setActions(actRes.actions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load file access events');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agentId) return;
    setError('');
    try {
      await apiFetch('/actions/simulate', {
        method: 'POST',
        body: JSON.stringify({
          agentId,
          category: 'file',
          actionType: `FILE_${fileOperation.toUpperCase()}`,
          filePath,
          fileOperation,
        }),
      });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Evaluation failed');
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">File Access Security</h1>
          <p className="text-xs text-[#A1A1AA] mt-0.5">
            Protects .env, SSH keys, private keys, and workspace boundaries across supported agent integrations
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-[#F4433B]/15 border border-[#F4433B]/45 text-xs text-[#F4433B]">
            {error}
          </div>
        )}

        <form onSubmit={handleTest} className="vox-card rounded-xl p-5 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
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
            <label className="block text-xs text-[#A1A1AA] mb-1">Operation</label>
            <select
              value={fileOperation}
              onChange={(e) => setFileOperation(e.target.value as 'read' | 'write' | 'modify' | 'delete')}
              className="w-full px-3 py-2 rounded-lg vox-input text-sm"
            >
              <option value="read">read</option>
              <option value="write">write</option>
              <option value="modify">modify</option>
              <option value="delete">delete</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#A1A1AA] mb-1">Target Path</label>
            <input
              required
              value={filePath}
              onChange={(e) => setFilePath(e.target.value)}
              className="w-full px-3 py-2 rounded-lg vox-input font-mono text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={!agentId}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold vox-btn-primary disabled:opacity-50"
          >
            <Shield className="w-4 h-4" /> Evaluate Access
          </button>
        </form>

        <div className="flex flex-wrap gap-2 text-xs">
          {['/workspace/src/app.ts', '/workspace/.env', '/home/user/.ssh/id_rsa', '/etc/shadow'].map((p) => (
            <button
              key={p}
              onClick={() => setFilePath(p)}
              className="px-2.5 py-1 rounded bg-[#181818] border border-[#303030] font-mono text-[#A1A1AA] hover:text-white hover:border-[#F4433B]/60 transition"
            >
              {p}
            </button>
          ))}
        </div>

        {antigravity.status === 'connected' && (
          <div className="vox-card rounded-xl p-5 border-[#F4433B]/45">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white">
                Google Antigravity File Access Activity
              </h3>
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#F4433B]/15 text-[#F4433B] border border-[#F4433B]/40">
                Demo Data
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-[#A1A1AA] border-b border-[#303030]">
                  <tr>
                    <th className="py-2 pr-4">Path</th>
                    <th className="py-2 pr-4">Op</th>
                    <th className="py-2 pr-4">Risk</th>
                    <th className="py-2 pr-4">Decision</th>
                    <th className="py-2">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#303030]/60">
                  {demoActivities
                    .filter((a) => a.category === 'file')
                    .map((a) => (
                      <tr key={a.id}>
                        <td className="py-2 pr-4 font-mono text-white">{a.filePath}</td>
                        <td className="py-2 pr-4 uppercase text-[#F4433B] font-semibold">{a.fileOperation}</td>
                        <td className="py-2 pr-4"><RiskBadge level={a.riskLevel} /></td>
                        <td className="py-2 pr-4"><DecisionBadge decision={a.decision} /></td>
                        <td className="py-2 text-[#A1A1AA]">{a.reason}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="vox-card rounded-xl p-5 overflow-x-auto">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <FileLock2 className="w-4 h-4 text-[#F4433B]" /> File Access Telemetry
          </h3>
          {actions.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#71717A]">No file access events recorded yet.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="text-[#A1A1AA] border-b border-[#303030]">
                <tr>
                  <th className="py-2 pr-4">Agent</th>
                  <th className="py-2 pr-4">Op</th>
                  <th className="py-2 pr-4">Path</th>
                  <th className="py-2 pr-4">Risk</th>
                  <th className="py-2 pr-4">Decision</th>
                  <th className="py-2 pr-4">Reason</th>
                  <th className="py-2">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#303030]/60">
                {actions.map((a) => (
                  <tr key={a._id} className="hover:bg-[#181818]">
                    <td className="py-2.5 pr-4 text-white">{a.agentName}</td>
                    <td className="py-2.5 pr-4 uppercase text-[#F4433B] font-semibold">{a.fileOperation}</td>
                    <td className="py-2.5 pr-4 font-mono text-white">{a.filePath}</td>
                    <td className="py-2.5 pr-4"><RiskBadge level={a.riskLevel} /></td>
                    <td className="py-2.5 pr-4"><DecisionBadge decision={a.decision} /></td>
                    <td className="py-2.5 pr-4 text-[#A1A1AA] max-w-xs truncate">{a.reason}</td>
                    <td className="py-2.5 text-[#71717A]">{new Date(a.timestamp).toLocaleTimeString()}</td>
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
