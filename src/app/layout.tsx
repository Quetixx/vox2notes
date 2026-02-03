import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Vox2Notes',
  description: 'Sprache zu strukturierten Notizen - powered by AI',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
