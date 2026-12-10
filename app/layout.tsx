import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'BriefReady — Project Brief Review System',
  description:
    'From vague client requests to verified, actionable project briefs. Separate confirmed facts, unclear requirements, and missing information with deterministic evidence verification.',
  keywords: [
    'project brief',
    'requirements verification',
    'freelancer scope',
    'anti-hallucination',
    'client questions',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-blue-100 selection:text-slate-900">
        {children}
      </body>
    </html>
  );
}
