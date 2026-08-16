import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Idea Workspace",
  description: "Turn raw ideas into clear product decisions.",
  manifest: "/manifest.webmanifest",
  other: { "codex-preview": "development" },
};
export const viewport: Viewport = { themeColor: "#f7f5f1", width: "device-width", initialScale: 1 };
export default function RootLayout({children}: Readonly<{children:React.ReactNode}>){return <html lang="vi"><body>{children}</body></html>}
