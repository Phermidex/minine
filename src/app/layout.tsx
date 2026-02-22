import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider } from '@/hooks/use-auth';
import { Footer } from '@/components/footer';

export const metadata: Metadata = {
  title: 'Mi Cine',
  description: 'Tu portal de películas y series.',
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
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased">
        <AuthProvider>
            <div className="flex flex-col min-h-screen">
                <main className="flex-1">
                    {children}
                </main>
                <Footer />
            </div>
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
