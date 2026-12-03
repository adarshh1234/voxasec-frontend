'use client';

import React, { useEffect, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { DecisionBadge, RiskBadge } from '@/components/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { useDemoIntegrations } from '@/context/DemoIntegrationContext';
import { apiFetch, isBackendConfigured } from '@/lib/api';

interface AuditItem {
  _id: string;
  actorName: string;
  category: string;
  actionType: string;
  resourceAccessed: string;
  policyEvaluated: string;
  decision: string;
  severity: string;
  reason: string;
  integrityHash: string;
  timestamp: string;
}

export default function AuditLogsPage() {
  const { isDemoSession } = useAuth();
  const { antigravity, demoAuditLogs } = useDemoIntegrations();
  const [logs, setLogs] = useState<AuditItem[]>([]);
  const [search, setSearch] = useState('');
  const [decision, setDecision] = useState('all');
  const [severity, setSeverity] = useState('all');

  const load = async () => {
    if (isDemoSession || !isBackendConfigured()) {
      setLogs([]);
      return;
    }
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (decision !== 'all') params.set('decision', decision);
    if (severity !== 'all') params.set('severity', severity);
    try {
      const res = await apiFetch<{ logs: AuditItem[] }>(`/audit?${params.toString()}`);
      setLogs(res.logs);
    } catch {
      setLogs([]);
    }
  };

  useEffect(() => {
    load();
  }, [decision, severity]);

  const handleExportCsv = async () => {
    const csv = await apiFetch<string>('/audit?format=csv');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'voxasec-audit-logs.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Immutable Audit Logs</h1>
            <p className="text-xs text-[#A1A1AA] mt-0.5">
              Tamper-evident record of every agent action, policy evaluation, and human approval
            </p>
          </div>
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold vox-btn-primary"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>

        <div className="vox-card rounded-xl p-4 flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#71717A] absolute left-3 top-2.5" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && load()}
              placeholder="Search actor, resource, policy, or reason (press Enter)..."
              className="w-full pl-9 pr-3 py-2 rounded-lg vox-input text-xs"
            />
          </div>
          <select
            value={decision}
            onChange={(e) => setDecision(e.target.value)}
            className="px-3 py-2 rounded-lg vox-input text-xs"
          >
            <option value="all">All Decisions</option>
            <option value="ALLOW">ALLOW</option>
            <option value="BLOCK">BLOCK</option>
            <option value="REQUIRE_APPROVAL">REQUIRE APPROVAL</option>
          </select>
          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            className="px-3 py-2 rounded-lg vox-input text-xs"
          >
            <option value="all">All Severities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
          <button
            onClick={load}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#181818] border border-[#303030] text-white hover:border-[#F4433B]/60"
          >
            Apply
          </button>
        </div>

        {antigravity.status === 'connected' && (
          <div className="vox-card rounded-xl p-5 border-[#F4433B]/45 overflow-x-auto">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white">
                Google Antigravity Audit Trail
              </h3>
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#F4433B]/15 text-[#F4433B] border border-[#F4433B]/40">
                Demo Data
              </span>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="text-[#A1A1AA] border-b border-[#303030]">
                <tr>
                  <th className="py-2 pr-4">Actor</th>
                  <th className="py-2 pr-4">Action</th>
                  <th className="py-2 pr-4">Resource</th>
                  <th className="py-2 pr-4">Decision</th>
                  <th className="py-2">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#303030]/60">
                {demoAuditLogs.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2 pr-4 text-white">{l.actorName}</td>
                    <td className="py-2 pr-4 font-mono text-[#A1A1AA]">{l.actionType}</td>
                    <td className="py-2 pr-4 font-mono text-white">{l.resourceAccessed}</td>
                    <td className="py-2 pr-4"><DecisionBadge decision={l.decision} /></td>
                    <td className="py-2 text-[#A1A1AA]">{l.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="vox-card rounded-xl p-5 overflow-x-auto">
          {logs.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#71717A]">No audit records match your filters.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="text-[#A1A1AA] border-b border-[#303030]">
                <tr>
                  <th className="py-2 pr-4">Timestamp</th>
                  <th className="py-2 pr-4">Actor</th>
                  <th className="py-2 pr-4">Category</th>
                  <th className="py-2 pr-4">Resource</th>
                  <th className="py-2 pr-4">Policy</th>
                  <th className="py-2 pr-4">Decision</th>
                  <th className="py-2 pr-4">Severity</th>
                  <th className="py-2">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#303030]/60">
                {logs.map((l) => (
                  <tr key={l._id} className="hover:bg-[#181818]">
                    <td className="py-2.5 pr-4 text-[#71717A] whitespace-nowrap">
                      {new Date(l.timestamp).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-4 text-white">{l.actorName}</td>
                    <td className="py-2.5 pr-4 uppercase text-[#A1A1AA]">{l.category}</td>
                    <td className="py-2.5 pr-4 font-mono text-white max-w-[180px] truncate">
                      {l.resourceAccessed}
                    </td>
                    <td className="py-2.5 pr-4 text-[#A1A1AA]">{l.policyEvaluated}</td>
                    <td className="py-2.5 pr-4"><DecisionBadge decision={l.decision} /></td>
                    <td className="py-2.5 pr-4"><RiskBadge level={l.severity} /></td>
                    <td className="py-2.5 text-[#A1A1AA] max-w-xs truncate">{l.reason}</td>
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
