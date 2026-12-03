'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertTriangle,
  Bot,
  CheckCircle2,
  Clock,
  Gauge,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardShell } from '@/components/DashboardShell';
import { DecisionBadge, RiskBadge } from '@/components/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { useDemoIntegrations } from '@/context/DemoIntegrationContext';
import { apiFetch, isBackendConfigured } from '@/lib/api';

interface OverviewResponse {
  metrics: {
    totalAgents: number;
    activeAgents: number;
    totalActions: number;
    allowedActions: number;
    blockedActions: number;
    pendingApprovals: number;
    securityIncidents: number;
    riskScore: number;
  };
  charts: {
    activityTimeline: Array<{ time: string; allowed: number; blocked: number; approval: number }>;
    allowedVsBlocked: Array<{ name: string; value: number; color: string }>;
    incidentTrend: Array<{ date: string; total: number; critical: number; high: number }>;
    agentRiskDistribution: Array<{ level: string; count: number }>;
    topBlockedCommands: Array<{ command: string; count: number }>;
  };
  recentEvents: Array<{
    _id: string;
    agentName: string;
    category: string;
    actionType: string;
    command?: string;
    filePath?: string;
    packageName?: string;
    destinationHost?: string;
    decision: string;
    riskLevel: string;
    timestamp: string;
  }>;
}

const RISK_COLORS: Record<string, string> = {
  low: '#A1A1AA',
  medium: '#F59E0B',
  high: '#FB923C',
  critical: '#F4433B',
};

const DECISION_CHART_COLORS: Record<string, string> = {
  Allowed: '#FFFFFF',
  Blocked: '#F4433B',
  Approval: '#F59E0B',
};

