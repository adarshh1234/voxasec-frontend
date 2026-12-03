import React from 'react';

export function AgentLogo({ id, size = 36 }: { id: string; size?: number }) {
  switch (id) {
    case 'google-antigravity':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-label="Google Antigravity">
          <rect width="40" height="40" rx="10" fill="#181818" stroke="#303030" />
          <path
            d="M20 8L30 30H25.2L20 18.2L14.8 30H10L20 8Z"
            fill="#FFFFFF"
          />
          <circle cx="20" cy="26.5" r="3" fill="#F4433B" />
        </svg>
      );
    case 'claude-code':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-label="Claude Code">
          <rect width="40" height="40" rx="10" fill="#181818" stroke="#303030" />
          <path
            d="M20 9V31M9 20H31M12.5 12.5L27.5 27.5M27.5 12.5L12.5 27.5"
            stroke="#F4433B"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="20" cy="20" r="3.5" fill="#181818" stroke="#FFFFFF" strokeWidth="1.8" />
        </svg>
      );
    case 'cursor':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-label="Cursor">
          <rect width="40" height="40" rx="10" fill="#181818" stroke="#303030" />
          <path
            d="M12 9L29 18.5L21 21.5L18 29.5L12 9Z"
            fill="#FFFFFF"
            stroke="#F4433B"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'github-copilot':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-label="GitHub Copilot">
          <rect width="40" height="40" rx="10" fill="#181818" stroke="#303030" />
          <rect x="10" y="13" width="20" height="14" rx="6" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="16" cy="20" r="2" fill="#F4433B" />
          <circle cx="24" cy="20" r="2" fill="#F4433B" />
        </svg>
      );
    case 'openai-codex':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-label="OpenAI Codex">
          <rect width="40" height="40" rx="10" fill="#181818" stroke="#303030" />
          <polygon
            points="20,8 30,14 30,26 20,32 10,26 10,14"
            stroke="#FFFFFF"
            strokeWidth="2"
            fill="none"
          />
          <path d="M16 17L19 20L16 23M21 23H25" stroke="#F4433B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-label="AI Coding Agent">
          <rect width="40" height="40" rx="10" fill="#181818" stroke="#303030" />
          <path d="M15 15L10 20L15 25M25 15L30 20L25 25M22 13L18 27" stroke="#F4433B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}
