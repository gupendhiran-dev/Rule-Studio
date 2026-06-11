import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Jumio Rule Studio',
  description: 'AI-Powered Rule Authoring, Simulation & Troubleshooting',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
