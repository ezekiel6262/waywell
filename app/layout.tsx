import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource/atkinson-hyperlegible/400.css";
import "@fontsource/atkinson-hyperlegible/700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Waywell: know before you go", template: "%s | Waywell" },
  description: "See the notices on your clinic's door before you leave home: what to bring, when to come and what it costs.",
};
export const viewport: Viewport = { themeColor: "#0f4a3a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site"><div className="wrap">
          <Link href="/" className="brand">
            <svg width="36" height="30" viewBox="4 8 41 30" aria-hidden="true"><path d="M8 16l7 17 8-14 7 14 11-20" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" /><circle cx="8" cy="15" r="3.6" fill="#f0b44c" /></svg>
            Waywell
          </Link>
          <nav aria-label="Main"><Link href="/add">Add a notice</Link><Link href="/results">Results</Link></nav>
        </div></header>
        <div className="urgent"><p><strong>Emergency?</strong> Go now. Don&apos;t wait for paperwork.</p></div>
        <main>{children}</main>
        <footer><div className="wrap"><span>From visitors and clinic websites. Clinics can change their rules at any time.</span><Link href="/about">How it works and privacy</Link></div></footer>
      </body>
    </html>
  );
}
