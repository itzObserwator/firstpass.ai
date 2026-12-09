import type { Metadata } from 'next';
import '@fontsource-variable/inter';
import './globals.css';

export const metadata: Metadata = {
  title: 'firstpass ai — The Patient Experience Operating System™',
  description:
    'Transform every patient interaction with AI-powered automation across access, engagement, communications, payments, reputation, and retention.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
