import type { Metadata } from "next";
import "../styles/globals.css";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: "Care4Me — AI Health Companion for Nigeria",
  description: "AI-powered medical triage and health assistant. Designed for Nigeria.",
  themeColor: "#0a2419",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG">
      <body className="noise">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
