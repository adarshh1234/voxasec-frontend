'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Plug,
  Shield,
  ShieldAlert,
  Unplug,
} from 'lucide-react';
import { AgentLogo } from '@/components/AgentIntegrationLogos';
import { AntigravityWizardModal } from '@/components/AntigravityWizardModal';
import { DashboardShell } from '@/components/DashboardShell';
import { DecisionBadge, RiskBadge } from '@/components/StatusBadge';
import { useDemoIntegrations } from '@/context/DemoIntegrationContext';

type TabKey = 'overview' | 'activity' | 'policies' | 'configuration';

export default function AgentIntegrationDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id || 'google-antigravity';

  const {
    integrations,
    antigravity,
    getStatus,
    disconnectAntigravity,
    toggleAntigravityMonitoring,
    demoActivities,
  } = useDemoIntegrations();

  const spec = integrations.find((i) => i.id === id) || integrations[0];
  const isAntigravity = spec.id === 'google-antigravity';
  const status = getStatus(spec.id);

  const [tab, setTab] = useState<TabKey>('overview');
  const [activityFilter, setActivityFilter] = useState<'all' | 'ALLOW' | 'BLOCK' | 'REQUIRE_APPROVAL'>('all');
  const [wizardOpen, setWizardOpen] = useState(false);

  const filteredActivities = useMemo(() => {
    if (!isAntigravity || status !== 'connected') return [];
    return demoActivities.filter(
      (a) => activityFilter === 'all' || a.decision === activityFilter
    );
  }, [isAntigravity, status, demoActivities, activityFilter]);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/integrations"
              className="p-2 rounded-lg bg-[#181818] border border-[#303030] text-[#A1A1AA] hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <AgentLogo id={spec.id} size={42} />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-white">{spec.name}</h1>
                <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#181818] border border-[#303030] text-[#A1A1AA]">
                  Demo Data
                </span>
              </div>
              <p className="text-xs text-[#A1A1AA]">{spec.integrationMethod}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {isAntigravity && status === 'connected' && (
              <button
                onClick={disconnectAntigravity}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#F4433B]/15 text-[#F4433B] border border-[#F4433B]/45 hover:bg-[#F4433B]/25"
              >
                <Unplug className="w-3.5 h-3.5" /> Disconnect
              </button>
            )}
            {isAntigravity && status !== 'connected' && (
              <button
                onClick={() => setWizardOpen(true)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold vox-btn-primary"
              >
                <Plug className="w-3.5 h-3.5" /> Connect {spec.name}
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#303030] pb-3">
          {(
            [
              { key: 'overview', label: 'Overview' },
              { key: 'activity', label: 'Activity' },
              { key: 'policies', label: 'Security Policies' },
              { key: 'configuration', label: 'Configuration' },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold border transition ${
                tab === t.key
                  ? 'bg-[#F4433B]/15 text-white border-[#F4433B]/55'
                  : 'bg-[#181818] text-[#A1A1AA] border-[#303030] hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 vox-card rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-semibold text-white">Integration Overview</h2>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">{spec.shortDescription}</p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-[#101010] border border-[#303030]">
                  <div className="text-[#71717A]">Connection Status</div>
                  <div className="text-white font-semibold mt-1 capitalize">
                    {status.replace('_', ' ')}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[#101010] border border-[#303030]">
                  <div className="text-[#71717A]">Plugin Version (Demo)</div>
                  <div className="text-white font-mono mt-1">{spec.pluginVersion}</div>
                </div>
                <div className="p-3 rounded-lg bg-[#101010] border border-[#303030]">
                  <div className="text-[#71717A]">Local Connector</div>
                  <div className="text-white font-semibold mt-1">
                    {isAntigravity && status === 'connected'
                      ? `${antigravity.connectorStatus} (${spec.connectorVersion})`
                      : 'Standby'}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[#101010] border border-[#303030]">
                  <div className="text-[#71717A]">Connected Workspace</div>
                  <div className="text-white font-mono mt-1 truncate">
                    {isAntigravity && status === 'connected' ? antigravity.workspace : 'Not bound'}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[#101010] border border-[#303030]">
                  <div className="text-[#71717A]">Monitoring Status</div>
                  <div className="text-[#F4433B] font-semibold mt-1">
                    {isAntigravity && status === 'connected'
                      ? antigravity.monitoringStatus
                      : 'Inactive'}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[#101010] border border-[#303030]">
                  <div className="text-[#71717A]">Security Policy Status</div>
                  <div className="text-white font-semibold mt-1">OPA Rego Baseline</div>
                </div>
              </div>
            </div>

            <div className="vox-card rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-white">Supported Capabilities</h3>
              <ul className="space-y-2 text-xs text-[#A1A1AA]">
                {spec.capabilities.map((cap) => (
                  <li key={cap} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#F4433B] shrink-0 mt-0.5" />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {tab === 'activity' && (
          <div className="vox-card rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-white">
                Recent Activities (Demo Data)
              </h2>
              <div className="flex gap-2">
                {(['all', 'ALLOW', 'BLOCK', 'REQUIRE_APPROVAL'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setActivityFilter(f)}
                    className={`px-2.5 py-1 rounded text-[11px] border ${
                      activityFilter === f
                        ? 'bg-[#F4433B]/15 text-white border-[#F4433B]/50'
                        : 'bg-[#181818] text-[#A1A1AA] border-[#303030]'
                    }`}
                  >
                    {f === 'REQUIRE_APPROVAL' ? 'APPROVAL' : f}
                  </button>
                ))}
              </div>
            </div>

            {filteredActivities.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#71717A]">
                {status === 'connected'
                  ? 'No demo activities match the selected filter.'
                  : 'Connect Google Antigravity via the Connection Wizard to inspect sample demo telemetry.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-[#A1A1AA] border-b border-[#303030]">
                    <tr>
                      <th className="py-2 pr-4">Category</th>
                      <th className="py-2 pr-4">Target</th>
                      <th className="py-2 pr-4">Policy</th>
                      <th className="py-2 pr-4">Risk</th>
                      <th className="py-2 pr-4">Decision</th>
                      <th className="py-2">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#303030]/60">
                    {filteredActivities.map((act) => (
                      <tr key={act.id} className="hover:bg-[#181818]">
                        <td className="py-2.5 pr-4 uppercase text-[#A1A1AA]">{act.category}</td>
                        <td className="py-2.5 pr-4 font-mono text-white">{act.target}</td>
                        <td className="py-2.5 pr-4 text-[#A1A1AA]">{act.policyName}</td>
                        <td className="py-2.5 pr-4"><RiskBadge level={act.riskLevel} /></td>
                        <td className="py-2.5 pr-4"><DecisionBadge decision={act.decision} /></td>
                        <td className="py-2.5 text-[#71717A]">
                          {new Date(act.timestamp).toLocaleTimeString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'policies' && (
          <div className="vox-card rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#F4433B]" /> Applied Security Policies (Demo Preview)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {[
                {
                  name: 'rego-block-critical-commands',
                  desc: 'Blocks remote pipe-to-shell commands (curl | bash) and reverse shells.',
                  action: 'BLOCK',
                },
                {
                  name: 'rego-block-sensitive-files',
                  desc: 'Prevents access to .env, SSH private keys, and system credential files.',
                  action: 'BLOCK',
                },
                {
                  name: 'rego-approve-unverified-package',
                  desc: 'Requires human approval for unverified npm or PyPI package installations.',
                  action: 'REQUIRE_APPROVAL',
                },
                {
                  name: 'rego-allow-safe-command',
                  desc: 'Allows low-risk workspace commands like git status and npm test.',
                  action: 'ALLOW',
                },
              ].map((p) => (
                <div key={p.name} className="p-4 rounded-xl bg-[#101010] border border-[#303030] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <code className="text-white font-semibold">{p.name}</code>
                    <DecisionBadge decision={p.action} />
                  </div>
                  <p className="text-[#A1A1AA]">{p.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'configuration' && (
          <div className="vox-card rounded-xl p-5 space-y-4 text-xs">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#F4433B]" /> Integration Configuration
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#101010] border border-[#303030] space-y-1">
                <div className="text-[#71717A]">Permissions Requested</div>
                <ul className="space-y-1 text-[#A1A1AA] pt-1">
                  {spec.permissions.map((perm) => (
                    <li key={perm}>• {perm}</li>
                  ))}
                </ul>
              </div>
              <div className="p-4 rounded-xl bg-[#101010] border border-[#303030] space-y-3">
                <div className="text-[#71717A]">Demo Monitoring Control</div>
                {isAntigravity && status === 'connected' ? (
                  <button
                    onClick={toggleAntigravityMonitoring}
                    className="px-4 py-2 rounded-lg font-semibold bg-[#181818] text-white border border-[#303030] hover:border-[#F4433B]/60"
                  >
                    Monitoring: {antigravity.monitoringStatus} (Click to Toggle)
                  </button>
                ) : (
                  <div className="text-[#A1A1AA]">
                    Connect the integration to toggle demonstration monitoring state.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <AntigravityWizardModal open={wizardOpen} onClose={() => setWizardOpen(false)} />
    </DashboardShell>
  );
}
