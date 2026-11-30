import type { Metadata } from "next";
import "../styles/globals.css";
import Providers from "@/components/Providers";
import { THEME_INIT_SCRIPT } from "@/lib/theme";

export const metadata: Metadata = {
  title: "Care4Me — AI Health Companion for Nigeria",
  description: "AI-powered medical triage and health assistant. Designed for Nigeria.",
  themeColor: "#0a2419",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-theme is set by THEME_INIT_SCRIPT before hydration, so the server/client attribute mismatch is expected.
    <html lang="en-NG" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="noise">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
