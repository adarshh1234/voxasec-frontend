'use client';

import React, { useEffect, useState } from 'react';
import { Box, Play, Square } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { useAuth } from '@/context/AuthContext';
import { apiFetch, isBackendConfigured } from '@/lib/api';

interface SandboxSessionItem {
  _id: string;
  containerName: string;
  containerId?: string;
  image: string;
  status: string;
  mode: string;
  cpuLimit: number;
  memoryLimitMb: number;
  networkMode: string;
  readOnlyRootfs: boolean;
  seccompProfile: string;
  droppedCapabilities: string[];
  lastError?: string;
  startedAt?: string;
}

export default function SandboxPage() {
  const { isDemoSession } = useAuth();
  const [sessions, setSessions] = useState<SandboxSessionItem[]>([]);
  const [docker, setDocker] = useState<{ available: boolean; version?: string; error?: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    if (isDemoSession || !isBackendConfigured()) {
      setSessions([]);
      setDocker({ available: false, error: 'Frontend Demo Mode (backend not connected)' });
      return;
    }
    try {
      const res = await apiFetch<{
        sessions: SandboxSessionItem[];
        docker: { available: boolean; version?: string; error?: string };
      }>('/sandbox');
      setSessions(res.sessions);
      setDocker(res.docker);
    } catch {
      setSessions([]);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const startSession = async () => {
    setBusy(true);
    try {
      await apiFetch('/sandbox/start', { method: 'POST', body: JSON.stringify({}) });
      await load();
    } finally {
      setBusy(false);
    }
  };

  const stopSession = async (id: string) => {
    await apiFetch(`/sandbox/${id}/stop`, { method: 'POST' });
    await load();
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Docker &amp; OS Sandbox</h1>
            <p className="text-xs text-[#A1A1AA] mt-0.5">
              Hardened execution isolation: cap-drop ALL, Seccomp, read-only rootfs, no Docker socket mount
            </p>
          </div>
          <button
            onClick={startSession}
            disabled={busy}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold vox-btn-primary"
          >
            <Play className="w-3.5 h-3.5" />
            {busy ? 'Starting...' : 'Start Sandbox Session'}
          </button>
        </div>

        <div className="vox-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div>
            <span className="text-[#A1A1AA]">Host Docker Daemon: </span>
            {docker?.available ? (
              <span className="text-white font-semibold">Available (v{docker.version})</span>
            ) : (
              <span className="text-amber-300 font-semibold">
                Unavailable — Using Restricted Process Mode ({docker?.error})
              </span>
            )}
          </div>
          <div className="text-[#71717A]">
            Linux/WSL2 required for full kernel namespaces &amp; Seccomp container enforcement
          </div>
        </div>

        <div className="space-y-3">
          {sessions.length === 0 ? (
            <div className="vox-card rounded-xl p-10 text-center text-xs text-[#71717A]">
              <Box className="w-8 h-8 text-[#71717A] mx-auto mb-2" />
              No sandbox sessions created yet.
            </div>
          ) : (
            sessions.map((s) => (
              <div
                key={s._id}
                className="vox-card rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-white">{s.containerName}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] border ${
                        s.status === 'running'
                          ? 'bg-[#181818] text-white border-[#F4433B]/45'
                          : 'bg-[#181818] text-[#71717A] border-[#303030]'
                      }`}
                    >
                      {s.status} ({s.mode})
                    </span>
                  </div>
                  <div className="text-[#A1A1AA]">
                    CPU: {s.cpuLimit} • Memory: {s.memoryLimitMb}MB • Network: {s.networkMode} •
                    ReadOnlyRootFS: {String(s.readOnlyRootfs)} • Caps Dropped:{' '}
                    {s.droppedCapabilities.join(',')}
                  </div>
                  {s.lastError && <div className="text-amber-300/90">{s.lastError}</div>}
                </div>

                {s.status === 'running' && (
                  <button
                    onClick={() => stopSession(s._id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F4433B]/15 text-[#F4433B] border border-[#F4433B]/40 hover:bg-[#F4433B]/25 shrink-0"
                  >
                    <Square className="w-3.5 h-3.5" /> Stop
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
