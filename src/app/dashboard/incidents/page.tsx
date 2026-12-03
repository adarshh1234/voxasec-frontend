'use client';

import React, { useEffect, useState } from 'react';
import { AlertTriangle, MessageSquarePlus } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { RiskBadge } from '@/components/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { useDemoIntegrations } from '@/context/DemoIntegrationContext';
import { apiFetch, isBackendConfigured } from '@/lib/api';

interface IncidentItem {
  _id: string;
  incidentCode: string;
  agentName: string;
  category: string;
  severity: string;
  title: string;
  description: string;
  status: 'open' | 'investigating' | 'resolved' | 'false_positive';
  detectedAt: string;
  notes: Array<{ author: string; note: string; createdAt: string }>;
}

export default function IncidentsPage() {
  const { isDemoSession } = useAuth();
  const { antigravity, demoIncidents } = useDemoIntegrations();
  const [incidents, setIncidents] = useState<IncidentItem[]>([]);
  const [selected, setSelected] = useState<IncidentItem | null>(null);
  const [noteText, setNoteText] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    if (isDemoSession || !isBackendConfigured()) {
      setIncidents([]);
      setError('');
      return;
    }
    try {
      const res = await apiFetch<{ incidents: IncidentItem[] }>('/incidents');
      setIncidents(res.incidents);
      if (selected) {
        const updated = res.incidents.find((i) => i._id === selected._id) || null;
        setSelected(updated);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load incidents');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: IncidentItem['status']) => {
    await apiFetch(`/incidents/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await load();
  };

  const addNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !noteText.trim()) return;
    await apiFetch(`/incidents/${selected._id}/notes`, {
      method: 'POST',
      body: JSON.stringify({ note: noteText }),
    });
    setNoteText('');
    await load();
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Security Incidents</h1>
          <p className="text-xs text-[#A1A1AA] mt-0.5">
            Investigate blocked high-severity agent behaviours, attach analyst notes, and resolve incidents
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-[#F4433B]/15 border border-[#F4433B]/45 text-xs text-[#F4433B]">
            {error}
          </div>
        )}

        {antigravity.status === 'connected' && (
          <div className="vox-card rounded-xl p-5 border-[#F4433B]/45 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">
                Google Antigravity Security Incidents
              </h3>
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#F4433B]/15 text-[#F4433B] border border-[#F4433B]/40">
                Demo Data
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {demoIncidents.map((inc) => (
                <div key={inc.id} className="p-4 rounded-xl bg-[#101010] border border-[#303030] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#F4433B] font-semibold">
                      {inc.incidentCode}
                    </span>
                    <RiskBadge level={inc.severity} />
                  </div>
                  <div className="text-xs font-semibold text-white">{inc.title}</div>
                  <div className="text-xs text-[#A1A1AA]">{inc.description}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 vox-card rounded-xl p-5 space-y-3">
            {incidents.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#71717A]">
                <AlertTriangle className="w-8 h-8 text-[#71717A] mx-auto mb-2" />
                No security incidents detected.
              </div>
            ) : (
              incidents.map((inc) => (
                <div
                  key={inc._id}
                  onClick={() => setSelected(inc)}
                  className={`p-4 rounded-xl border cursor-pointer transition ${
                    selected?._id === inc._id
                      ? 'bg-[#F4433B]/10 border-[#F4433B]/55'
                      : 'bg-[#101010] border-[#303030] hover:border-[#F4433B]/35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[#F4433B] font-semibold">{inc.incidentCode}</span>
                      <RiskBadge level={inc.severity} />
                    </div>
                    <span className="text-[11px] uppercase px-2 py-0.5 rounded bg-[#181818] border border-[#303030] text-[#A1A1AA]">
                      {inc.status}
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-semibold text-white">{inc.title}</div>
                  <div className="mt-1 text-xs text-[#A1A1AA] line-clamp-2">{inc.description}</div>
                  <div className="mt-2 text-[11px] text-[#71717A]">
                    Agent: {inc.agentName} • Detected: {new Date(inc.detectedAt).toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="vox-card rounded-xl p-5">
            {!selected ? (
              <div className="py-12 text-center text-xs text-[#71717A]">
                Select an incident to investigate and add notes.
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <div className="font-mono text-xs text-[#F4433B] font-semibold">{selected.incidentCode}</div>
                  <h3 className="text-base font-bold text-white mt-1">{selected.title}</h3>
                  <p className="text-xs text-[#A1A1AA] mt-1.5">{selected.description}</p>
                </div>

                <div>
                  <label className="block text-xs text-[#A1A1AA] mb-1.5">Incident Status</label>
                  <select
                    value={selected.status}
                    onChange={(e) =>
                      updateStatus(selected._id, e.target.value as IncidentItem['status'])
                    }
                    className="w-full px-3 py-2 rounded-lg vox-input text-xs"
                  >
                    <option value="open">Open</option>
                    <option value="investigating">Investigating</option>
                    <option value="resolved">Resolved</option>
                    <option value="false_positive">False Positive</option>
                  </select>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-white mb-2">Investigation Notes</h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {selected.notes.length === 0 ? (
                      <div className="text-xs text-[#71717A]">No notes yet.</div>
                    ) : (
                      selected.notes.map((n, idx) => (
                        <div key={idx} className="p-2.5 rounded bg-[#101010] border border-[#303030] text-xs">
                          <div className="text-[11px] text-[#F4433B]">{n.author}</div>
                          <div className="text-white mt-0.5">{n.note}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <form onSubmit={addNote} className="space-y-2">
                  <textarea
                    rows={2}
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Add investigation finding..."
                    className="w-full px-3 py-2 rounded-lg vox-input text-xs"
                  />
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold vox-btn-primary"
                  >
                    <MessageSquarePlus className="w-3.5 h-3.5" /> Add Note
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