export default function DashboardOverviewPage() {
  const { socket, isDemoSession } = useAuth();
  const { antigravity, demoActivities, demoIncidents } = useDemoIntegrations();
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOverview = useCallback(async () => {
    if (isDemoSession || !isBackendConfigured()) {
      setData(null);
      setError('');
      setLoading(false);
      return;
    }
    try {
      const res = await apiFetch<OverviewResponse>('/dashboard/overview');
      setData(res);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard metrics');
    } finally {
      setLoading(false);
    }
  }, [isDemoSession]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  useEffect(() => {
    if (!socket) return;
    const refresh = () => {
      fetchOverview();
    };
    socket.on('action:evaluated', refresh);
    socket.on('approval:requested', refresh);
    socket.on('approval:decided', refresh);
    socket.on('incident:created', refresh);
    socket.on('agent:status', refresh);
    return () => {
      socket.off('action:evaluated', refresh);
      socket.off('approval:requested', refresh);
      socket.off('approval:decided', refresh);
      socket.off('incident:created', refresh);
      socket.off('agent:status', refresh);
    };
  }, [socket, fetchOverview]);

  const m = data?.metrics;
  const demoConnected = antigravity.status === 'connected';
  const demoAllowed = demoActivities.filter((a) => a.decision === 'ALLOW').length;
  const demoBlocked = demoActivities.filter((a) => a.decision === 'BLOCK').length;
  const demoApprovals = demoActivities.filter((a) => a.decision === 'REQUIRE_APPROVAL').length;

  const kpiCards = [
    { label: 'Total AI Agents', value: m?.totalAgents ?? (demoConnected ? 1 : 0), icon: Bot, accent: 'text-white' },
    { label: 'Active Agents', value: m?.activeAgents ?? (demoConnected ? 1 : 0), icon: ShieldCheck, accent: 'text-white' },
    { label: 'Actions Monitored', value: m?.totalActions ?? (demoConnected ? demoActivities.length : 0), icon: Activity, accent: 'text-[#A1A1AA]' },
    { label: 'Allowed Actions', value: m?.allowedActions ?? (demoConnected ? demoAllowed : 0), icon: CheckCircle2, accent: 'text-white' },
    { label: 'Blocked Actions', value: m?.blockedActions ?? (demoConnected ? demoBlocked : 0), icon: ShieldOff, accent: 'text-[#F4433B]' },
    { label: 'Pending Approvals', value: m?.pendingApprovals ?? (demoConnected ? demoApprovals : 0), icon: Clock, accent: 'text-amber-400' },
    { label: 'Security Incidents', value: m?.securityIncidents ?? (demoConnected ? demoIncidents.length : 0), icon: AlertTriangle, accent: 'text-[#F4433B]' },
    { label: 'Risk Score', value: `${m?.riskScore ?? (demoConnected ? 42 : 0)}/100`, icon: Gauge, accent: 'text-[#F4433B]' },
  ];

  const isFreshEmpty =
    !loading &&
    !demoConnected &&
    (!m || (m.totalAgents === 0 && m.totalActions === 0 && m.securityIncidents === 0));

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Security Overview</h1>
            <p className="text-xs text-[#A1A1AA] mt-0.5">
              Real-time AI agent behaviour telemetry, OPA policy decisions &amp; threat posture
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/agents"
              className="px-3.5 py-2 rounded-lg text-xs font-semibold vox-btn-primary"
            >
              + Register Agent
            </Link>
            <Link
              href="/dashboard/commands"
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#181818] text-white border border-[#303030] hover:border-[#F4433B]/50 transition"
            >
              Test Enforcement
            </Link>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-[#F4433B]/15 border border-[#F4433B]/45 text-sm text-[#F4433B]">
            {error}
          </div>
        )}

        {demoConnected && (
          <div className="vox-card rounded-xl p-4 border-[#F4433B]/45 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F4433B] animate-pulse" />
              <div className="text-xs">
                <span className="font-semibold text-white">Google Antigravity Connected</span>
                <span className="ml-2 px-2 py-0.5 rounded bg-[#181818] border border-[#303030] text-[10px] uppercase text-[#A1A1AA]">
                  Demo Data
                </span>
                <div className="text-[#A1A1AA] mt-0.5">
                  Workspace: <code className="text-white">{antigravity.workspace}</code> • Device:{' '}
                  <code className="text-white">{antigravity.deviceName}</code> • Monitoring:{' '}
                  <span className="text-[#F4433B] font-medium">{antigravity.monitoringStatus}</span>
                </div>
              </div>
            </div>
            <Link
              href="/dashboard/integrations/google-antigravity"
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#181818] text-white border border-[#303030] hover:border-[#F4433B]/55"
            >
              View Integration
            </Link>
          </div>
        )}

        {/* 8 Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="vox-card rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#A1A1AA]">{card.label}</span>
                  <Icon className={`w-4 h-4 ${card.accent}`} />
                </div>
                <div className="mt-2 text-2xl font-bold text-white">
                  {loading ? '—' : card.value}
                </div>
              </div>
            );
          })}
        </div>

        {isFreshEmpty && (
          <div className="vox-card rounded-2xl p-8 text-center">
            <ShieldAlert className="w-10 h-10 text-[#F4433B] mx-auto mb-3" />
            <h2 className="text-lg font-semibold text-white">No Agent Telemetry Recorded Yet</h2>
            <p className="text-sm text-[#A1A1AA] max-w-lg mx-auto mt-1.5">
              This organization has a clean database state. Register an AI coding agent and execute
              commands through the controlled execution path to populate live charts and audit logs.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Link
                href="/dashboard/agents"
                className="px-4 py-2 rounded-lg text-xs font-semibold vox-btn-primary"
              >
                Register First Agent
              </Link>
            </div>
          </div>
        )}

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 vox-card rounded-xl p-5">
            <h3 className="text-sm font-semibold text-white mb-4">1. Agent Activity Timeline (24h)</h3>
            {data?.charts.activityTimeline.length ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.charts.activityTimeline}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="time" stroke="#71717A" fontSize={11} />
                    <YAxis stroke="#71717A" fontSize={11} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#101010',
                        borderColor: '#303030',
                        color: '#FFFFFF',
                        fontSize: '12px',
                      }}
                    />
                    <Area type="monotone" dataKey="allowed" stackId="1" stroke="#FFFFFF" fill="#FFFFFF" fillOpacity={0.14} />
                    <Area type="monotone" dataKey="approval" stackId="1" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.22} />
                    <Area type="monotone" dataKey="blocked" stackId="1" stroke="#F4433B" fill="#F4433B" fillOpacity={0.35} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-xs text-[#71717A]">
                No activity timeline data in the last 24 hours.
              </div>
            )}
          </div>

          <div className="vox-card rounded-xl p-5">
            <h3 className="text-sm font-semibold text-white mb-4">2. Allowed vs Blocked Actions</h3>
            {(m?.totalActions ?? 0) > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data?.charts.allowedVsBlocked.filter((d) => d.value > 0)}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={4}
                    >
                      {data?.charts.allowedVsBlocked
                        .filter((d) => d.value > 0)
                        .map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={DECISION_CHART_COLORS[entry.name] || '#F4433B'}
                          />
                        ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#101010',
                        borderColor: '#303030',
                        color: '#FFFFFF',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-xs text-[#71717A]">
                No evaluated actions yet.
              </div>
            )}
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="vox-card rounded-xl p-5">
            <h3 className="text-sm font-semibold text-white mb-4">3. Security Incident Trend (7d)</h3>
            {data?.charts.incidentTrend.length ? (
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.charts.incidentTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="date" stroke="#71717A" fontSize={11} />
                    <YAxis stroke="#71717A" fontSize={11} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#101010',
                        borderColor: '#303030',
                        color: '#FFFFFF',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="total" fill="#F4433B" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-56 flex items-center justify-center text-xs text-[#71717A]">
                No security incidents recorded.
              </div>
            )}
          </div>

          <div className="vox-card rounded-xl p-5">
            <h3 className="text-sm font-semibold text-white mb-4">4. Agent Risk Distribution</h3>
            {data?.charts.agentRiskDistribution.length ? (
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.charts.agentRiskDistribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="level" stroke="#71717A" fontSize={11} />
                    <YAxis stroke="#71717A" fontSize={11} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#101010',
                        borderColor: '#303030',
                        color: '#FFFFFF',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {data.charts.agentRiskDistribution.map((entry) => (
                        <Cell
                          key={entry.level}
                          fill={RISK_COLORS[entry.level] || '#F4433B'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-56 flex items-center justify-center text-xs text-[#71717A]">
                No registered agents yet.
              </div>
            )}
          </div>

          <div className="vox-card rounded-xl p-5">
            <h3 className="text-sm font-semibold text-white mb-4">
              5. Most Frequently Blocked Commands
            </h3>
            {data?.charts.topBlockedCommands.length ? (
              <div className="space-y-2.5">
                {data.charts.topBlockedCommands.map((cmd) => (
                  <div
                    key={cmd.command}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#101010] border border-[#303030] text-xs"
                  >
                    <code className="text-white truncate max-w-[200px]">{cmd.command}</code>
                    <span className="px-2 py-0.5 rounded bg-[#F4433B]/15 text-[#F4433B] font-semibold border border-[#F4433B]/35">
                      {cmd.count}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-56 flex items-center justify-center text-xs text-[#71717A]">
                No blocked commands recorded.
              </div>
            )}
          </div>
        </div>

        {/* 6. Recent Security Events */}
        <div className="vox-card rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white">6. Recent Security Events</h3>
            <Link href="/dashboard/audit" className="text-xs text-[#F4433B] hover:underline font-medium">
              View Full Audit Logs
            </Link>
          </div>
          {data?.recentEvents.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-[#A1A1AA] border-b border-[#303030]">
                  <tr>
                    <th className="py-2.5 pr-4">Agent</th>
                    <th className="py-2.5 pr-4">Category</th>
                    <th className="py-2.5 pr-4">Target</th>
                    <th className="py-2.5 pr-4">Risk</th>
                    <th className="py-2.5 pr-4">Decision</th>
                    <th className="py-2.5">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#303030]/60">
                  {data.recentEvents.map((ev) => (
                    <tr key={ev._id} className="hover:bg-[#181818]">
                      <td className="py-2.5 pr-4 font-medium text-white">{ev.agentName}</td>
                      <td className="py-2.5 pr-4 uppercase text-[#A1A1AA]">{ev.category}</td>
                      <td className="py-2.5 pr-4 font-mono text-white truncate max-w-xs">
                        {ev.command || ev.filePath || ev.packageName || ev.destinationHost || ev.actionType}
                      </td>
                      <td className="py-2.5 pr-4">
                        <RiskBadge level={ev.riskLevel} />
                      </td>
                      <td className="py-2.5 pr-4">
                        <DecisionBadge decision={ev.decision} />
                      </td>
                      <td className="py-2.5 text-[#71717A]">
                        {new Date(ev.timestamp).toLocaleTimeString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-[#71717A]">
              No recent security events.
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
