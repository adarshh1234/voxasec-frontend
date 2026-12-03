import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  Bot,
  Box,
  CheckCircle2,
  FileLock2,
  Globe,
  Lock,
  Search,
  Shield,
  ShieldAlert,
  Terminal,
  Zap,
} from 'lucide-react';
import { VoxaSecLogo } from '@/components/VoxaSecLogo';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#080808] text-white relative overflow-hidden">
      {/* Subtle Brand Red Ambient Glows */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full bg-gradient-to-b from-[#F4433B]/15 via-[#F4433B]/5 to-transparent blur-3xl" />
      <div className="pointer-events-none absolute top-[620px] -right-40 w-[500px] h-[500px] rounded-full bg-[#F4433B]/10 blur-3xl" />

      {/* Navbar */}
      <header className="relative z-10 border-b border-[#303030] bg-[#101010]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <VoxaSecLogo variant="full" size={32} theme="dark" />
            <span className="hidden sm:inline-block text-[11px] px-2.5 py-0.5 rounded-full bg-[#F4433B]/15 text-[#F4433B] border border-[#F4433B]/35 font-medium">
              Behaviour Firewall
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm text-[#A1A1AA]">
            <a href="#capabilities" className="hover:text-white transition">
              Capabilities
            </a>
            <a href="#architecture" className="hover:text-white transition">
              Architecture
            </a>
            <a href="#integrations" className="hover:text-white transition">
              Integrations
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-medium text-[#A1A1AA] hover:text-white transition"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-lg text-sm font-semibold vox-btn-primary"
            >
              Open Console
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-16 pb-20 lg:pt-24">
        <div className="text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#181818] border border-[#303030] text-[#A1A1AA] text-xs font-medium mb-6">
            <Shield className="w-3.5 h-3.5 text-[#F4433B]" />
            Runtime Behaviour Firewall &amp; Sandbox for AI Coding Agents
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] vox-glow-text">
            Zero-Trust Guardrails for Autonomous AI Coding Agents
          </h1>

          <p className="mt-6 text-base sm:text-lg text-[#A1A1AA] max-w-2xl mx-auto leading-relaxed">
            Intercept, evaluate, and enforce OPA Rego security policies across terminal commands,
            sensitive file access, package installations, and network egress before AI agents
            execute inside your engineering environment.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold vox-btn-primary"
            >
              Deploy Firewall Console
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#architecture"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-[#181818] text-white border border-[#303030] hover:border-[#F4433B]/60 transition"
            >
              Inspect Enforcement Flow
            </a>
          </div>
        </div>

        {/* Central Security Visualization Preview */}
        <div className="mt-14 vox-card rounded-2xl p-4 sm:p-6 relative">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#303030]">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F4433B] animate-pulse" />
              <span className="text-xs font-semibold tracking-wider uppercase text-white">
                VoxaSec Policy Enforcement Pipeline
              </span>
            </div>
            <div className="flex items-center gap-4 text-xs text-[#A1A1AA]">
              <span>OPA Rego Engine</span>
              <span>•</span>
              <span>Seccomp + Read-Only RootFS</span>
              <span>•</span>
              <span>Envoy Egress Proxy</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mt-5">
            {[
              {
                step: '01. Agent Hook Capture',
                desc: 'Antigravity, Cursor, Claude Code, Codex & CLI wrappers intercept tool requests before execution.',
                icon: Bot,
                badge: 'Adapter Layer',
              },
              {
                step: '02. Context & Risk Analysis',
                desc: 'Inspects arguments, path traversal, typosquatting, install scripts & SSRF targets.',
                icon: Search,
                badge: 'Deep Inspection',
              },
              {
                step: '03. OPA Rego Decision',
                desc: 'Evaluates ALLOW, BLOCK, or REQUIRE_APPROVAL with fail-closed safety.',
                icon: ShieldAlert,
                badge: 'Rego Policy',
              },
              {
                step: '04. Isolated Sandbox',
                desc: 'Executes allowed tasks in cap-dropped Docker containers with immutable audit logs.',
                icon: Box,
                badge: 'Enforced',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-xl bg-[#101010] border border-[#303030] p-4 flex flex-col justify-between hover:border-[#F4433B]/45 transition"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="p-2 rounded-lg bg-[#F4433B]/10 border border-[#F4433B]/30 text-[#F4433B]">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#181818] text-[#A1A1AA] border border-[#303030]">
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-white">{item.step}</h3>
                    <p className="mt-1.5 text-xs text-[#A1A1AA] leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Trusted Integrations Bar */}
      <section id="integrations" className="relative z-10 border-y border-[#303030] bg-[#101010] py-10">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-xs uppercase tracking-[0.2em] text-[#71717A] mb-6">
            Built for Leading AI Coding Agents &amp; Cloud-Native Security Primitives
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-center">
            {[
              'Antigravity Hooks',
              'Cursor AI Hooks',
              'Claude Code',
              'OpenAI Codex CLI',
              'Open Policy Agent',
              'Docker Seccomp',
            ].map((tech) => (
              <div
                key={tech}
                className="px-4 py-3 rounded-xl bg-[#181818] border border-[#303030] text-xs font-semibold text-white tracking-wide hover:border-[#F4433B]/45 transition"
              >
                {tech}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Three-Card Feature Presentation */}
      <section id="capabilities" className="relative z-10 max-w-7xl mx-auto px-6 py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            End-to-End Agent Security Operations
          </h2>
          <p className="mt-3 text-sm text-[#A1A1AA]">
            Real-time behavioural enforcement backed by MongoDB persistence, Socket.IO telemetry,
            and human-in-the-loop approvals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="vox-card vox-card-hover rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-[#F4433B]/15 border border-[#F4433B]/35 flex items-center justify-center text-[#F4433B] mb-5">
                <Activity className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-white">1. Monitor Agent Threats</h3>
              <p className="mt-2.5 text-sm text-[#A1A1AA] leading-relaxed">
                Track every terminal command, file read/write, package install, and outbound network
                connection across registered AI coding agents in real time.
              </p>
            </div>
            <ul className="mt-6 space-y-2 text-xs text-[#A1A1AA]">
              <li className="flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5 text-[#F4433B]" /> Argument &amp; shell-pipe inspection
              </li>
              <li className="flex items-center gap-2">
                <FileLock2 className="w-3.5 h-3.5 text-[#F4433B]" /> Secret &amp; SSH credential protection
              </li>
              <li className="flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-[#F4433B]" /> SSRF &amp; domain allowlist checks
              </li>
            </ul>
          </div>

          <div className="vox-card vox-card-hover rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-[#F4433B]/15 border border-[#F4433B]/35 flex items-center justify-center text-[#F4433B] mb-5">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-white">2. Investigate Agent Incidents</h3>
              <p className="mt-2.5 text-sm text-[#A1A1AA] leading-relaxed">
                Automatically correlate high-severity blocked actions into security incidents with
                immutable audit trails, integrity hashes, and analyst notes.
              </p>
            </div>
            <ul className="mt-6 space-y-2 text-xs text-[#A1A1AA]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#F4433B]" /> Tamper-evident audit logging
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#F4433B]" /> Typosquatting &amp; malware detection
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#F4433B]" /> CSV &amp; forensic event export
              </li>
            </ul>
          </div>

          <div className="vox-card vox-card-hover rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-[#F4433B]/15 border border-[#F4433B]/35 flex items-center justify-center text-[#F4433B] mb-5">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-white">3. Respond and Secure</h3>
              <p className="mt-2.5 text-sm text-[#A1A1AA] leading-relaxed">
                Pause sensitive operations for RBAC-enforced human approval, block malicious
                executions fail-closed, and isolate agents inside hardened Docker sandboxes.
              </p>
            </div>
            <ul className="mt-6 space-y-2 text-xs text-[#A1A1AA]">
              <li className="flex items-center gap-2">
                <Zap className="w-3.5 h-3.5 text-[#F4433B]" /> Cryptographic action-hash approvals
              </li>
              <li className="flex items-center gap-2">
                <Zap className="w-3.5 h-3.5 text-[#F4433B]" /> Cap-drop ALL &amp; Seccomp profiles
              </li>
              <li className="flex items-center gap-2">
                <Zap className="w-3.5 h-3.5 text-[#F4433B]" /> Real-time Socket.IO alerts
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Architecture Footer */}
      <footer id="architecture" className="relative z-10 border-t border-[#303030] bg-[#101010] py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#71717A]">
          <div className="flex items-center gap-3">
            <VoxaSecLogo variant="full" size={24} theme="dark" />
            <span>— AI Agent Behaviour Firewall &amp; Sandbox</span>
          </div>
          <div>OPA Rego • MongoDB • Express • Next.js • Docker Seccomp • Envoy</div>
        </div>
      </footer>
    </div>
  );
}
