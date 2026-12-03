'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Download,
  Info,
  KeyRound,
  Lock,
  Plug,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useDemoIntegrations } from '@/context/DemoIntegrationContext';
import { AgentLogo } from './AgentIntegrationLogos';
import { VoxaSecLogo } from './VoxaSecLogo';

interface Props {
  open: boolean;
  onClose: () => void;
}

const STEPS = [
  'Introduction',
  'Install Plugin',
  'Local Connector',
  'Authenticate',
  'Complete',
];

export function AntigravityWizardModal({ open, onClose }: Props) {
  const router = useRouter();
  const { connectAntigravity, antigravity } = useDemoIntegrations();
  const [step, setStep] = useState(0);

  // Step 2 demo state
  const [pluginDownloaded, setPluginDownloaded] = useState(false);

  // Step 3 simulated connector install progress
  const [connectorProgress, setConnectorProgress] = useState(0);
  const [connectorInstalling, setConnectorInstalling] = useState(false);
  const [connectorReady, setConnectorReady] = useState(false);

  // Step 4 simulated authentication & workspace config (no real secrets)
  const [workspace, setWorkspace] = useState('/workspace/voxasec-enterprise');
  const [deviceName, setDeviceName] = useState('DEV-WORKSTATION-01');
  const [agentId] = useState('agy-demo-8f42c1');
  const [authLoading, setAuthLoading] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    if (!open) {
      setStep(0);
      setPluginDownloaded(false);
      setConnectorProgress(0);
      setConnectorInstalling(false);
      setConnectorReady(false);
      setAuthLoading(false);
      setAuthenticated(false);
    }
  }, [open]);

  useEffect(() => {
    if (!connectorInstalling) return;
    const timer = setInterval(() => {
      setConnectorProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setConnectorInstalling(false);
          setConnectorReady(true);
          return 100;
        }
        return prev + 20;
      });
    }, 280);
    return () => clearInterval(timer);
  }, [connectorInstalling]);

  if (!open) return null;

  const handleSimulatedAuth = () => {
    setAuthLoading(true);
    setTimeout(() => {
      setAuthLoading(false);
      setAuthenticated(true);
    }, 700);
  };

  const handleComplete = () => {
    connectAntigravity({ workspace, deviceName, agentId });
    setStep(4);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl vox-card rounded-2xl border border-[#303030] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-[#101010] border-b border-[#303030] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AgentLogo id="google-antigravity" size={32} />
            <div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                Connect Google Antigravity
                <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#F4433B]/15 text-[#F4433B] border border-[#F4433B]/35">
                  Demo Wizard
                </span>
              </div>
              <div className="text-[11px] text-[#A1A1AA]">
                Step {step + 1} of {STEPS.length}: {STEPS[step]}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close wizard"
            className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-[#181818]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stepper Bar */}
        <div className="px-6 py-3 bg-[#101010]/60 border-b border-[#303030] grid grid-cols-5 gap-2">
          {STEPS.map((label, idx) => (
            <div key={label} className="space-y-1.5">
              <div
                className={`h-1.5 rounded-full transition-all ${
                  idx <= step ? 'bg-[#F4433B]' : 'bg-[#303030]'
                }`}
              />
              <div
                className={`text-[10px] truncate ${
                  idx === step ? 'text-white font-semibold' : 'text-[#71717A]'
                }`}
              >
                {idx + 1}. {label}
              </div>
            </div>
          ))}
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {step === 0 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-white">Connect Google Antigravity</h2>
                <p className="text-sm text-[#A1A1AA] mt-1.5 leading-relaxed">
                  Connect your Google Antigravity development environment with VoxaSec to monitor AI
                  agent activities and apply security policies.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#101010] border border-[#303030] space-y-3">
                <div className="text-xs font-semibold text-white uppercase tracking-wider">
                  Integration Architecture
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {[
                    'Antigravity IDE',
                    'VoxaSec Plugin',
                    'Local Connector',
                    'VoxaSec Security Engine',
                  ].map((item, idx, arr) => (
                    <React.Fragment key={item}>
                      <span className="px-3 py-1.5 rounded-lg bg-[#181818] border border-[#303030] text-white font-medium">
                        {item}
                      </span>
                      {idx < arr.length - 1 && (
                        <ArrowRight className="w-3.5 h-3.5 text-[#F4433B]" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#181818] border border-[#303030] text-xs text-[#A1A1AA]">
                <Info className="w-4 h-4 text-[#F4433B] shrink-0 mt-0.5" />
                <span>
                  This interactive wizard demonstrates the end-to-end onboarding flow using
                  simulated frontend state. No local packages or system commands are executed.
                </span>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-white">Install VoxaSec Antigravity Plugin</h3>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  The VoxaSec Plugin connects Antigravity IDE lifecycle hooks (`PreToolUse`,
                  `PostToolUse`, `SessionStart`) with VoxaSec.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#101010] border border-[#303030] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-white">
                    VoxaSec Antigravity Plugin (v1.4.0-demo)
                  </div>
                  <div className="text-[11px] text-[#71717A] mt-0.5">
                    Frontend prototype — simulated package preview
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPluginDownloaded(true)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
                    pluginDownloaded
                      ? 'bg-[#181818] text-white border border-[#F4433B]/50'
                      : 'vox-btn-primary'
                  }`}
                >
                  {pluginDownloaded ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#F4433B]" />
                      Demo Package Prepared
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      Download VoxaSec Antigravity Plugin
                    </>
                  )}
                </button>
              </div>

              {pluginDownloaded && (
                <div className="p-3 rounded-lg bg-[#F4433B]/10 border border-[#F4433B]/40 text-xs text-white">
                  <strong>Demonstration Mode:</strong> No binary file is downloaded in this frontend
                  prototype. Proceed to configure the Local Connector.
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-[#101010] border border-[#303030] space-y-2">
                  <div className="font-semibold text-white">Installation Instructions</div>
                  <ol className="list-decimal list-inside space-y-1 text-[#A1A1AA]">
                    <li>Open Antigravity IDE Extensions / Plugins</li>
                    <li>Select Install VoxaSec Plugin</li>
                    <li>Enable workspace `.agents/hooks.json`</li>
                  </ol>
                </div>
                <div className="p-4 rounded-xl bg-[#101010] border border-[#303030] space-y-2">
                  <div className="font-semibold text-white">Required Permissions</div>
                  <ul className="list-disc list-inside space-y-1 text-[#A1A1AA]">
                    <li>Inspect PreToolUse command &amp; file arguments</li>
                    <li>Read workspace folder path</li>
                    <li>Emit PostToolUse audit telemetry</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-white">Install Local Connector</h3>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  The Local Connector runs on the developer&apos;s workstation to bridge Antigravity
                  with VoxaSec Cloud.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#101010] border border-[#303030] space-y-2 text-xs">
                <div className="font-semibold text-white flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-[#F4433B]" /> Local Connector Responsibilities
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[#A1A1AA] pt-1">
                  <li>• Collect agent activity events</li>
                  <li>• Communicate with VoxaSec Cloud</li>
                  <li>• Apply local security policies</li>
                  <li>• Support action interception</li>
                  <li>• Synchronize security events</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-[#101010] border border-[#303030] space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-white font-medium">
                    {connectorReady
                      ? 'Local Connector Ready (Demo)'
                      : connectorInstalling
                      ? 'Simulating Local Connector setup...'
                      : 'Ready to run simulated connector setup'}
                  </span>
                  <span className="font-mono text-[#F4433B]">{connectorProgress}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#181818] overflow-hidden border border-[#303030]">
                  <div
                    className="h-full bg-[#F4433B] transition-all duration-300"
                    style={{ width: `${connectorProgress}%` }}
                  />
                </div>
                {!connectorReady && (
                  <button
                    type="button"
                    disabled={connectorInstalling}
                    onClick={() => {
                      setConnectorProgress(10);
                      setConnectorInstalling(true);
                    }}
                    className="px-4 py-2 rounded-lg text-xs font-semibold vox-btn-primary disabled:opacity-60"
                  >
                    {connectorInstalling ? 'Installing (Simulated)...' : 'Run Connector Setup (Demo)'}
                  </button>
                )}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-white">Authenticate &amp; Register Device</h3>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Simulated VoxaSec account authentication and workspace binding (no real credentials
                  or API keys are collected or stored).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#A1A1AA] mb-1">Workspace Selection</label>
                  <select
                    value={workspace}
                    onChange={(e) => setWorkspace(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg vox-input text-xs"
                  >
                    <option value="/workspace/voxasec-enterprise">/workspace/voxasec-enterprise</option>
                    <option value="/workspace/payments-core">/workspace/payments-core</option>
                    <option value="/workspace/ai-platform">/workspace/ai-platform</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#A1A1AA] mb-1">Device Name</label>
                  <input
                    value={deviceName}
                    onChange={(e) => setDeviceName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg vox-input text-xs"
                  />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#101010] border border-[#303030] flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs space-y-0.5">
                  <div className="text-white font-medium flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-[#F4433B]" />
                    Agent ID: <code className="text-[#A1A1AA]">{agentId}</code>
                  </div>
                  <div className="text-[11px] text-[#71717A]">
                    Simulated OAuth session with VoxaSec Demo Organization
                  </div>
                </div>
                <button
                  type="button"
                  disabled={authLoading || authenticated}
                  onClick={handleSimulatedAuth}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold ${
                    authenticated
                      ? 'bg-[#181818] text-white border border-[#F4433B]/50'
                      : 'vox-btn-primary'
                  }`}
                >
                  {authenticated ? (
                    <>
                      <ShieldCheck className="w-4 h-4 text-[#F4433B]" />
                      Authenticated (Demo)
                    </>
                  ) : authLoading ? (
                    'Authenticating...'
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      Authenticate Demo Session
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5 text-center py-2">
              <div className="flex items-center justify-center gap-4">
                <AgentLogo id="google-antigravity" size={48} />
                <Plug className="w-5 h-5 text-[#F4433B]" />
                <VoxaSecLogo variant="shield" size={44} />
              </div>

              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4433B]/15 text-[#F4433B] border border-[#F4433B]/40 text-xs font-semibold mb-2">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Connection Complete (Demo Data)
                </div>
                <h3 className="text-xl font-bold text-white">Google Antigravity Connected</h3>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Simulated monitoring session is now reflected across the VoxaSec console.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-left text-xs p-4 rounded-xl bg-[#101010] border border-[#303030]">
                <div>
                  <div className="text-[#71717A]">Connected Workspace</div>
                  <div className="text-white font-mono mt-0.5">{antigravity.workspace}</div>
                </div>
                <div>
                  <div className="text-[#71717A]">Device Name</div>
                  <div className="text-white font-mono mt-0.5">{antigravity.deviceName}</div>
                </div>
                <div>
                  <div className="text-[#71717A]">Agent ID</div>
                  <div className="text-white font-mono mt-0.5">{antigravity.agentId}</div>
                </div>
                <div>
                  <div className="text-[#71717A]">Monitoring Status</div>
                  <div className="text-[#F4433B] font-semibold mt-0.5">
                    {antigravity.monitoringStatus} (Demo)
                  </div>
                </div>
                <div className="col-span-2">
                  <div className="text-[#71717A]">Connection Timestamp</div>
                  <div className="text-white mt-0.5">
                    {antigravity.connectedAt
                      ? new Date(antigravity.connectedAt).toLocaleString()
                      : new Date().toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#101010] border-t border-[#303030] flex items-center justify-between">
          {step < 4 ? (
            <>
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#181818] text-[#A1A1AA] border border-[#303030] hover:text-white disabled:opacity-40"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Previous
              </button>

              {step < 3 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => s + 1)}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-lg text-xs font-semibold vox-btn-primary"
                >
                  Continue <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!authenticated}
                  onClick={handleComplete}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-lg text-xs font-semibold vox-btn-primary disabled:opacity-40"
                >
                  Complete Connection <CheckCircle2 className="w-3.5 h-3.5" />
                </button>
              )}
            </>
          ) : (
            <div className="w-full flex items-center justify-between">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-medium bg-[#181818] text-[#A1A1AA] border border-[#303030] hover:text-white"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  router.push('/dashboard/agents');
                }}
                className="flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-semibold vox-btn-primary"
              >
                Go to Agent Monitoring <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
