'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AGENT_INTEGRATIONS,
  AgentIntegrationSpec,
  buildAntigravityDemoTelemetry,
  DemoActivityEvent,
  DemoAuditEntry,
  DemoIncident,
  IntegrationStatus,
} from '@/lib/demoIntegrations';

export interface AntigravityConnectionState {
  status: IntegrationStatus;
  workspace: string;
  deviceName: string;
  agentId: string;
  connectedAt: string;
  monitoringStatus: 'Active' | 'Paused' | 'Inactive';
  connectorStatus: 'Online' | 'Offline';
  pluginVersion: string;
}

const STORAGE_KEY = 'voxasec_demo_integrations_v1';

const DEFAULT_ANTIGRAVITY_STATE: AntigravityConnectionState = {
  status: 'not_connected',
  workspace: '/workspace/voxasec-enterprise',
  deviceName: 'DEV-WORKSTATION-01',
  agentId: 'agy-demo-8f42c1',
  connectedAt: '',
  monitoringStatus: 'Inactive',
  connectorStatus: 'Offline',
  pluginVersion: 'v1.4.0-demo',
};

interface DemoIntegrationContextValue {
  integrations: AgentIntegrationSpec[];
  antigravity: AntigravityConnectionState;
  getStatus: (id: string) => IntegrationStatus;
  connectAntigravity: (params: {
    workspace: string;
    deviceName: string;
    agentId: string;
  }) => void;
  disconnectAntigravity: () => void;
  toggleAntigravityMonitoring: () => void;
  demoActivities: DemoActivityEvent[];
  demoIncidents: DemoIncident[];
  demoAuditLogs: DemoAuditEntry[];
  summary: {
    totalIntegrations: number;
    connectedAgents: number;
    availableAgents: number;
    activeMonitoringSessions: number;
  };
}

const DemoIntegrationContext = createContext<DemoIntegrationContextValue | undefined>(undefined);

export function DemoIntegrationProvider({ children }: { children: React.ReactNode }) {
  const [antigravity, setAntigravity] = useState<AntigravityConnectionState>(
    DEFAULT_ANTIGRAVITY_STATE
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AntigravityConnectionState>;
        setAntigravity({ ...DEFAULT_ANTIGRAVITY_STATE, ...parsed });
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(antigravity));
    } catch {
      // ignore storage quota errors
    }
  }, [antigravity, hydrated]);

  const connectAntigravity = (params: {
    workspace: string;
    deviceName: string;
    agentId: string;
  }) => {
    setAntigravity({
      status: 'connected',
      workspace: params.workspace || '/workspace/voxasec-enterprise',
      deviceName: params.deviceName || 'DEV-WORKSTATION-01',
      agentId: params.agentId || 'agy-demo-8f42c1',
      connectedAt: new Date().toISOString(),
      monitoringStatus: 'Active',
      connectorStatus: 'Online',
      pluginVersion: 'v1.4.0-demo',
    });
  };

  const disconnectAntigravity = () => {
    setAntigravity(DEFAULT_ANTIGRAVITY_STATE);
  };

  const toggleAntigravityMonitoring = () => {
    setAntigravity((prev) => ({
      ...prev,
      monitoringStatus: prev.monitoringStatus === 'Active' ? 'Paused' : 'Active',
    }));
  };

  const getStatus = (id: string): IntegrationStatus => {
    if (id === 'google-antigravity') return antigravity.status;
    const spec = AGENT_INTEGRATIONS.find((i) => i.id === id);
    return spec?.defaultStatus || 'not_connected';
  };

  const telemetry = useMemo(() => {
    if (antigravity.status !== 'connected') {
      return { activities: [], incidents: [], auditLogs: [] };
    }
    return buildAntigravityDemoTelemetry(
      antigravity.workspace,
      antigravity.connectedAt || new Date().toISOString()
    );
  }, [antigravity.status, antigravity.workspace, antigravity.connectedAt]);

  const summary = useMemo(() => {
    const connectedAgents = antigravity.status === 'connected' ? 1 : 0;
    const availableAgents = AGENT_INTEGRATIONS.filter(
      (i) => i.defaultStatus !== 'coming_soon'
    ).length;
    const activeMonitoringSessions =
      antigravity.status === 'connected' && antigravity.monitoringStatus === 'Active' ? 1 : 0;

    return {
      totalIntegrations: AGENT_INTEGRATIONS.length,
      connectedAgents,
      availableAgents,
      activeMonitoringSessions,
    };
  }, [antigravity.status, antigravity.monitoringStatus]);

  return (
    <DemoIntegrationContext.Provider
      value={{
        integrations: AGENT_INTEGRATIONS,
        antigravity,
        getStatus,
        connectAntigravity,
        disconnectAntigravity,
        toggleAntigravityMonitoring,
        demoActivities: telemetry.activities,
        demoIncidents: telemetry.incidents,
        demoAuditLogs: telemetry.auditLogs,
        summary,
      }}
    >
      {children}
    </DemoIntegrationContext.Provider>
  );
}

export function useDemoIntegrations() {
  const ctx = useContext(DemoIntegrationContext);
  if (!ctx) {
    throw new Error('useDemoIntegrations must be used inside DemoIntegrationProvider');
  }
  return ctx;
}
