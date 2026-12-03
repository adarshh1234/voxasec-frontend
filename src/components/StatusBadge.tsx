import React from 'react';

export function DecisionBadge({ decision }: { decision: string }) {
  const styles: Record<string, string> = {
    ALLOW: 'bg-[#181818] text-white border-[#303030]',
    BLOCK: 'bg-[#F4433B]/15 text-[#F4433B] border-[#F4433B]/50',
    REQUIRE_APPROVAL: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        styles[decision] || 'bg-[#181818] text-[#A1A1AA] border-[#303030]'
      }`}
    >
      {decision === 'REQUIRE_APPROVAL' ? 'APPROVAL' : decision}
    </span>
  );
}

export function RiskBadge({ level }: { level: string }) {
  const styles: Record<string, string> = {
    low: 'bg-[#181818] text-[#A1A1AA] border-[#303030]',
    medium: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    high: 'bg-orange-500/15 text-orange-300 border-orange-500/45',
    critical: 'bg-[#F4433B]/20 text-[#F4433B] border-[#F4433B]/60',
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wide border ${
        styles[level] || 'bg-[#181818] text-[#A1A1AA] border-[#303030]'
      }`}
    >
      {level}
    </span>
  );
}

export function PackageClassBadge({ classification }: { classification: string }) {
  const styles: Record<string, string> = {
    SAFE: 'bg-[#181818] text-white border-[#303030]',
    UNKNOWN: 'bg-[#181818] text-[#A1A1AA] border-[#303030]',
    SUSPICIOUS: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    CONFIRMED_MALICIOUS: 'bg-[#F4433B]/20 text-[#F4433B] border-[#F4433B]/60',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold border ${
        styles[classification] || 'bg-[#181818] text-[#A1A1AA] border-[#303030]'
      }`}
    >
      {classification.replace('_', ' ')}
    </span>
  );
}
