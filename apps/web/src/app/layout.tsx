import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ReelStory — Movie Storytelling Studio',
  description: 'Transform Letterboxd movie activity into cinematic social media stories. Free, open-source, watermark-free.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased selection:bg-accent/25 selection:text-text">
        {children}
      </body>
    </html>
  );
}
