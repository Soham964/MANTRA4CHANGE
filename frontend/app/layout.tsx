import '../styles/design-tokens.css';
import '../styles/globals.css';
import Providers from '../components/Providers';
import Sidebar from '../components/Sidebar';
import NavBar from '../components/NavBar';

export const metadata = {
  title: 'MissionPilot',
  description: 'Program intelligence for NGOs',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Providers>
          <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg)' }}>
            <Sidebar />
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
              <NavBar />
              <main className="flex-1 overflow-y-auto" style={{ padding: 'clamp(16px, 4vw, 48px) clamp(16px, 4vw, 48px)' }}>
                {children}
              </main>
            </div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
