'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  Bot,
  CheckCircle2,
  Eye,
  Plug,
  Search,
  ShieldCheck,
  Unplug,
} from 'lucide-react';
import { AgentLogo } from '@/components/AgentIntegrationLogos';
import { AntigravityWizardModal } from '@/components/AntigravityWizardModal';
import { DashboardShell } from '@/components/DashboardShell';
import { IntegrationArchitecture } from '@/components/IntegrationArchitecture';
import { useDemoIntegrations } from '@/context/DemoIntegrationContext';
import { IntegrationStatus } from '@/lib/demoIntegrations';

const STATUS_BADGE: Record<IntegrationStatus, { label: string; cls: string }> = {
  connected: {
    label: 'Connected',
    cls: 'bg-[#F4433B]/15 text-[#F4433B] border-[#F4433B]/50',
  },
  not_connected: {
    label: 'Not Connected',
    cls: 'bg-[#181818] text-[#A1A1AA] border-[#303030]',
  },
  coming_soon: {
    label: 'Coming Soon',
    cls: 'bg-[#181818] text-[#71717A] border-[#303030]',
  },
};

export default function AgentIntegrationsPage() {
  const {
    integrations,
    antigravity,
    getStatus,
    disconnectAntigravity,
    summary,
  } = useDemoIntegrations();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | IntegrationStatus>('all');
  const [wizardOpen, setWizardOpen] = useState(false);

  const filtered = useMemo(() => {
    return integrations.filter((item) => {
      const status = getStatus(item.id);
      const matchesStatus = statusFilter === 'all' || status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.shortDescription.toLowerCase().includes(q) ||
        item.integrationMethod.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [integrations, search, statusFilter, antigravity.status]);

  const summaryCards = [
    { label: 'Total Integrations', value: summary.totalIntegrations, icon: Plug, accent: 'text-white' },
    { label: 'Connected Agents', value: summary.connectedAgents, icon: CheckCircle2, accent: 'text-[#F4433B]' },
    { label: 'Available Agents', value: summary.availableAgents, icon: Bot, accent: 'text-white' },
    {
      label: 'Active Monitoring Sessions',
      value: summary.activeMonitoringSessions,
      icon: Activity,
      accent: 'text-[#F4433B]',
    },
  ];

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold text-white">AI Agent Integrations</h1>
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#181818] border border-[#303030] text-[#A1A1AA]">
                Interactive Demo
              </span>
            </div>
            <p className="text-xs text-[#A1A1AA] mt-0.5">
              Connect AI coding agents via VoxaSec plugins, lifecycle hooks, and local connectors
            </p>
          </div>
          {antigravity.status !== 'connected' ? (
            <button
              onClick={() => setWizardOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold vox-btn-primary"
            >
              <Plug className="w-3.5 h-3.5" /> Connect Google Antigravity
            </button>
          ) : (
            <button
              onClick={disconnectAntigravity}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#181818] text-[#F4433B] border border-[#F4433B]/45 hover:bg-[#F4433B]/15"
            >
              <Unplug className="w-3.5 h-3.5" /> Disconnect Antigravity
            </button>
          )}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="vox-card rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#A1A1AA]">{card.label}</span>
                  <Icon className={`w-4 h-4 ${card.accent}`} />
                </div>
                <div className="mt-2 text-2xl font-bold text-white">{card.value}</div>
              </div>
            );
          })}
        </div>

        {/* Search & Filter Bar */}
        <div className="vox-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[#71717A] absolute left-3 top-2.5" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search integrations by agent name or method..."
              className="w-full pl-9 pr-3 py-2 rounded-lg vox-input text-xs"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'connected', label: 'Connected' },
                { id: 'not_connected', label: 'Not Connected' },
                { id: 'coming_soon', label: 'Coming Soon' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                onClick={() => setStatusFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  statusFilter === f.id
                    ? 'bg-[#F4433B]/15 text-white border-[#F4433B]/55'
                    : 'bg-[#181818] text-[#A1A1AA] border-[#303030] hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Integration Marketplace Grid */}
        {filtered.length === 0 ? (
          <div className="vox-card rounded-xl p-10 text-center text-xs text-[#71717A]">
            No integrations match your current search or filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((item) => {
              const status = getStatus(item.id);
              const badge = STATUS_BADGE[status];
              const isAntigravity = item.id === 'google-antigravity';

              return (
                <div
                  key={item.id}
                  className={`vox-card vox-card-hover rounded-2xl p-5 flex flex-col justify-between ${
                    isAntigravity ? 'border-[#F4433B]/45' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <AgentLogo id={item.id} size={40} />
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold text-white">{item.name}</h3>
                            {isAntigravity && (
                              <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#F4433B] text-white font-semibold">
                                Primary Demo
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#71717A]">{item.vendor}</div>
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border shrink-0 ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </div>

                    <p className="mt-3 text-xs text-[#A1A1AA] leading-relaxed">
                      {item.shortDescription}
                    </p>

                    <div className="mt-4 pt-3 border-t border-[#303030] flex items-center justify-between text-[11px]">
                      <span className="text-[#71717A]">Integration Method</span>
                      <span className="text-white font-medium">{item.integrationMethod}</span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-2.5">
                    {status === 'connected' ? (
                      <button
                        onClick={disconnectAntigravity}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold bg-[#181818] text-[#F4433B] border border-[#F4433B]/45 hover:bg-[#F4433B]/15 transition"
                      >
                        <Unplug className="w-3.5 h-3.5" /> Disconnect
                      </button>
                    ) : status === 'coming_soon' ? (
                      <button
                        disabled
                        className="flex-1 py-2 rounded-lg text-xs font-semibold bg-[#181818] text-[#71717A] border border-[#303030] cursor-not-allowed"
                      >
                        Coming Soon
                      </button>
                    ) : isAntigravity ? (
                      <button
                        onClick={() => setWizardOpen(true)}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold vox-btn-primary"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" /> Connect
                      </button>
                    ) : (
                      <Link
                        href={`/dashboard/integrations/${item.id}`}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold bg-[#181818] text-white border border-[#303030] hover:border-[#F4433B]/55 transition"
                      >
                        <Plug className="w-3.5 h-3.5 text-[#F4433B]" /> Setup Guide
                      </Link>
                    )}

                    <Link
                      href={`/dashboard/integrations/${item.id}`}
                      className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#181818] text-[#A1A1AA] border border-[#303030] hover:text-white hover:border-[#F4433B]/45 transition"
                    >
                      <Eye className="w-3.5 h-3.5" /> View Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Architecture Visualization */}
        <IntegrationArchitecture connected={antigravity.status === 'connected'} />
      </div>

      <AntigravityWizardModal open={wizardOpen} onClose={() => setWizardOpen(false)} />
    </DashboardShell>
  );
}
