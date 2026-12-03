'use client';

import React, { useEffect, useState } from 'react';
import { Check, CheckSquare, X } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { RiskBadge } from '@/components/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

interface ApprovalItem {
  _id: string;
  agentName: string;
  category: string;
  summary: string;
  riskLevel: string;
  riskReason: string;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  requestedAt: string;
  expiresAt: string;
  decidedByEmail?: string;
  decisionNote?: string;
}

export default function ApprovalsPage() {
  const { socket } = useAuth();
  const [tab, setTab] = useState<'pending' | 'approved' | 'rejected' | 'expired' | 'all'>('pending');
  const [approvals, setApprovals] = useState<ApprovalItem[]>([]);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const res = await apiFetch<{ approvals: ApprovalItem[] }>(`/approvals?status=${tab}`);
      setApprovals(res.approvals);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load approvals');
    }
  };

  useEffect(() => {
    load();
  }, [tab]);

  useEffect(() => {
    if (!socket) return;
    const refresh = () => load();
    socket.on('approval:requested', refresh);
    socket.on('approval:decided', refresh);
    return () => {
      socket.off('approval:requested', refresh);
      socket.off('approval:decided', refresh);
    };
  }, [socket, tab]);

  const decide = async (id: string, decision: 'approved' | 'rejected') => {
    setError('');
    try {
      await apiFetch(`/approvals/${id}/decide`, {
        method: 'POST',
        body: JSON.stringify({ decision, note: note || undefined, executeOnApprove: true }),
      });
      setNote('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Decision failed');
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Approval Management</h1>
          <p className="text-xs text-[#A1A1AA] mt-0.5">
            Human-in-the-loop authorization for paused agent actions with cryptographic payload verification
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-[#F4433B]/15 border border-[#F4433B]/45 text-xs text-[#F4433B]">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-2">
            {(['pending', 'approved', 'rejected', 'expired', 'all'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize border transition ${
                  tab === t
                    ? 'bg-[#F4433B]/15 text-white border-[#F4433B]/60'
                    : 'bg-[#181818] text-[#A1A1AA] border-[#303030] hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional decision note..."
            className="px-3 py-1.5 rounded-lg vox-input text-xs w-64"
          />
        </div>

        <div className="space-y-3">
          {approvals.length === 0 ? (
            <div className="vox-card rounded-xl p-10 text-center text-xs text-[#71717A]">
              <CheckSquare className="w-8 h-8 text-[#71717A] mx-auto mb-2" />
              No {tab === 'all' ? '' : tab} approval requests found.
            </div>
          ) : (
            approvals.map((a) => (
              <div
                key={a._id}
                className="vox-card rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-semibold text-white">{a.agentName}</span>
                    <span className="text-[11px] uppercase px-2 py-0.5 rounded bg-[#181818] border border-[#303030] text-[#F4433B]">
                      {a.category}
                    </span>
                    <RiskBadge level={a.riskLevel} />
                    <span className="text-[11px] uppercase text-[#71717A]">[{a.status}]</span>
                  </div>
                  <code className="block text-xs text-white">{a.summary}</code>
                  <p className="text-xs text-[#A1A1AA]">{a.riskReason}</p>
                  <div className="text-[11px] text-[#71717A]">
                    Requested: {new Date(a.requestedAt).toLocaleString()} • Expires:{' '}
                    {new Date(a.expiresAt).toLocaleString()}
                    {a.decidedByEmail ? ` • Decided by: ${a.decidedByEmail}` : ''}
                  </div>
                </div>

                {a.status === 'pending' && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => decide(a._id, 'approved')}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#181818] text-white border border-[#303030] hover:border-white/50"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      onClick={() => decide(a._id, 'rejected')}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#F4433B]/15 text-[#F4433B] border border-[#F4433B]/45 hover:bg-[#F4433B]/25"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
