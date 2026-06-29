import type { Metadata } from 'next';
import MuiThemeProvider from '@/components/MuiThemeProvider';

export const metadata: Metadata = {
  title: 'Revest Solutions — User Registration',
  description: 'Dynamic JSON-driven registration form built with Next.js, TypeScript, and MUI',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ margin: 0 }}>
        <MuiThemeProvider>{children}</MuiThemeProvider>
      </body>
    </html>
  );
}
