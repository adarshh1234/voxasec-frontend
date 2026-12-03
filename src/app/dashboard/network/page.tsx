'use client';

import React, { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { DecisionBadge } from '@/components/StatusBadge';
import { apiFetch } from '@/lib/api';

interface AgentOption {
  _id: string;
  name: string;
}

interface NetEvent {
  _id: string;
  agentName: string;
  destinationHost: string;
  destinationIp?: string;
  port: number;
  protocol: string;
  requestType: string;
  connectionStatus: string;
  decision: string;
  reason: string;
  requestedAt: string;
}

export default function NetworkPage() {
  const [agents, setAgents] = useState<AgentOption[]>([]);
  const [events, setEvents] = useState<NetEvent[]>([]);
  const [agentId, setAgentId] = useState('');
  const [destinationHost, setDestinationHost] = useState('registry.npmjs.org');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [agRes, netRes] = await Promise.all([
        apiFetch<{ agents: AgentOption[] }>('/agents'),
        apiFetch<{ events: NetEvent[] }>('/actions/network'),
      ]);
      setAgents(agRes.agents);
      if (!agentId && agRes.agents.length > 0) setAgentId(agRes.agents[0]._id);
      setEvents(netRes.events);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load network telemetry');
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
          category: 'network',
          actionType: 'NETWORK_EGRESS',
          destinationHost,
          port: 443,
          protocol: 'https',
        }),
      });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network evaluation failed');
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Network Security</h1>
          <p className="text-xs text-[#A1A1AA] mt-0.5">
            Envoy egress proxy &amp; policy-enforced domain allowlist/blocklist monitoring
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-[#F4433B]/15 border border-[#F4433B]/45 text-xs text-[#F4433B]">
            {error}
          </div>
        )}

        <form onSubmit={handleTest} className="vox-card rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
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
            <label className="block text-xs text-[#A1A1AA] mb-1">Destination Host / IP</label>
            <input
              required
              value={destinationHost}
              onChange={(e) => setDestinationHost(e.target.value)}
              className="w-full px-3 py-2 rounded-lg vox-input font-mono text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={!agentId}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold vox-btn-primary disabled:opacity-50"
          >
            <Globe className="w-4 h-4" /> Test Egress Policy
          </button>
        </form>

        <div className="flex flex-wrap gap-2 text-xs">
          {['registry.npmjs.org', 'api.github.com', '169.254.169.254', 'pastebin.com', 'unknown-webhook.io'].map((h) => (
            <button
              key={h}
              onClick={() => setDestinationHost(h)}
              className="px-2.5 py-1 rounded bg-[#181818] border border-[#303030] font-mono text-[#A1A1AA] hover:text-white hover:border-[#F4433B]/60 transition"
            >
              {h}
            </button>
          ))}
        </div>

        <div className="vox-card rounded-xl p-5 overflow-x-auto">
          <h3 className="text-sm font-semibold text-white mb-4">Outbound Egress Events</h3>
          {events.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#71717A]">No network egress events recorded yet.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="text-[#A1A1AA] border-b border-[#303030]">
                <tr>
                  <th className="py-2 pr-4">Destination</th>
                  <th className="py-2 pr-4">Agent</th>
                  <th className="py-2 pr-4">Protocol</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Decision</th>
                  <th className="py-2 pr-4">Reason</th>
                  <th className="py-2">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#303030]/60">
                {events.map((ev) => (
                  <tr key={ev._id} className="hover:bg-[#181818]">
                    <td className="py-2.5 pr-4 font-mono text-white">{ev.destinationHost}:{ev.port}</td>
                    <td className="py-2.5 pr-4 text-white">{ev.agentName}</td>
                    <td className="py-2.5 pr-4 uppercase text-[#A1A1AA]">{ev.protocol}</td>
                    <td className="py-2.5 pr-4 uppercase text-[#A1A1AA]">{ev.connectionStatus}</td>
                    <td className="py-2.5 pr-4"><DecisionBadge decision={ev.decision} /></td>
                    <td className="py-2.5 pr-4 text-[#A1A1AA] max-w-xs truncate">{ev.reason}</td>
                    <td className="py-2.5 text-[#71717A]">{new Date(ev.requestedAt).toLocaleTimeString()}</td>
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
