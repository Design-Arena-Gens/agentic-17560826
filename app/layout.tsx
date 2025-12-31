import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Spectral Swing — Spider-Man Cinematic",
  description:
    "Immersive 3D Spider-Man night swing through Neo Manhattan with cinematic lighting, depth of field, and dynamic camera choreography.",
  icons: {
    icon: "/favicon.ico"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="app-shell">
          <div className="hero-overlay" />
          {children}
        </div>
      </body>
    </html>
  );
}
