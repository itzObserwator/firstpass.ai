import type { Metadata } from 'next';
import '@fontsource-variable/dm-sans';
import './globals.css';

export const metadata: Metadata = {
  title: 'Firstpass — Care connected. People first.',
  description: 'Meet Firstpass by Vectramind. A unified patient experience and engagement platform connecting every stage of the care journey.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
