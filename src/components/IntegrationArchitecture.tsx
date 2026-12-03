'use client';

import React from 'react';
import {
  ArrowRight,
  Bot,
  Cloud,
  Cpu,
  LayoutDashboard,
  Plug,
  User,
} from 'lucide-react';

const NODES = [
  {
    title: 'Developer',
    subtitle: 'Prompts & reviews',
    detail: 'Initiates coding tasks and approves sensitive operations.',
    icon: User,
  },
  {
    title: 'AI Agent',
    subtitle: 'Antigravity / CLI',
    detail: 'Generates terminal commands, file edits, and tool calls.',
    icon: Bot,
  },
  {
    title: 'VoxaSec Plugin',
    subtitle: 'IDE Lifecycle Hook',
    detail: 'Intercepts PreToolUse & PostToolUse events before execution.',
    icon: Plug,
  },
  {
    title: 'Local Connector',
    subtitle: 'Workstation Daemon',
    detail: 'Applies local policies, enforces blocks, and streams telemetry.',
    icon: Cpu,
  },
  {
    title: 'VoxaSec Cloud',
    subtitle: 'OPA Policy Engine',
    detail: 'Evaluates Rego rules and correlates security incidents.',
    icon: Cloud,
  },
  {
    title: 'Security Dashboard',
    subtitle: 'Live Governance',
    detail: 'Displays audit logs, alerts, and approval workflows.',
    icon: LayoutDashboard,
  },
];

export function IntegrationArchitecture({ connected }: { connected: boolean }) {
  return (
    <div className="vox-card rounded-2xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#303030] pb-4">
        <div>
          <h2 className="text-base font-semibold text-white">
            Integration Architecture Pipeline
          </h2>
          <p className="text-xs text-[#A1A1AA] mt-0.5">
            End-to-end event interception and policy enforcement flow
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs border ${
            connected
              ? 'bg-[#F4433B]/15 text-white border-[#F4433B]/50'
              : 'bg-[#181818] text-[#A1A1AA] border-[#303030]'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              connected ? 'bg-[#F4433B] animate-pulse' : 'bg-[#71717A]'
            }`}
          />
          {connected ? 'Demo Pipeline Active' : 'Pipeline Standby'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        {NODES.map((node, idx) => {
          const Icon = node.icon;
          const isLast = idx === NODES.length - 1;
          return (
            <div key={node.title} className="relative flex items-stretch">
              <div
                className={`w-full rounded-xl p-4 bg-[#101010] border transition ${
                  connected
                    ? 'border-[#303030] hover:border-[#F4433B]/55'
                    : 'border-[#303030]/80'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div
                    className={`p-2 rounded-lg border ${
                      connected
                        ? 'bg-[#F4433B]/15 border-[#F4433B]/40 text-[#F4433B]'
                        : 'bg-[#181818] border-[#303030] text-[#A1A1AA]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-mono text-[#71717A]">0{idx + 1}</span>
                </div>
                <div className="text-xs font-semibold text-white">{node.title}</div>
                <div className="text-[11px] text-[#F4433B] font-medium mt-0.5">
                  {node.subtitle}
                </div>
                <p className="text-[11px] text-[#A1A1AA] mt-2 leading-relaxed">
                  {node.detail}
                </p>
              </div>
              {!isLast && (
                <div className="hidden lg:flex items-center justify-center -mr-2.5 z-10 text-[#F4433B]/80">
                  <ArrowRight className={`w-4 h-4 ${connected ? 'animate-pulse' : 'opacity-40'}`} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
