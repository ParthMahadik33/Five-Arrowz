import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Operations Portal | Five Arrowz Hotel",
    template: "%s | Five Arrowz Operations",
  },
  description: "Staff-only hotel operations portal for Five Arrowz Hotel, Mumbai.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
