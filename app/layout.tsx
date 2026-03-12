import type { Metadata } from "next";
import { IBM_Plex_Sans, Space_Grotesk } from "next/font/google";

import "./globals.css";

const headingFont = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-heading",
});

const bodyFont = IBM_Plex_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Nova Campus Copilot",
  description:
    "Demo-ready inbox triage for college, scholarship, and aid communications using a Nova-first adapter boundary.",
  keywords: [
    "Amazon Nova",
    "college planning",
    "scholarship workflow",
    "financial aid",
    "student operations",
  ],
  openGraph: {
    title: "Nova Campus Copilot",
    description:
      "Student inbox triage with grounded deadlines, risk flags, and follow-up drafts powered by a Nova-ready adapter layer.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${headingFont.variable} ${bodyFont.variable}`}>
        {children}
      </body>
    </html>
  );
}
