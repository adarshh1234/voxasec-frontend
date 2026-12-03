import type { Metadata } from 'next';
import { AuthProvider } from '@/context/AuthContext';
import { DemoIntegrationProvider } from '@/context/DemoIntegrationContext';
import './globals.css';

export const metadata: Metadata = {
  title: 'VoxaSec | AI Agent Behaviour Firewall & Sandbox',
  description:
    'Enterprise behaviour firewall, OPA Rego policy engine, and isolated Docker sandbox for AI coding agents.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#080808] text-white antialiased">
        <AuthProvider>
          <DemoIntegrationProvider>{children}</DemoIntegrationProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
